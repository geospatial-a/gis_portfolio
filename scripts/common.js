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
