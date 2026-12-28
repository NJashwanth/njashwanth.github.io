# jneela.dev

Personal site of Jashwanth Neela, Full Stack Engineer building toward AI. Plain static HTML, CSS
and JavaScript in `public/`, with no framework and no build step. Deployed to GitHub Pages.

Design decisions (tokens, type, layout, motion) live in [`DESIGN.md`](DESIGN.md). The site is
redesigned weekly; each redesign is drawn in Claude Design first, then built here.

## Files

- `public/index.html`: the whole page, complete without JavaScript.
- `public/assets/css/site.css`: tokens at the top, then sections in page order, then breakpoints.
- `public/assets/js/main.js`: header state, active nav, reveals, live figures, and the lazy hero field.
- `public/assets/js/field.js`: the hero's WebGL point field, with no library. Add `?static` to the URL to keep the drawing.
- `public/data/stats.json`: pub.dev, VS Code Marketplace and Commit to Curiosity figures.
- `scripts/fetch-stats.mjs`: refreshes `stats.json` (Node built-ins only).

## Edit content

Edit `public/index.html` directly. No em dashes in copy, and no home city or address. A figure
that should stay live carries `data-stat`, for example `data-stat="pub:genui_mock:points"`,
`data-stat="vscode:JashwanthNeela.log-sight:installs"` or `data-stat="curiosity:days"`.

## Develop

```bash
node scripts/fetch-stats.mjs            # optional: refresh the figures
python3 -m http.server 8000 -d public   # http://localhost:8000
```

## Deploy

`.github/workflows/deploy.yml` refreshes the figures, copies the root `CNAME` into `public/`, writes
`sitemap.xml` and publishes `public/` on every push to `main`, plus a weekly rebuild on Mondays.

## License

MIT
