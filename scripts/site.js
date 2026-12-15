const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const click = (selector, handler) => $(selector).addEventListener('click', handler);
const media = matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;

function theme(value) {
  root.dataset.theme = value;
  const next = value === 'light' ? 'dark' : 'light';
  $('#theme').innerHTML = icon(next === 'dark' ? 'moon' : 'sun');
  $('#theme').setAttribute('aria-label', 'Switch to ' + next + ' mode');
}
const systemTheme = () => (media.matches ? 'dark' : 'light');
let customTheme = root.dataset.theme;
theme(customTheme || systemTheme());
media.addEventListener('change', () => {
  if (!customTheme) theme(systemTheme());
});
click('#theme', () => {
  customTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  theme(customTheme);
  try {
    localStorage.setItem('am-theme', customTheme);
  } catch {}
});

function menu(open) {
  $('#header').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', open);
  $('#menu').setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  $('#menu').innerHTML = icon(open ? 'x' : 'menu');
}
click('#menu', () => {
  const open = !$('#header').classList.contains('open');
  menu(open);
  if (open) $('#navigation a').focus({ preventScroll: true });
});
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes(document.getElementById('menu')) && $('#header').classList.contains('open'))
    menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#header').classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
});
$('#header').addEventListener('focusout', (e) => {
  if (e.relatedTarget && !$('#header').contains(e.relatedTarget) && $('#header').classList.contains('open'))
    menu(false);
});
matchMedia('(min-width:951px)').addEventListener('change', () => menu(false));
const sections = all('main > section');
const links = all('#navigation a[href^="#"], .actions a');
let active;
function updateNav() {
  const ended = scrollY + innerHeight >= root.scrollHeight - 4;
  const current = ended
    ? 'contact'
    : sections.filter((s) => s.getBoundingClientRect().top <= 120).at(-1)?.id || 'overview';
  if (active === current) return;
  active = current;
  links.forEach((a) =>
    a.hash === '#' + current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')
  );
}
addEventListener('scroll', updateNav, { passive: true });
addEventListener('resize', updateNav);
updateNav();

let layer = 'alps';
const relief = {
  alps: { title: 'Southern Alps · Terrain', alt: $('#relief').alt },
  elevation: {
    title: 'Southern Alps · Elevation',
    alt: 'Elevations from the low-lying valley in teal to the highest ridges in cream, with 200 metre contour intervals.',
  },
};
all('[data-layer]').forEach(
  (btn) =>
    (btn.onclick = () => {
      if (layer === btn.dataset.layer) return;
      layer = btn.dataset.layer;
      all('[data-layer]').forEach((b) => b.setAttribute('aria-pressed', b === btn));
      const src = 'assets/media/' + layer;
      $('#relief').srcset = src + '-small.webp 820w, ' + src + '.webp 1680w';
      $('#relief').src = src + '.webp';
      $('#relief').alt = relief[layer].alt;
    })
);
click('#inspect', () =>
  showImages(
    [layer, layer === 'alps' ? 'elevation' : 'alps'].map((key) => ({
      ...relief[key],
      src: 'assets/media/' + key + '.webp',
      note:
        (key === 'alps' ? 'Elevation tint' : '200 m contours, low (teal) to high (cream)') +
        ' · Exaggerated relief, Mapzen Terrain Tiles via AWS. NZ terrain data © 2011 Crown copyright, Land Information New Zealand and the New Zealand Government. All rights reserved.',
    }))
  )
);
all('[data-assessment]').forEach(
  (b) =>
    (b.onclick = () =>
      showImages([
        {
          title: 'NZQA · International Qualifications Recognition Statement',
          alt: 'Redacted statement issued 29 October 2026. Bachelor of Natural Science (Geography) assessed at Level 7. The qualification meets the credit and knowledge requirements for Other Spatial Scientist.',
          src: 'assets/media/assessment-redacted.png',
          note: 'Redacted copy · Original PDF available on request for NZQA verification.',
        },
      ]))
);

const external = (url, label, classes = 'plain') =>
  `<a class="${classes}" href="${url}" target="_blank" rel="noopener">${label} ${icon('arrow-up-right')}</a>`;
const live = (p) =>
  p.live
    ? external('https://cdtjkieghk.github.io/' + p.repo + '/', 'Explore Live Project', 'button primary')
    : '';
const source = (p) =>
  p.repo ? external('https://github.com/cdtjkieghk/' + p.repo, icon('github') + ' Source Code') : '';
const tags = (items) => '<ul class="tags">' + items.map((t) => '<li>' + t + '</li>').join('') + '</ul>';
const metrics = (p) =>
  '<dl class="metrics">' +
  p.metrics.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('') +
  '</dl>';
const watch =
  '<button class="button primary" data-watch>' + icon('play') + '<span>Watch Visualisation</span></button>';
const preview = (p) => 'assets/preview/' + (p.id === 'ndvi' ? 'ndvi-2024' : p.id) + '.webp';
const more = (p) =>
  `<a class="${p.live ? 'plain accent' : 'button'}" href="#case-${p.id}" data-case="${p.id}">Explore Case Study ${icon('arrow-right')}</a>`;

function projectCard(p) {
  const featured = p.id === 'jobseeker';
  const media = featured
    ? `<div class="movie">
      <video id="film" muted playsinline preload="none" width="2160" height="2700" poster="${preview(p)}"
        data-src="assets/media/jobseeker.mp4" aria-label="Jobseeker Support across New Zealand, 30-second silent animation" aria-describedby="film-description"></video>
      <p id="film-description" class="sr">${p.results} ${p.limits} The case study provides the detailed text alternative.</p>
      <button class="play" data-watch aria-label="Play Jobseeker Support visualisation">${icon('play')}</button>
      <p class="film-error" role="alert" hidden>Playback unavailable. <a href="assets/media/jobseeker.mp4" download>Download video</a></p>
    </div>`
    : `<button class="preview" data-case="${p.id}" aria-label="Read case study for ${p.title}">
      <img src="${preview(p)}" width="960" height="614" alt="${p.alt}" loading="lazy">
      <span>${icon('arrow-up-right')}</span>
    </button>`;
  return `<article class="project ${featured ? 'featured' : ''}" data-id="${p.id}">
    ${media}
    <div class="project-body">
      <div class="project-label">${featured ? '<span>' + icon('star') + ' Featured Project</span>' : p.subtitle}<small>${p.period}</small></div>
      <h3>${p.title}</h3>
      ${featured ? '<p class="subtitle">' + p.subtitle + '</p>' : ''}
      <p>${p.summary}</p>
      ${featured ? metrics(p) : ''}
      ${tags(featured ? p.stack : p.stack.slice(0, 4))}
      <div class="project-buttons">${featured ? watch : live(p)}${more(p)}${!p.live ? source(p) : ''}</div>
      ${p.live ? '<div class="source">' + source(p) + '</div>' : ''}
    </div>
  </article>`;
}
$('#project-grid').innerHTML = projects.map(projectCard).join('');
function filterControl(selector, options, handle) {
  const select = $(selector);
  for (const [value, text] of Object.entries(options)) select.add(new Option(text, value));
  const update = () => {
    const width = document.createElement('span');
    width.className = 'measure';
    width.textContent = select.selectedOptions[0].text;
    select.parentNode.append(width);
    select.style.width = width.offsetWidth + 74 + 'px';
    width.remove();
    handle(select.value);
  };
  select.addEventListener('change', update);
  update();
  document.fonts.ready.then(update);
}
filterControl('#project-filter', categories, (key) => {
  const visible = projects.filter((p) => !key || p.categories.includes(key));
  all('.project').forEach((card) => (card.hidden = !visible.some((p) => p.id === card.dataset.id)));
  if ($('.featured').hidden) $('#film').pause();
  $('#count').textContent = String(visible.length).padStart(2, '0');
  $('#project-status').textContent = visible.length + ' projects shown';
});
all('[data-view]').forEach(
  (button) =>
    (button.onclick = () => {
      all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b === button));
      $('#project-grid').classList.toggle('list', button.dataset.view === 'list');
    })
);

const film = $('#film');
const controls = $('.featured .project-buttons [data-watch]');
const setWatch = (symbol, text) => {
  controls.innerHTML = icon(symbol) + '<span>' + text + '</span>';
};
function playFilm() {
  if (!film.paused) {
    film.pause();
    return;
  }
  if (!film.getAttribute('src')) film.src = film.dataset.src;
  film.controls = true;
  film.muted = true;
  film.play().catch((e) => {
    if (e.name !== 'AbortError') $('.film-error').hidden = false;
  });
  const box = film.getBoundingClientRect();
  if (box.top < 72 || box.bottom > innerHeight) film.scrollIntoView({ block: 'center' });
}
film.onplay = () => {
  $('.play').hidden = true;
  setWatch('pause', 'Pause Visualisation');
};
film.onpause = () => setWatch('play', film.ended ? 'Replay Visualisation' : 'Resume Visualisation');
film.onended = () => setWatch('refresh-ccw', 'Replay Visualisation');
film.onerror = () => ($('.film-error').hidden = false);
if ('IntersectionObserver' in window)
  new IntersectionObserver(([item]) => {
    if (!item.isIntersecting && !document.fullscreenElement && !film.webkitDisplayingFullscreen) film.pause();
  }).observe($('.featured'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) film.pause();
});

$('#skills').innerHTML = skills
  .map(([title, logo, tools, copy, example]) => {
    const p = projects.find((project) => project.id === example);
    return `<article class="skill"><h3><span class="logo">${icon(logo)}</span>${title}</h3>
    <p class="toolkit">${tools}</p><p>${copy}</p>
    ${p ? `<a class="plain accent" data-case="${example}" href="#case-${example}">${p.title} ${icon('arrow-up-right')}</a>` : ''}
    </article>`;
  })
  .join('');

let gallery = [];
filterControl('#map-filter', Object.fromEntries(maps.map((m) => [m.type, m.type])), (key) => {
  gallery = maps.filter((m) => !key || m.type === key);
  $('#map-count').textContent = String(gallery.length).padStart(2, '0');
  $('#map-status').textContent = gallery.length + ' works shown';
  $('#maps').innerHTML = gallery
    .map(
      (m, i) => `
    <button class="map" data-map="${i}">
      <span class="map-paper"><img loading="lazy" decoding="async" src="${m.preview}" width="${m.width}" height="${m.height}" alt="${m.alt}"><span>${icon('expand')}</span></span>
      <span class="caption">${m.title}<small>${m.type}</small></span>
    </button>`
    )
    .join('');
});

const dialog = $('#case');
// The line represents counts. Local rates deliberately have separate readouts.
function quarterlyChart(panel) {
  const x = (i) => (520 * i) / (quarters.length - 1);
  const y = (value) => 126 - (value - 100000) / 1000;
  const points = quarters.map(([, n], i) => x(i) + ',' + y(n).toFixed(2)).join(' ');
  const grid = [120, 160, 200].map((n) => `<path d="M0 ${y(n * 1000)}H520"/>`).join('');
  panel.innerHTML = `<h3>Jobseeker Support by quarter</h3>
    <div class="chart-head"><label for="quarter">National recipients</label><span id="quarter-date"></span></div>
    <strong id="national"></strong>
    <div class="plot" aria-hidden="true">
      <div class="ticks"><span>200k</span><span>160k</span><span>120k</span></div>
      <svg viewBox="0 0 520 130" preserveAspectRatio="none" fill="none">
        <g stroke="var(--line)">${grid}</g>
        <polygon points="0,130 ${points} 520,130" fill="var(--teal)" opacity=".09"/>
        <polyline points="${points}" stroke="var(--teal)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      </svg>
      <div class="cursor"></div>
    </div>
    <input id="quarter" type="range" min="0" max="${quarters.length - 1}" step="1" value="${quarters.length - 1}" aria-label="National recipients by quarter" aria-describedby="chart-note">
    <div class="axis"><span>Sep 2013</span><span>Sep 2026</span></div>
    <p id="chart-note">Recipients per 100 residents aged 18–64</p>
    <div class="rates"><span>Kawerau <b id="kawerau"></b></span><span>Queenstown-Lakes <b id="queenstown"></b></span></div>`;
  const range = $('#quarter');
  const formatRate = (value) => (value === null ? 'Suppressed' : value.toFixed(1));
  function update() {
    const i = Number(range.value);
    const [period, total, kawerau, lakes] = quarters[i];
    const date = new Date(period + '-01T00:00:00Z').toLocaleDateString('en-NZ', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const count = total.toLocaleString('en-NZ');
    $('#quarter-date').textContent = date;
    $('#national').textContent = count;
    $('#kawerau').textContent = formatRate(kawerau);
    $('#queenstown').textContent = formatRate(lakes);
    range.setAttribute(
      'aria-valuetext',
      `${date}, ${count} nationally. Kawerau ${formatRate(kawerau)}, Queenstown-Lakes ${formatRate(lakes)}.`
    );
    panel.style.setProperty('--quarter', (x(i) / 520) * 100 + '%');
    panel.style.setProperty('--total', y(total) + 'px');
  }
  range.oninput = update;
  update();
}
const caseMedia = (p) =>
  p.maps
    ? p.maps.map((id) => maps.find((m) => m.id === id))
    : [{ src: 'assets/media/' + p.id + '.webp', title: p.title, alt: p.alt }];
let currentProject;
function showCase(p) {
  currentProject = p;
  film.pause();
  const featured = !!p.metrics;
  const paragraphs = [
    ['Objective', p.objective],
    ['Methodology', p.methodology],
    ['Technical implementation', p.implementation],
    ['Spatial aggregation & 3D rendering', p.detail],
    ['Findings & applications', p.results],
    ['Decision support', p.application],
    ['Interpretation & limitations', p.limits],
    ['Data sources', p.sources],
  ];
  $('#case-body').innerHTML = `<p class="eyebrow">${p.period}</p>
    <h2 id="case-title">${p.title}</h2><p class="subtitle">${p.subtitle}</p>
    <p class="overview">${p.summary}</p>
    <div class="project-buttons">${featured ? watch : live(p)}${source(p)}</div>
    ${featured ? metrics(p) : `<button data-detail="0" class="case-picture" aria-label="Enlarge ${p.title} preview"><img src="${caseMedia(p).length > 1 ? caseMedia(p)[0].preview : preview(p)}" alt="${caseMedia(p)[0].alt}">${icon('expand')}</button>`}
    ${
      p.maps?.length > 1
        ? '<div class="years">' +
          caseMedia(p)
            .map(
              (m, i) =>
                `<button class="button" data-detail="${i}">${i === 4 ? 'Change chart' : m.title.slice(-4)} ${icon('expand')}</button>`
            )
            .join('') +
          '</div>'
        : ''
    }
    ${featured ? '<div class="quarterly"></div>' : ''}
    ${p.pipeline ? '<h3>Analytical workflow</h3><ol class="workflow">' + p.pipeline.map((w) => '<li>' + w + '</li>').join('') + '</ol>' : ''}
    ${paragraphs
      .filter(([, s]) => s)
      .map(([title, body]) => `<h3>${title}</h3><p>${body}</p>`)
      .join('')}
    <h3>Technology stack</h3>${tags(p.stack)}<h3>Project categories</h3>${tags(p.tags || p.categories.map((c) => categories[c]))}`;
  if (featured) quarterlyChart($('.quarterly'));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function followLink() {
  const p = projects.find((item) => location.hash === '#case-' + item.id);
  if (p) showCase(p);
  else if (dialog.open) dialog.close();
}
function dismissCase() {
  if (location.hash.startsWith('#case-'))
    history.replaceState(
      null,
      '',
      location.pathname + location.search + (history.state?.origin || '#projects')
    );
}
dialog.addEventListener('close', dismissCase);
addEventListener('hashchange', followLink);
followLink();

document.addEventListener('click', (e) => {
  const action = e.target.closest('button, a');
  if (!action) return;
  const data = action.dataset;
  if (data.case) {
    e.preventDefault();
    history.pushState({ origin: location.hash }, '', '#case-' + data.case);
    followLink();
  } else if ('watch' in data) {
    if (dialog.open) {
      dismissCase();
      dialog.close();
    }
    if ($('.featured').hidden) {
      $('#project-filter').value = '';
      $('#project-filter').dispatchEvent(new Event('change'));
    }
    playFilm();
  } else if ('map' in data) showImages(gallery, +data.map);
  else if ('detail' in data) showImages(caseMedia(currentProject), +data.detail);
  else if ('close' in data) action.closest('dialog').close();
});
dialog.addEventListener('click', (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    dialog.close();
});

click('#copy', async () => {
  const address = $('.email a');
  try {
    await navigator.clipboard.writeText(address.textContent);
    $('#copy').innerHTML = icon('check');
    $('#copied').textContent = 'Email copied';
  } catch {
    getSelection().selectAllChildren(address);
    $('#copied').textContent = 'Email selected. Use the copy command on your device.';
  }
  setTimeout(() => {
    $('#copied').textContent = '';
    $('#copy').innerHTML = icon('copy');
  }, 3500);
});
