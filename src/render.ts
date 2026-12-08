/**
 * Renders the whole page to static HTML at build time (and on each dev request).
 * The client script (main.ts) only adds behaviour. With JS off every view is
 * shown in order, the nav links jump to them and Contact opens email.
 * Structure and class names follow DESIGN.md.
 */
import {
  about,
  contact,
  contactStatus,
  filters,
  links,
  packages,
  person,
  projects,
  roles,
  stack,
  views,
  type Link,
  type StatsRef,
  type ViewId,
} from './content.ts';
import { duration, formatMonth, monthOf } from './dates.ts';

export type PubStats = { version?: string; points: number; maxPoints: number; likes: number; downloads30d: number };
export type VsStats = { version?: string; installs: number; rating: number | null; ratingCount: number };
export type Stats = { fetchedAt?: string; pub: Record<string, PubStats>; vscode: Record<string, VsStats> };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Lets snake_case names wrap after an underscore instead of overflowing. */
const breakable = (s: string) => esc(s).replace(/_/g, '_<wbr>');
const noTranslate = (s: string) => (s.includes('_') ? ' translate="no"' : '');
const num = new Intl.NumberFormat('en-US');
const pad = (n: number) => String(n).padStart(2, '0');
const external = (href: string) => (href.startsWith('http') ? ' rel="noopener" target="_blank"' : '');

const icon = {
  arrow: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>',
  mail: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z"/><path d="m4 6 8 7 8-7"/></svg>',
};

const portraitAlt = 'Illustrated portrait of Jashwanth Neela';

/** WebP at 1x and 2x, with a JPG fallback for browsers without WebP. */
function picture(name: '96' | '600', attrs: string) {
  const [one, two, size] = name === '96' ? ['avatar-96', 'avatar-192', 96] : ['about-portrait-600', 'about-portrait-1200', 600];
  const base = '/assets/img/';
  return `<picture>
          <source type="image/webp" srcset="${base}${one}.webp 1x, ${base}${two}.webp 2x">
          <img src="${base}${one}.jpg" srcset="${base}${one}.jpg 1x, ${base}${two}.jpg 2x" alt="${portraitAlt}" width="${size}" height="${size}" ${attrs}>
        </picture>`;
}

/** Registry figures for a package card. */
function figures(ref: StatsRef, stats: Stats): string[] {
  if (ref.registry === 'pub') {
    const s = stats.pub[ref.id];
    if (!s) return [];
    return [`${num.format(s.downloads30d)} downloads / 30d`, `${s.points} pub points`];
  }
  const s = stats.vscode[ref.id];
  if (!s) return ['VS Code'];
  const rated = s.rating != null && s.ratingCount > 0;
  return [`${num.format(s.installs)} installs`, ...(rated ? [`${s.rating!.toFixed(1)} rating`] : []), 'VS Code'];
}

const counts: Record<ViewId, string> = {
  projects: pad(projects.length),
  experience: pad(roles.length),
  'open-source': pad(packages.length),
  about: about.count,
};

function contactButton(cls: string) {
  // A mailto link until main.ts upgrades it to open the dialog.
  return `<a class="btn-primary ${cls}" href="mailto:${esc(links.email)}" data-contact-open>${icon.mail}<span>Contact</span></a>`;
}

function sidebar() {
  const nav = views
    .map(
      (v, i) => `<a class="nav-item" href="#${v.id}" data-nav="${v.id}"${i === 0 ? ' aria-current="page"' : ''}>
          <span class="nav-label"><span class="dot" aria-hidden="true"></span>${esc(v.label)}</span>
          <span class="nav-count" aria-hidden="true">${esc(counts[v.id])}</span>
        </a>`,
    )
    .join('');
  return `<aside class="sidebar">
    <div class="sidebar-top">
      <div class="identity">
        ${picture('96', 'class="avatar"')}
        <div class="identity-text">
          <p class="identity-name">${esc(person.name)}</p>
          <p class="identity-handle">${esc(person.handle)}</p>
        </div>
        ${contactButton('contact-mobile')}
      </div>
      <nav class="nav" aria-label="Workspace sections">
        <p class="nav-heading" aria-hidden="true">Dossier</p>
        ${nav}
      </nav>
    </div>
    <div class="companion">
      <div class="companion-frame">
        ${picture('600', '')}
      </div>
      <p class="companion-status"><span class="dot" aria-hidden="true"></span><span data-status aria-live="polite">${esc(views[0].status)}</span></p>
      <p class="companion-direction">${esc(person.direction)}</p>
      <p class="companion-links">
        <a href="${esc(links.github)}"${external(links.github)}>GitHub</a>
        <a href="${esc(links.pubDev)}"${external(links.pubDev)}>pub.dev</a>
        <a href="mailto:${esc(links.email)}">Email</a>
      </p>
    </div>
  </aside>`;
}

function topbar() {
  const v = views[0];
  const pills = [{ id: 'all', label: 'All' }, ...filters]
    .map(
      (f, i) =>
        `<button type="button" class="pill" data-filter="${f.id}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(f.label)}</button>`,
    )
    .join('');
  return `<header class="topbar">
      <div class="topbar-title">
        <span class="marker"><span class="dot" aria-hidden="true"></span><span data-marker>${esc(v.marker)}</span></span>
        <h1 data-title tabindex="-1">${esc(v.title)}</h1>
      </div>
      <div class="topbar-actions">
        <div class="filters" role="group" aria-label="Filter projects" data-filters>${pills}</div>
        ${contactButton('contact-desktop')}
      </div>
    </header>`;
}

function linkRow(items: Link[]) {
  return items.map((l) => `<a href="${esc(l.href)}"${external(l.href)}>${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join('');
}

function projectsView() {
  const cards = projects
    .map((p, i) => {
      const primary = p.links[0];
      const arrow = primary
        ? `<a class="card-arrow" href="${esc(primary.href)}"${external(primary.href)} aria-label="${esc(p.name)} on ${esc(primary.label)}">${icon.arrow}</a>`
        : '';
      const tags = p.tags.length
        ? `<ul class="tags" aria-label="Stack">${p.tags.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}</ul>`
        : '';
      // Type and status from content.ts, plus the project's real links (none if it has none).
      const cardLinks = p.links.length
        ? `<p class="card-links">${p.links
            .map((l) => `<a href="${esc(l.href)}"${external(l.href)} aria-label="${esc(p.name)}: ${esc(l.label)}">${esc(l.label)}</a>`)
            .join('')}</p>`
        : '';
      const footer = `<div class="card-foot">
              <p class="card-meta"><span>${esc(p.type)}</span><span class="card-status">${esc(p.status)}</span></p>
              ${cardLinks}
            </div>`;
      return `<article class="card${i === 0 ? ' is-selected' : ''}" data-project="${p.id}" data-filter-id="${p.filter}">
          <div>
            <div class="card-head">
              <h3 class="card-title"><button type="button" class="card-select" aria-pressed="${i === 0}" aria-controls="inspector"${noTranslate(p.name)}>${breakable(p.name)}</button></h3>
              ${arrow}
            </div>
            <p class="card-desc">${esc(p.description)}</p>
          </div>
          <div class="card-bottom">
            ${footer}
            ${tags}
          </div>
        </article>`;
    })
    .join('');

  const layers = stack
    .map(
      (l, i) => `<button type="button" class="layer${i === 0 ? ' is-active' : ''}" style="--i:${i}" data-layer="${l.id}" data-label="${esc(l.label)}" aria-pressed="${i === 0}">
            <span class="layer-head"><span class="layer-title">${pad(i + 1)} · ${esc(l.label.toUpperCase())}</span><span class="layer-badge">${esc(l.badge)}</span></span>
            <span class="layer-preview">${esc(l.items.slice(0, 4).join(' · '))}</span>
          </button>`,
    )
    .join('');
  const chips = stack
    .map(
      (l, i) =>
        `<ul class="chips" data-chips="${l.id}" aria-label="${esc(l.label)}"${i === 0 ? '' : ' hidden'}>${l.items.map((c) => `<li class="chip">${esc(c)}</li>`).join('')}</ul>`,
    )
    .join('');

  const inspector = projects
    .map(
      (p, i) => `<div class="inspector-body" data-inspect="${p.id}" data-status="${esc(p.status)}"${i === 0 ? '' : ' hidden'}>
          <dl class="rows">
            <div class="row"><dt>System</dt><dd${noTranslate(p.name)}>${breakable(p.name)}</dd></div>
            <div class="row"><dt>Architecture</dt><dd>${esc(p.architecture)}</dd></div>
            <div class="row"><dt>Role</dt><dd>${esc(p.role)}</dd></div>
            ${p.links.length ? `<div class="row"><dt>Links</dt><dd class="row-links">${linkRow(p.links)}</dd></div>` : ''}
          </dl>
        </div>`,
    )
    .join('');

  return `<section class="view view-projects" id="projects" data-view="projects" aria-labelledby="h-projects">
      <h2 class="view-heading" id="h-projects">Projects</h2>
      <div class="cards" data-cards>${cards}</div>
      <div class="side">
        <section class="panel panel-stack" aria-labelledby="h-stack">
          <div class="panel-head"><h3 class="panel-title" id="h-stack">Interactive 3D Tech Stack</h3><span class="panel-hint" data-layer-label>${esc(stack[0].label)}</span></div>
          <div class="stage" data-stage>
            <div class="stack" role="group" aria-label="Tech stack layers" data-stack>${layers}</div>
          </div>
          <div class="chip-rows" aria-live="polite">${chips}</div>
        </section>
        <section class="panel panel-inspector" id="inspector" aria-labelledby="h-inspector">
          <div class="panel-head"><h3 class="panel-title" id="h-inspector">System Inspector</h3><span class="panel-hint" data-inspect-status>${esc(projects[0].status)}</span></div>
          <div aria-live="polite">${inspector}</div>
        </section>
      </div>
    </section>`;
}

function experienceView() {
  const items = roles
    .map(
      (r) => {
        // A current role's duration is rendered for the build date and refreshed in the browser (main.ts).
        const end = r.end ?? monthOf(new Date());
        const endLabel = r.end ? `<time datetime="${r.end}">${formatMonth(r.end)}</time>` : 'Present';
        const current = r.end ? '' : ` data-duration-from="${r.start}"`;
        const note = r.note ? `${esc(r.note)} ` : '';
        return `<li class="role">
          <h3 class="role-company">${esc(r.company)}</h3>
          <p class="role-title">${esc(r.title)}</p>
          <p class="role-dates"><span><time datetime="${r.start}">${formatMonth(r.start)}</time> to ${endLabel}</span> · <span${current}>${duration(r.start, end)}</span> · <span>${esc(r.location)}</span></p>
          <p class="role-summary">${note}${esc(r.summary)}</p>
        </li>`;
      },
    )
    .join('');
  return `<section class="view view-experience" id="experience" data-view="experience" aria-labelledby="h-experience">
      <h2 class="view-heading" id="h-experience">Experience</h2>
      <ol class="timeline">${items}</ol>
    </section>`;
}

function openSourceView(stats: Stats) {
  const items = packages
    .map((p) => {
      const meta = figures(p.stats, stats);
      return `<li class="pkg-cell${p.span === 2 ? ' span-2' : ''}">
          <a class="pkg" href="${esc(p.href)}"${external(p.href)}>
            <span>
              <span class="pkg-name"${noTranslate(p.name)}>${breakable(p.name)}</span>
              <span class="pkg-desc">${esc(p.description)}</span>
            </span>
            <span class="pkg-meta">${meta.map((m) => `<span>${esc(m)}</span>`).join('')}</span>
          </a>
        </li>`;
    })
    .join('');
  return `<section class="view view-open-source" id="open-source" data-view="open-source" aria-labelledby="h-open-source">
      <h2 class="view-heading" id="h-open-source">Open Source</h2>
      <ul class="packages">${items}</ul>
    </section>`;
}

function aboutView() {
  return `<section class="view view-about" id="about" data-view="about" aria-labelledby="h-about">
      <h2 class="view-heading" id="h-about">About</h2>
      ${picture('600', 'class="portrait" loading="lazy"')}
      <div class="about-copy">
        ${about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
        <dl class="rows">${about.facts.map(([k, v]) => `<div class="row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </div>
    </section>`;
}

function contactDialog() {
  const rows = contact.rows
    .map(
      (r) =>
        `<li><a class="contact-row" href="${esc(r.href)}"${external(r.href)}><span>${esc(r.label)}</span><span class="contact-value">${esc(r.value)}</span></a></li>`,
    )
    .join('');
  return `<dialog class="contact" aria-labelledby="contact-title" data-contact>
    <div class="contact-inner">
      <div class="contact-head">
        <h2 id="contact-title" tabindex="-1">${esc(contact.title)}</h2>
        <button type="button" class="pill" data-contact-close>Close</button>
      </div>
      <ul class="contact-rows">${rows}</ul>
    </div>
  </dialog>`;
}

export function renderPage(stats: Stats): string {
  // View metadata for main.ts: topbar text and companion status per view.
  const meta = Object.fromEntries(views.map((v) => [v.id, { marker: v.marker, title: v.title, status: v.status }]));
  return `<div class="shell">
  ${sidebar()}
  <div class="workspace-col">
    ${topbar()}
    <main class="workspace" data-workspace>
      ${projectsView()}
      ${experienceView()}
      ${openSourceView(stats)}
      ${aboutView()}
    </main>
  </div>
</div>
${contactDialog()}
<script type="application/json" id="view-meta">${JSON.stringify({ views: meta, contactStatus }).replace(/</g, '\\u003c')}</script>`;
}
