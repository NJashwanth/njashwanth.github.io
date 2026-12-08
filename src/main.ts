/**
 * Behaviour only. The page is complete without this script (render.ts): every view
 * is shown in order and Contact opens email. Timings follow DESIGN.md (Motion).
 */
import './styles/fonts.css';
import './styles/site.css';
import { duration, monthOf } from './dates.ts';

type ViewMeta = { marker: string; title: string; status: string };

const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reducedQuery.matches;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Plays a one-shot CSS animation class, removing it when done. */
function play(el: Element, cls: string) {
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

const metaEl = $('#view-meta');
const meta = metaEl ? (JSON.parse(metaEl.textContent || '{}') as { views: Record<string, ViewMeta>; contactStatus: string }) : null;

/* ---------- Views ---------- */

const viewEls = new Map($$('[data-view]').map((el) => [el.dataset.view!, el]));
const navLinks = $$<HTMLAnchorElement>('[data-nav]');
const workspace = $('[data-workspace]');
const marker = $('[data-marker]');
const title = $('[data-title]');
const statusEl = $('[data-status]');
const filtersEl = $('[data-filters]');
const dialog = $<HTMLDialogElement>('[data-contact]');

const fromHash = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  return viewEls.has(id) ? id : 'projects';
};

const baseTitle = document.title;
let current = '';
let switching: { from: HTMLElement; timer: number } | null = null;

function setStatus(text: string) {
  if (!statusEl || statusEl.textContent === text) return;
  statusEl.textContent = text;
  play(statusEl, 'status-change');
}

function scrollToTop() {
  if (workspace) workspace.scrollTop = 0;
  // Mobile: the document scrolls, under the sticky header.
  if (getComputedStyle(workspace ?? document.body).overflowY === 'visible') window.scrollTo(0, 0);
}

function show(id: string, opts: { focus?: boolean; animate?: boolean } = {}) {
  if (id === current) return;
  const next = viewEls.get(id);
  if (!next) return;
  const prev = viewEls.get(current);
  current = id;

  for (const a of navLinks) {
    if (a.dataset.nav === id) {
      a.setAttribute('aria-current', 'page');
      a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } else a.removeAttribute('aria-current');
  }
  const m = meta?.views[id];
  if (m) {
    if (marker) marker.textContent = m.marker;
    if (title) title.textContent = m.title;
    if (!dialog?.open) setStatus(m.status);
    document.title = id === 'projects' ? baseTitle : `${m.marker} | ${baseTitle}`;
  }
  if (filtersEl) filtersEl.hidden = id !== 'projects';

  // Finish any switch still in progress.
  if (switching) {
    clearTimeout(switching.timer);
    switching.from.hidden = true;
    switching.from.classList.remove('is-leaving');
    switching = null;
  }

  const enter = () => {
    for (const el of viewEls.values()) if (el !== next) el.hidden = true;
    next.hidden = false;
    scrollToTop();
    if (opts.animate !== false && !reduced()) play(next, 'is-entering');
    if (opts.focus) title?.focus({ preventScroll: true });
  };

  if (prev && opts.animate !== false && !reduced()) {
    prev.classList.add('is-leaving');
    switching = {
      from: prev,
      timer: window.setTimeout(() => {
        prev.classList.remove('is-leaving');
        switching = null;
        enter();
      }, 120),
    };
  } else enter();
}

if (viewEls.size) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  show(fromHash(), { animate: false });
  scrollToTop();
  addEventListener('load', scrollToTop, { once: true });

  for (const a of navLinks) {
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const id = a.dataset.nav!;
      if (id !== current) history.pushState(null, '', `#${id}`);
      show(id, { focus: true });
    });
  }
  addEventListener('popstate', () => show(fromHash()));
  addEventListener('hashchange', () => show(fromHash()));
}

/* ---------- Project filters ---------- */

const cards = $$('[data-project]');
const pills = $$<HTMLButtonElement>('[data-filter]');

for (const pill of pills) {
  pill.addEventListener('click', () => {
    const f = pill.dataset.filter!;
    for (const p of pills) p.setAttribute('aria-pressed', String(p === pill));
    for (const card of cards) {
      const match = f === 'all' || card.dataset.filterId === f;
      if (match && card.hidden) {
        card.classList.remove('is-leaving');
        card.hidden = false;
        if (!reduced()) play(card, 'is-entering');
      } else if (!match && !card.hidden) {
        if (reduced()) card.hidden = true;
        else {
          card.classList.add('is-leaving');
          wait(160).then(() => {
            // Skip if a later click brought it back.
            if (!card.classList.contains('is-leaving')) return;
            card.classList.remove('is-leaving');
            card.hidden = true;
          });
        }
      }
    }
  });
}

/* ---------- Card → System Inspector ---------- */

const inspectBodies = $$('[data-inspect]');
const inspectStatus = $('[data-inspect-status]');

function selectProject(id: string) {
  for (const card of cards) {
    const on = card.dataset.project === id;
    card.classList.toggle('is-selected', on);
    $('.card-select', card)?.setAttribute('aria-pressed', String(on));
  }
  for (const body of inspectBodies) {
    const on = body.dataset.inspect === id;
    if (on && body.hidden) {
      body.hidden = false;
      if (!reduced()) play(body, 'is-entering');
      if (inspectStatus) inspectStatus.textContent = body.dataset.status ?? '';
    } else if (!on) body.hidden = true;
  }
}

for (const card of cards) {
  card.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) return;
    selectProject(card.dataset.project!);
  });
}

/* ---------- 3D stack ---------- */

const stackEl = $('[data-stack]');
const stage = $('[data-stage]');
const layers = $$<HTMLButtonElement>('[data-layer]');
const chipRows = $$('[data-chips]');
const layerLabel = $('[data-layer-label]');

function selectLayer(btn: HTMLButtonElement) {
  const id = btn.dataset.layer!;
  for (const l of layers) {
    const on = l === btn;
    l.classList.toggle('is-active', on);
    l.setAttribute('aria-pressed', String(on));
  }
  for (const row of chipRows) row.hidden = row.dataset.chips !== id;
  if (layerLabel) layerLabel.textContent = btn.dataset.label ?? '';
}

layers.forEach((btn, i) => {
  btn.addEventListener('click', () => selectLayer(btn));
  btn.addEventListener('keydown', (e) => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: layers.length - 1 }[e.key];
    if (to == null) return;
    e.preventDefault();
    const next = layers[(to + layers.length) % layers.length];
    next.focus();
    selectLayer(next);
  });
});

if (stage && stackEl) {
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduced()) return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stackEl.style.setProperty('--rx', `${54 - y * 14}deg`);
    stackEl.style.setProperty('--rz', `${-28 + x * 18}deg`);
  });
  stage.addEventListener('pointerleave', () => {
    stackEl.style.removeProperty('--rx');
    stackEl.style.removeProperty('--rz');
  });
}

/* ---------- Contact dialog ---------- */

if (dialog && typeof dialog.showModal === 'function') {
  let opener: HTMLElement | null = null;
  const dialogTitle = $('#contact-title', dialog);

  const close = async () => {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    await wait(160);
    dialog.classList.remove('is-closing');
    dialog.close();
  };

  for (const btn of $$<HTMLAnchorElement>('[data-contact-open]')) {
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      opener = btn;
      dialog.showModal();
      dialogTitle?.focus();
      if (meta) setStatus(meta.contactStatus);
    });
  }
  $('[data-contact-close]', dialog)?.addEventListener('click', close);
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  // A click on the backdrop lands on the dialog element itself; the content fills the inner box.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    const m = meta?.views[current];
    if (m) setStatus(m.status);
    opener?.focus();
  });
}

/** A current role's duration was computed at build time; recompute it from today so it never goes stale. */
const today = monthOf(new Date());
for (const el of $$('[data-duration-from]')) {
  el.textContent = duration(el.dataset.durationFrom ?? today, today);
}
