# jneela.dev design spec

The source of truth is the Juice design file (`juice-1.html`). This document records its tokens,
type and layout so the code can follow them. If this file and the Juice file disagree, the Juice
file wins. Change values there first, then here.

Positioning: Full Stack Engineer building toward AI. The site is a workspace: a fixed sidebar and
views that switch in place. It is not a long scrolling page.

## Colour tokens

These are the Juice `:root` variables, used as-is. There is no light mode and no theme toggle.

```css
:root {
  --bg-page: #101712;
  --bg-card: #171f19;
  --bg-elevated: #1b241d;
  --ink-primary: #e0e5df;
  --ink-body: #939b94;
  --ink-nav: #8b958d;
  --ink-muted: #7c877e;
  --rust: #ba512a;
  --rust-role: #c25b35;
  --rust-label: #c2633c;
  --rust-timeline: #bd5630;
  --rust-link: #c25d37;
  --rust-chip: #b9532d;
  --border-card: #29332b;
  --border-rule: #252e27;
  --border-timeline: #242d26;
  --border-pill: #202922;
  --border-chip: #29322a;
  --tag-bg: #202921;
  --tag-text: #8e998f;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

| Token | Use | Contrast on `--bg-page` |
| --- | --- | --- |
| `--bg-page` | page, sidebar, chip ground | |
| `--bg-card` | cards, panels, active nav row | |
| `--bg-elevated` | raised surfaces | |
| `--ink-primary` | titles, values | 14.2:1 |
| `--ink-body` | descriptions, paragraphs | 6.4:1 |
| `--ink-nav` | idle nav rows and pills | 5.9:1 |
| `--ink-muted` | labels, counts | 4.9:1 |
| `--rust` | accent: dots, borders, section marker, primary hover fill | 3.7:1 |
| `--rust-role` | handle, panel hints, badges, package stats | 4.2:1 |
| `--rust-label` | inspector and fact-row labels | 4.1:1 on card |
| `--rust-timeline` | role titles in the timeline | 3.9:1 |
| `--rust-link` | links, contact rows | 4.3:1 |
| `--rust-chip` | stack chip text | 3.8:1 |
| `--border-card` | card and panel edges | |
| `--border-rule` | rules, shell dividers | |
| `--border-timeline` | timeline separators | |
| `--border-pill` | idle pill outline | |
| `--border-chip` | stack chip outline | |
| `--tag-bg` / `--tag-text` | project tags | 5.1:1 |

### Small rust text (the one change to the Juice colours)

Juice's rust values are under 4.5:1 for small text. For rust text under 16px (labels, handles,
badges, counts, stats, links, chips, the section marker), each value is lightened in HSL, with hue
and saturation kept, just far enough to reach 4.5:1 on the background it sits on. The exact Juice
values stay for dots, borders, focus rings, hover fills and any large text.

| Text token | Value | Replaces | Sits on | Contrast |
| --- | --- | --- | --- | --- |
| `--rust-text` | `#d05b2f` | `--rust` `#ba512a` | `--bg-page` (section marker) | 4.53:1 |
| `--rust-role-text` | `#cc6843` | `--rust-role` `#c25b35` | `--bg-card` (handle, hints, badges, stats, active count) | 4.52:1 |
| `--rust-label-text` | `#c66c47` | `--rust-label` `#c2633c` | `--bg-card` (inspector and fact labels) | 4.52:1 |
| `--rust-timeline-text` | `#cc5e35` | `--rust-timeline` `#bd5630` | `--bg-page` (role titles) | 4.53:1 |
| `--rust-link-text` | `#ca6944` | `--rust-link` `#c25d37` | `--bg-card` (links, contact rows) | 4.51:1 |
| `--rust-chip-text` | `#cd5d33` | `--rust-chip` `#b9532d` | `--bg-page` (stack chips) | 4.52:1 |

Where a token is used on both grounds, it is set for the lighter one (`--bg-card`), so it also
passes on `--bg-page`.

Still under 4.5:1, by design: the Contact button's hover state puts `--ink-primary` on a `--rust`
fill (3.8:1), as the Juice file does.

## Type

Two families. No other fonts.

- **Inter** 300 and 400 for all text. Text under 16px is 400, for readability. 300 is kept only
  for large titles: the topbar title and the dialog title. (Juice sets most text in 300; this is a
  deliberate change.)
- **JetBrains Mono** 400 and 500 for labels, tags, counts, handles, badges and stats.
- Self-hosted woff2 via Fontsource (`@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`),
  latin subset, both preloaded.

Sizes below are the Juice pixel values. In the stylesheet each is written in rem (px ÷ 16), so it
scales with the root size (see Scale).

| Role | Spec |
| --- | --- |
| Modal title | Inter 300, 22/28, -0.6px |
| Topbar title | Inter 300, 16/22, -0.4px |
| Project title | Inter 400, 16/22, -0.4px |
| About copy | Inter 400, 15/25, `--ink-body` |
| Item name (role, package) | Inter 400, 15/22 |
| Body | Inter 400, 14/22 |
| Description | Inter 400, 13.5/21, `--ink-body` |
| Nav row, fact row, pill | Inter 400, 13/18 |
| Panel title | Mono 500, 11/14, uppercase, 0.7px |
| Section marker | Mono 500, 10/14, uppercase, 0.8px, `--rust` |
| Tag, handle, count | Mono 400, 11/14, 0.3px |
| Status, badge | Mono 400, 10.5/14 |

## Scale

The site fills the viewport at any size, with type and spacing growing together.

- **Root size:** `html { font-size: clamp(14px, 0.55vw + 8px, 18px); }`. That is 14px up to about
  1090px wide, 16px at about 1450px, and 18px from about 1820px.
- **Everything in rem:** font sizes, line heights, letter spacing, paddings, gaps, fixed widths and
  heights are px ÷ 16. A layout that measures 14px text at a 16px root measures 15.75px at 18px.
- **Still in px:** borders, radii, shadows, focus rings, small motion offsets and breakpoints. These
  shouldn't grow with the type.
- **Phones (under 900px)** fix the root at 16px. The clamp would give 14px there and shrink body
  text to about 12px.
- **Shell columns:** the sidebar is `clamp(240px, 16vw, 320px)` and the Projects side column
  (stack and Inspector) is `clamp(380px, 26vw, 520px)`. The shell has no max width and no outer
  borders.
- **Cards size to their content.** They never stretch to fill the screen.
  - Each card has a 14rem minimum height. Cards in the same row share its height, so the grid
    stays aligned.
  - The Projects column and the stack/Inspector column both align to the top. If the projects end
    higher, they just end; nothing stretches to match.
- **Three columns:** above 1920px, the grid uses three project columns once there are five or more
  projects. With four, it stays two by two.
- **3D stack:** the stack panel is a size container, and the stage and layers are sized in `cqi`
  relative to its width. Every value is the Juice pixel value ÷ 368, the panel's width in Juice.
  - The stage uses `aspect-ratio: 368 / 290` instead of a fixed 290px height.
  - Layer text grows with the panel, with a floor of 11px for titles and 10px for the rest.
- **Narrower desktops:** when the workspace is under 960px wide, the side panels move under the
  cards.

## Layout

The desktop app shell, from Juice. Pixel values are at a 16px root; see Scale for how they grow.

- **Shell:** grid of the sidebar and a fluid main column, full viewport width, 100vh. Only the
  workspace area scrolls.
- **Sidebar** (padding 20px 18px):
  - Identity: 40px round headshot, name, `jneela.dev` handle in mono.
  - "Dossier" nav: Projects 04, Experience 06, Open Source 05, About 6Y.
  - Companion card at the bottom: the painterly portrait, a status line, "Full Stack → AI
    Engineering", and links to GitHub, pub.dev and Email.
- **Topbar** (56px, padding 0 28px): section marker and title on the left; filter pills
  (Projects view only) and the Contact button on the right.
- **Workspace** (padding 24px 28px 32px) shows one view at a time:
  - **Projects:** a 2-column card grid plus the side column, gap 24. The side column holds the
    Interactive 3D Tech Stack panel and the System Inspector.
  - **Project card:** title and arrow link, then the description. The footer and the tags sit at
    the bottom of the card.
    - **Footer** (added; Juice's cards have none): above the tags, behind a hairline rule. It shows:
      - the type in mono `--ink-muted`: VS Code extension, pub.dev package, Chrome extension or
        Flutter app;
      - the status in mono `--rust-role-text`;
      - the project's real links (Marketplace, pub.dev, Source) in `--rust-link-text`. A project
        with no links shows none.
    - **Footer layout:** cards under 26rem wide put the links on their own line. Wider cards put
      everything on one line with the links on the right. The card is a size container, so every
      card in a grid gets the same layout.
    - **Content:** all of it comes from `src/content.ts`, with no invented metrics. A project with
      no confirmed stack (Chrome New Tab) shows no tag row.
  - **Experience:** a two-column timeline, 48px gutter (one column on phones). Each entry: company,
    role title in rust, then a date line in JetBrains Mono 11px (0.6875rem), `--ink-muted`:
    "Feb 2025 to Present · 1 yr 11 mos · Auburn Hills, MI".
    - Dates live in `src/content.ts` as `YYYY-MM`; a role with no `end` is current.
    - Durations count months inclusively, as LinkedIn does (Mar to Jun is 4 mos), in `src/dates.ts`.
    - "Present" is computed at build time and recomputed in the browser from today's date.
    - The line breaks only at a "·", never inside a date range or location.
  - **Open Source:** a 3-column package grid, gap 16. Flutter Folder Lens spans 2 columns.
  - **About:** a 300px portrait beside the copy and fact rows, gap 40, max width 980.
- **Contact modal:** a 480px dialog with a 2px `--rust` border and Juice's vertical gradient
  (`#151d17` → `rgba(186, 81, 42, 0.22)` → `#151d17`), over an 80% `--bg-page` scrim.
- **Images** (in `public/assets/img/`), all with the alt text "Illustrated portrait of Jashwanth
  Neela":
  - **Sidebar avatar:** `avatar-96.webp`, with `avatar-192.webp` at 2x and a JPG fallback.
  - **Companion card and About portrait:** the same image, `about-portrait-600.webp` with
    `about-portrait-1200.webp` at 2x and a JPG fallback.
  - **Icons:** `favicon.png` (64px), and `apple-touch-icon.png` (180px, made from
    `avatar-512.jpg`).
  - **Social image:** `og-image.jpg` (1200×630) for `og:image` and `twitter:image`, with the card
    type `summary_large_image`.
- **Shape:** radius 0 on cards and panels, 30px on pills, 25px on chips, round avatar. No
  shadows except under the 3D stack layers.
- **Mobile (under 900px):** Juice has no mobile layout, so this one is our adaptation.
  - The sidebar becomes a sticky header with the avatar, name and Contact, and a scrollable row of
    nav tabs.
  - Grids collapse to one column. In Projects, the cards come first, then the inspector, then a
    smaller stack.
  - The companion card becomes a compact strip at the end of each view.
  - The contact modal becomes a full-width bottom sheet.

### 3D stack

Five layers, in this order:

1. AI / LLM (ACTIVE)
2. Frontend (WEB)
3. Backend (API)
4. Cloud & Infra (OPS)
5. Mobile (CROSS)

Plain CSS 3D, no WebGL:

- The stage is `perspective: 900px` at Juice's size, written as `244.6cqi` so it scales.
- The group is `rotateX(54deg) rotateZ(-28deg)` with `preserve-3d`.
- Layers sit 36px apart in Z. The selected layer lifts 20px in Z and moves 10px in X. All of these
  are written in `cqi` (px ÷ 368), so they scale with the panel.
- The chip row under the stage lists the selected layer's real stack items.

## Content rules

- **Projects:** exactly four, in this order: Token Meter, genui_mock, Chrome New Tab, Barcode Cart.
  - No filler projects.
  - Filters are All, AI / LLM, Full Stack and Systems. Each one has at least one project.
  - A card or inspector shows a link only when a real URL exists. Never `#`, never "View project".
  - Chrome New Tab has no link and no tags until the Web Store URL is supplied.
- **Experience:** Gridlex is "Software Engineer, Mobile Team Lead". Gold Setu is not listed.
- **Stats:** package and extension numbers come from the registries at build time.
- **Writing:** no em dashes. Use curly quotes and `…`.

## Motion

Nothing is tied to page scroll. Only transform, opacity and colour animate.

| Name | Value | Use |
| --- | --- | --- |
| ui | 150–200ms ease | hover and press colour on nav, pills, cards, layers, contact rows |
| settle | 240–320ms `cubic-bezier(0.22, 1, 0.36, 1)` | incoming view, layer lift, modal, mobile sheet |
| follow | 180ms ease-out | pointer tilt on the stack |

- **View switch:**
  - The outgoing view fades out over 120ms. The incoming view fades in and rises 6px over 240ms.
  - The URL hash updates (`#projects`, `#experience`, `#open-source`, `#about`).
  - Focus moves to the view heading.
- **Companion status** (`aria-live="polite"`):
  - Projects: Tinkering with gears
  - Experience: Coding at desk
  - Open Source: Shipping packages
  - About: Reading notes
  - Contact open: Waving hello
- **Card select:** the inspector rows cross-fade over 180ms.
- **Stack tilt:** mouse only, rotateX 54° ± 7°, rotateZ −28° ± 9°.
- **Contact modal:**
  - Opening: the scrim fades in over 200ms; the dialog scales from 0.98 to 1 over 240ms.
  - Focus is trapped in the dialog.
  - Esc, Close or a scrim click closes it, and focus returns to Contact.
- **Reduced motion:** no movement or scale, only instant swaps or plain fades. No tilt, no layer
  lift.
- **Not used:**
  - intro animations
  - scroll-linked motion or a smooth-scroll library
  - looping ambient motion
  - WebGL
