// One viewer for the gallery, case-study figures, terrain layers and IQA.
const showImages = (() => {
  document.body.insertAdjacentHTML(
    'beforeend',
    `
    <dialog id="viewer" aria-labelledby="image-title">
      <div class="screen">
        <div class="viewer-top">
          <h2 id="image-title"></h2>
          <div class="viewer-tools">
            <button class="square" id="zoom-out" aria-label="Zoom out">
              ${icon('minus')}
            </button>
            <button id="fit" aria-label="Fit image to window">100%</button>
            <button class="square" id="zoom-in" aria-label="Zoom in">${icon('plus')}</button>
            <button class="square" id="full" aria-label="Enter full screen">
              ${icon('maximize-2')}
            </button>
            <button class="square" aria-label="Close viewer" data-close autofocus>
              ${icon('x')}
            </button>
          </div>
        </div>
        <div
          id="stage"
          tabindex="0"
          role="group"
          aria-label="Image area. Use plus and minus to zoom, arrows to move or change images, and zero to reset."
        >
          <img id="art" draggable="false" alt="" /><span id="loading" role="status"></span>
        </div>
        <div class="viewer-foot">
          <button class="square" id="previous" aria-label="Previous image">
            ${icon('chevron-left')}
          </button>
          <p id="picture-note" aria-live="polite"></p>
          <button class="square" id="next" aria-label="Next image">
            ${icon('chevron-right')}
          </button>
        </div>
      </div>
    </dialog>
  `
  );
  const viewer = document.querySelector('#viewer');
  const find = (selector) => viewer.querySelector(selector);
  const screenPanel = find('.screen'),
    stage = find('#stage'),
    art = find('#art'),
    full = find('#full');
  let collection, index, scale, x, y, start, travel, pinch;
  const touches = new Map();
  const clamp = (v, max) => Math.min(max, Math.max(-max, v));
  function draw() {
    x = clamp(x, Math.max(0, (art.clientWidth * scale - stage.clientWidth) / 2));
    y = clamp(y, Math.max(0, (art.clientHeight * scale - stage.clientHeight) / 2));
    art.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    const fit = find('#fit');
    fit.textContent = Math.round(scale * 100) + '%';
    fit.setAttribute('aria-label', fit.textContent + ' — Fit image to window');
    // Keep keyboard focus inside the dialog when a zoom control reaches its limit.
    if (
      (scale >= 8 && document.activeElement === find('#zoom-in')) ||
      (scale <= 1 && document.activeElement === find('#zoom-out'))
    ) {
      fit.focus({ preventScroll: true });
    }
    find('#zoom-in').disabled = scale >= 8;
    find('#zoom-out').disabled = scale <= 1;
  }
  function zoom(next, dx = 0, dy = 0) {
    next = Math.max(1, Math.min(next, 8));
    x = dx - ((dx - x) * next) / scale;
    y = dy - ((dy - y) * next) / scale;
    scale = next;
    draw();
  }
  function reset() {
    scale = 1;
    x = 0;
    y = 0;
    draw();
  }
  function load(step) {
    index = (index + step + collection.length) % collection.length;
    const picture = collection[index];
    art.hidden = true;
    find('#loading').textContent = 'Loading image…';
    art.onload = () => {
      find('#loading').textContent = '';
      art.hidden = false;
      reset();
    };
    art.onerror = () => {
      find('#loading').textContent = 'Unable to load this image. Please try again.';
    };
    art.alt = picture.alt;
    art.src = picture.src;
    find('#image-title').textContent = picture.title;
    find('#picture-note').textContent =
      (collection.length > 1 ? index + 1 + ' / ' + collection.length + '  ·  ' : '') +
      (picture.note || picture.type || picture.alt);
    find('#previous').hidden = find('#next').hidden = collection.length < 2;
    reset();
  }
  find('[data-close]').onclick = () => viewer.close();
  find('#zoom-in').onclick = () => zoom(scale * 1.5);
  find('#zoom-out').onclick = () => zoom(scale / 1.5);
  find('#fit').onclick = reset;
  find('#previous').onclick = () => load(-1);
  find('#next').onclick = () => load(1);
  full.hidden = !screenPanel.requestFullscreen || !document.fullscreenEnabled;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await screenPanel.requestFullscreen();
    } catch {
      full.hidden = true;
    }
  };
  document.addEventListener('fullscreenchange', () => {
    full.setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Enter full screen');
    if (viewer.open) draw();
  });
  addEventListener('resize', () => {
    if (viewer.open) reset();
  });
  viewer.addEventListener('close', () => {
    if (document.fullscreenElement === screenPanel) document.exitFullscreen().catch(() => {});
    art.removeAttribute('src');
    touches.clear();
  });
  viewer.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') zoom(scale * 1.5);
    else if (e.key === '-') zoom(scale / 1.5);
    else if (e.key === '0') reset();
    else if (collection[index].document && ['Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
      if (e.key === 'Home' || e.key === 'End') y = e.key === 'Home' ? Infinity : -Infinity;
      else y += (e.key === 'PageUp' ? 1 : -1) * stage.clientHeight * 0.85;
      draw();
    } else if (e.key.startsWith('Arrow')) {
      const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
      const dir = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1;
      if (horizontal && collection.length > 1 && (scale === 1 || e.shiftKey)) load(dir);
      else {
        if (horizontal) x -= dir * 70;
        else y -= dir * 70;
        draw();
      }
    } else return;
    e.preventDefault();
  };
  function zoomPoint(factor, cx, cy) {
    const r = stage.getBoundingClientRect();
    zoom(factor, cx - r.left - r.width / 2, cy - r.top - r.height / 2);
  }
  stage.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (collection[index].document) {
        const step = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1;
        x -= e.deltaX * step;
        y -= e.deltaY * step;
        draw();
        return;
      }
      zoomPoint(scale * Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY);
    },
    { passive: false }
  );
  stage.ondblclick = (e) => zoomPoint(scale > 1 ? 1 : 2.5, e.clientX, e.clientY);
  function distance() {
    const [a, b] = touches.values();
    return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
  }
  stage.onpointerdown = (e) => {
    stage.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, e);
    if (touches.size === 1) {
      start = e;
      travel = 0;
    } else {
      pinch = distance();
      start = null;
    }
  };
  stage.onpointermove = (e) => {
    const last = touches.get(e.pointerId);
    if (!last) return;
    touches.set(e.pointerId, e);
    if (touches.size === 2) {
      const [a, b] = touches.values(),
        d = distance();
      zoomPoint((scale * d) / pinch, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      pinch = d;
    } else if (scale > 1) {
      x += e.clientX - last.clientX;
      y += e.clientY - last.clientY;
      draw();
    } else if (start) travel = e.clientX - start.clientX;
  };
  stage.onpointerup = (e) => {
    touches.delete(e.pointerId);
    if (
      start &&
      scale === 1 &&
      collection.length > 1 &&
      Math.abs(travel) > 48 &&
      Math.abs(travel) > Math.abs(e.clientY - start.clientY)
    )
      load(travel > 0 ? -1 : 1);
    start = null;
  };
  stage.onpointercancel = (e) => {
    touches.delete(e.pointerId);
    start = null;
  };
  return (items, initial = 0) => {
    collection = items;
    index = initial;
    document.querySelector('#film')?.pause();
    viewer.showModal();
    load(0);
  };
})();
