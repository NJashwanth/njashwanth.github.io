# jneela.dev design spec: Saffron Signal (Dec 28, 2026)

The design was drawn first in Claude Design (canvas "jneela.dev redesign Dec 28") and then built
here. This file records the decisions so later changes stay consistent. The site is redesigned
weekly; each redesign replaces this file.

## Idea

Full stack engineer building toward AI. The page reads as one story: ordered structure (the
products he has shipped) bending into signal (the AI work he is moving into). The hero field shows
that literally: a grid of points on the left that flows into ribbons of light on the right, and
scrolling bends the grid further into the ribbons.

## Colour

Plum black ground, bone ink, one saffron accent. No blue, no white page, no gradient washes.

| Token | Value | Use | Contrast on ground |
| --- | --- | --- | --- |
| `--ground` | `#141017` | page | |
| `--surface` | `#1c1720` | cards, signal strip, lab band | |
| `--raised` | `#241e29` | raised surfaces | |
| `--line` | `#2d2533` | rules and outlines | |
| `--ink` | `#efe7dc` | headings, names | 15.4:1 |
| `--body` | `#b4aab9` | paragraphs | 8.4:1 |
| `--muted` | `#8e8497` | labels, dates | 5.3:1 (4.6:1 on raised) |
| `--signal` | `#f2a541` | accent, links, active states, primary button | 9.2:1 |
| `--field` | `#b8a4e6` | hero field and flow nodes only, never text | |

Saffron is the only colour that carries meaning: the current role, the AI layer of the stack, the
last step of each flow, live numbers.

## Type

- Display: Bricolage Grotesque 700 to 800, tight tracking (-0.03em to -0.045em).
- Body: Geist 400 to 600, 17px, line height 1.6.
- Labels and figures: Geist Mono 12 to 13px, kickers uppercase with 0.14em tracking.
- Sizes are fluid with `clamp()`: hero 46 to 96px, section titles 38 to 60px, contact 48 to 104px.

## Layout

- One scrolling page, max width 1280px, gutters 20 to 48px, section padding 72 to 120px.
- Order: header, hero, signal strip, selected work, the lab, open source, experience, stack, contact.
- Work rows: index, story (type, name, description, tags, links), and a "how it works" flow of
  three nodes. The flow is the one diagram language on the site. Only projects with a public link
  get a full row; the rest sit on one "Also shipped" line under the list.
- Stack: five layers as chip lists, the AI layer first and in saffron.
- Breakpoints: 1024px (hero visual moves behind the copy, two-column grids), 720px (nav becomes a
  scrolling row, everything single column), 420px (flows stack vertically).

## Motion

- Hero field: raw WebGL points, no library. Pointer warps it gently; scroll bends grid into ribbon.
  Loads after `load` on idle, only with motion allowed and WebGL available, and pauses off screen
  or in a hidden tab. The SVG drawing is the fallback and the first paint.
- Reveals: section content rises 18px and fades in once, staggered 70ms.
- Hover: flows and lab cards lift 3px and take a saffron edge; nav links draw an underline.
- `prefers-reduced-motion: reduce`: no field animation, no reveals, no smooth scroll.

## Content rules

- Only real work. No em dashes in copy.
- No home city or address anywhere.
- Live figures (pub.dev points and downloads, Marketplace installs, Commit to Curiosity day count)
  come from `public/data/stats.json`, refreshed by `scripts/fetch-stats.mjs` on every deploy and
  weekly. The HTML carries the last snapshot so the page is complete without JavaScript.
