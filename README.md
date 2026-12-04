# Notion Widgets

Free and open-source widgets (clock and more) that you embed in a Notion page with `/embed`. Each widget is a static web page; there is no backend. Licensed under [MIT](LICENSE).

## Develop

Requires Node 22+ and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # static site in dist/
pnpm preview  # serve dist/
```

## Layout

- `src/pages/` — one file per route. Each widget gets its own page here (for example `src/pages/clock.astro` → `/clock`).
- `astro.config.mjs` — Astro config. Output is static; no UI framework is installed.
- `dist/` — build output (git-ignored).

## Deploy

Vercel's Git integration deploys every push to `main` to a `*.vercel.app` URL. Vercel detects Astro and runs `pnpm build`, serving `dist/`. No `vercel.json` is needed.

Notion embeds the site in an iframe, so the site must not block framing. Do not add `X-Frame-Options` or a restrictive CSP `frame-ancestors` header. See `docs/research/notion-widget-clock.md`.
