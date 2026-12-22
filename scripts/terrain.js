import { camera, coordinates, loadRelief, renderer, sample, summit } from './relief.js';

const figure = document.querySelector('.terrain');
const find = (selector) => figure.querySelector(selector);
const canvas = find('.model');
const container = find('.terrain-view');
const marker = find('.marker');
const panel = document.getElementById('terrain-dialog');
const expand = find('#model-expand');
const enlarge = find('#model-in');
const reduce = find('#model-out');
const reset = find('#model-reset');
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
const degree = Math.PI / 180;
const initial = { yaw: 34 * degree, pitch: Math.asin(0.548), x: 0, y: 0, zoom: 1 };
const view = { ...initial };
let selected = summit;
let terrain, draw, lens, frame, settle;
let dragging = false,
  suspended = false;
let contours = false;

function positionMarker() {
  const { x, y } = lens.project(selected);
  marker.hidden = x < 0 || x > lens.width || y < 0 || y > lens.height;
  if (marker.hidden) return;
  marker.style.left = x + 'px';
  marker.style.top = y + 'px';
  const bound = marker.firstElementChild.offsetWidth / 2 + 5;
  marker.style.setProperty('--shift', clamp(x, bound, lens.width - bound) - x + 'px');
  marker.classList.toggle('below', panel.open && y < 90 && y + 90 < lens.height);
}

function select(point, showPeakHeight = false) {
  selected = point;
  const { u, v } = selected;
  const height = Math.round(sample(terrain.heights, u, v) / 5) * 5;
  const reading = '≈ ' + height.toLocaleString('en-NZ') + ' m';
  marker.querySelector('b').textContent =
    selected === summit ? (showPeakHeight ? 'Aoraki · ' + reading : 'Aoraki / Mount Cook') : reading;
  marker.querySelector('small').textContent =
    selected === summit ? '43.595° S   170.141° E' : coordinates(selected);
  positionMarker();
}

function paint() {
  frame = 0;
  if (suspended) return;
  const { width, height } = container.getBoundingClientRect();
  if (width < 16 || height < 16) return;
  lens = camera(terrain.heights, width, height, view);
  draw(lens, contours, dragging || Boolean(settle));
  if (panel.open) {
    const north = Math.atan2(lens.s, lens.c * lens.t);
    panel.querySelector('.north').style.transform = 'rotate(' + north + 'rad)';
    panel.querySelector('.model-scale').textContent = Math.round(100 * view.zoom) + '%';
    panel.querySelector('.model-legend').hidden = !contours;
  }
  positionMarker();
  reduce.disabled = view.zoom <= 1;
  enlarge.disabled = view.zoom >= 6;
}

function requestPaint(moving = false) {
  if (moving) {
    clearTimeout(settle);
    settle = setTimeout(() => {
      settle = 0;
      requestPaint();
    }, 130);
  }
  if (!frame) frame = requestAnimationFrame(paint);
}

function pan(dx, dy) {
  const limit = (view.zoom - 1) / 2;
  const yLimit = limit * Math.min(1, lens.width / lens.height);
  view.x = clamp(view.x + dx / lens.width, -limit, limit);
  view.y = clamp(view.y + dy / lens.height, -yLimit, yLimit);
}

function zoom(factor, centre) {
  const old = view.zoom;
  view.zoom = clamp(old * factor, 1, 6);
  const amount = 1 - view.zoom / old;
  const { x, y } =
    centre || (marker.hidden ? { x: lens.width / 2, y: lens.height / 2 } : lens.project(selected));
  pan((x - lens.cx) * amount, (y - lens.height / 2 - view.y * lens.height) * amount);
  requestPaint(true);
}

function rotate(yaw, pitch) {
  const anchor = view.zoom > 1 && !marker.hidden ? lens.project(selected) : null;
  view.yaw += yaw;
  view.pitch = clamp(view.pitch + pitch, 12 * degree, 83 * degree);
  if (anchor) {
    const next = camera(terrain.heights, lens.width, lens.height, view);
    const position = next.project(selected);
    pan(anchor.x - position.x, anchor.y - position.y);
    lens = camera(terrain.heights, lens.width, lens.height, view);
  }
  requestPaint(true);
}

function resetView() {
  Object.assign(view, initial);
  select(summit);
  requestPaint();
}

function inspect(x, y) {
  const peak = lens.project(summit);
  if (selected === summit && Math.hypot(x - peak.x, y - peak.y) <= 9) {
    select(summit, true);
    return;
  }
  const point = lens.pick(x, y);
  if (point) select(point);
}

function keyboard(e) {
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (Object.hasOwn(keys, e.key)) {
    const [dx, dy] = keys[e.key];
    if (e.shiftKey) {
      pan(dx * 36, dy * 36);
      requestPaint();
    } else rotate(-dx * 10 * degree, dy * 5 * degree);
  } else if (['+', '='].includes(e.key)) zoom(1.35);
  else if (e.key === '-') zoom(1 / 1.35);
  else if (['Home', '0'].includes(e.key)) resetView();
  else if (e.key === 'Enter') inspect(lens.width / 2, lens.height / 2);
  else return;
  e.preventDefault();
}

function gestures() {
  const pointers = new Map();
  let start;
  function local(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function gesture() {
    const [a, b] = pointers.values();
    if (!b) return a;
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || pointers.size >= 2) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, local(e));
    if (pointers.size === 1) start = gesture();
    else dragging = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const before = gesture();
    pointers.set(e.pointerId, local(e));
    const point = gesture();
    if (!dragging && Math.hypot(point.x - start.x, point.y - start.y) < 4) return;
    dragging = true;
    canvas.classList.add('dragging');
    const dx = point.x - before.x,
      dy = point.y - before.y;
    if (pointers.size === 2 || e.shiftKey) {
      if (before.distance > 1) zoom(point.distance / before.distance, before);
      pan(dx, dy);
      requestPaint();
    } else {
      rotate((-dx * Math.PI) / lens.width, (dy * 1.65) / lens.height);
    }
  });

  function release(e) {
    if (!pointers.delete(e.pointerId) || pointers.size) return;
    if (!dragging && e.type === 'pointerup') inspect(start.x, start.y);
    dragging = false;
    canvas.classList.remove('dragging');
    requestPaint();
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(event, release);
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!panel.open || e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode ? 18 : 1);
      zoom(Math.exp(-clamp(delta, -150, 150) * 0.002), local(e));
    },
    { passive: false },
  );
}

function controls() {
  const spacer = document.createElement('div');
  expand.onclick = () => {
    spacer.style.height = figure.offsetHeight + 'px';
    figure.replaceWith(spacer);
    panel.querySelector('.terrain-notes').before(figure);
    panel.showModal();
    canvas.focus({ preventScroll: true });
    requestPaint();
  };
  panel.querySelector('.dialog-head .square').onclick = () => panel.close();
  panel.addEventListener('close', () => {
    spacer.replaceWith(figure);
    expand.focus({ preventScroll: true });
    requestPaint();
  });
  enlarge.onclick = () => zoom(1.35);
  reduce.onclick = () => zoom(1 / 1.35);
  reset.onclick = resetView;
  canvas.onkeydown = keyboard;
  figure.querySelectorAll('[data-layer]').forEach((button) => {
    button.addEventListener('click', () => {
      contours = button.dataset.layer === 'elevation';
      requestPaint();
    });
  });
  gestures();
  new ResizeObserver(() => requestPaint()).observe(container);
}

async function enableTerrain() {
  // Keep the original image viewer if either data file is unavailable.
  let gl;
  try {
    terrain = await loadRelief();
    gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
    draw = gl ? renderer(gl, terrain) : (await import('./relief-cpu.js')).softwareRenderer(canvas, terrain);
    contours = find('[data-layer="elevation"]').getAttribute('aria-pressed') === 'true';
    paint();
  } catch {
    return;
  }
  controls();
  canvas.hidden = false;
  figure.classList.add('interactive');
  if (!gl) return;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    suspended = true;
    if (panel.open) panel.close();
    figure.classList.remove('interactive');
    canvas.hidden = true;
    find('[data-layer="alps"]').click();
    marker.removeAttribute('style');
    marker.classList.remove('below');
    marker.hidden = false;
    marker.querySelector('b').textContent = 'Aoraki / Mount Cook';
    marker.querySelector('small').textContent = '43.595° S   170.141° E';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    draw = renderer(gl, terrain);
    suspended = false;
    canvas.hidden = false;
    figure.classList.add('interactive');
    resetView();
  });
}

if (location.protocol !== 'file:') {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      enableTerrain();
    },
    { rootMargin: '160px' },
  );
  observer.observe(figure);
}
