// Page behaviour: header state, active nav, reveals, live figures and the hero field.
// The page is complete without this file; everything here is an enhancement.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Header border once the page scrolls. */
const header = document.querySelector('[data-header]');
const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mark the nav link of the section in view. */
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && sections.length) {
  const current = new Map();
  const spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries) current.set(e.target.id, e.isIntersecting);
      const active = sections.find((s) => current.get(s.id));
      for (const a of navLinks) {
        const on = active && a.getAttribute('href') === `#${active.id}`;
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => spy.observe(s));
}

/* Reveal content once as it enters. Without IntersectionObserver, show everything. */
const reveals = document.querySelectorAll('[data-reveal]');
const showAll = () => reveals.forEach((el) => el.classList.add('is-in'));
if (reduceMotion.matches || !('IntersectionObserver' in window)) {
  showAll();
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -4% 0px', threshold: 0.05 },
  );
  // Anything already on screen at load (the hero above all) shows right away,
  // so the first view never waits on a scroll.
  reveals.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in');
    else io.observe(el);
  });
}

/* Footer year. */
const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

/* Live figures from the weekly snapshot. The HTML already holds the last known values. */
const fmt = new Intl.NumberFormat('en-US');
function statValue(stats, key) {
  const [kind, a, b] = key.split(':');
  if (kind === 'pub' || kind === 'vscode') return stats[kind]?.[a]?.[b];
  if (kind === 'sum') return Object.values(stats[a] ?? {}).reduce((t, p) => t + (Number(p?.[b]) || 0), 0) || undefined;
  if (kind === 'count' && a === 'published') {
    const n = Object.keys(stats.pub ?? {}).length + Object.keys(stats.vscode ?? {}).length;
    return n || undefined;
  }
  if (kind === 'curiosity') {
    const c = stats.curiosity;
    if (!c) return undefined;
    if (a === 'days') return c.days;
    if (a === 'latest' && c.latest) return `Day ${String(c.latest.day).padStart(3, '0')}, ${c.latest.name}`;
  }
  return undefined;
}

fetch('/data/stats.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
  .then((stats) => {
    document.querySelectorAll('[data-stat]').forEach((el) => {
      const v = statValue(stats, el.dataset.stat);
      if (v === undefined || v === null || v === '') return;
      el.textContent = typeof v === 'number' ? fmt.format(v) : v;
    });
  })
  .catch(() => {
    /* Keep the prerendered figures. */
  });

/* Hero field: after load, on idle, only with motion allowed, WebGL and no Save-Data. */
const fieldHost = document.querySelector('[data-field]');
let stopField = null;
const canField = () =>
  fieldHost && !reduceMotion.matches && !navigator.connection?.saveData && !new URLSearchParams(location.search).has('static');

function startField() {
  if (!canField() || stopField) return;
  import('./field.js')
    .then(({ mountField }) => {
      if (!reduceMotion.matches) stopField = mountField(fieldHost);
    })
    .catch((err) => console.warn('[field] not loaded:', err));
}

function whenIdle(fn) {
  if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 300);
}

if (document.readyState === 'complete') whenIdle(startField);
else window.addEventListener('load', () => whenIdle(startField), { once: true });

reduceMotion.addEventListener?.('change', () => {
  if (reduceMotion.matches) {
    stopField?.();
    stopField = null;
    fieldHost?.querySelector('canvas')?.remove();
    fieldHost?.classList.remove('is-live');
    showAll();
  } else {
    startField();
  }
});
