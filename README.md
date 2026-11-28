# Kanso Denki — website

The site for **Kanso Denki** (簡素電気, "Simple Electric"): a cyberpunk-styled
single-page site for the CLAM micro-terminal and the rest of the toolchain.

## Quick start

The published `index.html` is completely self-contained — all navigation,
header, and page content are inlined. There is no build step required to *view*
it:

```bash
# Option A: open it straight from disk (works offline, no server needed)
xdg-open index.html

# Option B: serve it locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

Navigation uses the URL hash, so these are real, shareable links:

- `#home` — CLAM micro-terminal & core telemetry matrix
- `#products` — the toolchain / project archive
- `#about` — design doctrine & lab capabilities
- `#contact` — comms protocols

With JavaScript disabled, every section is still readable (they stack
vertically). The interactive bits — hash routing, the telemetry switcher,
the menu, and the glow effect — need JS.

## Editing

The fragments in `components/` are the editable **page bodies**. Everything
else about a page — its URL slug, Japanese and English labels, neon palette,
and which fragment to load — lives in the `PAGES` table at the top of
`build.py`. Navigation links, header titles, colour bars, and page sections
are all generated from that one table.

After changing a fragment or the `PAGES` table, regenerate `index.html`:

```bash
python3 build.py
```

To add a page:

1. Add an entry to `PAGES` in `build.py`.
2. Add the matching fragment in `components/`.
3. Run `python3 build.py`.

Styling lives in `style.css`, which imports the modular files in `styles/`.
Behaviour lives in `script.js`.

## Mobile navigation

On screens up to 900px wide the menu hex is tapped (not hovered). The sub-menu
opens as a horizontal row, and the logo/title slides down to make room for it.
Tapping outside the menu, pressing Escape, or choosing a page closes it. On
larger screens the sub-menu opens vertically on hover or keyboard focus.

## Deployment

This repo is configured for GitHub Pages with the custom domain
`kansodenki.com` (see `CNAME`). To publish:

1. Commit and push to `main`.
2. In the repo's **Settings → Pages**, confirm the custom domain is
   `kansodenki.com` and that **Enforce HTTPS** is enabled.
3. DNS for the apex domain should point at GitHub Pages:
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`.

> If a browser reports a certificate error, HTTPS has not been provisioned for
> the custom domain yet. Re-save the custom domain in Settings → Pages, tick
> **Enforce HTTPS**, and wait for GitHub's certificate to be issued. The
> `github.io` URL will then redirect to the `https://` version of the domain.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Generated, self-contained published page |
| `build.py` | Page table + regenerates `index.html` |
| `components/` | Editable page-body fragments |
| `style.css` | Master stylesheet (imports the files in `styles/`) |
| `styles/` | Base layout, header, nav, CLAM, and product styling |
| `script.js` | Hash routing, telemetry tabs, mobile menu, glow effect |
| `CNAME` | GitHub Pages custom domain |
