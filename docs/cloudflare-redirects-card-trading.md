# Cloudflare redirects — card trading / consignment

GitHub Pages does **not** honor Netlify-style `public/_redirects`. Static export also does not emit HTTP `Location` from Next `redirect()`. Production 301s must live in **Cloudflare**.

Card trading and consignment are discontinued. Hide every marketplace URL by sending traffic to Services.

## Redirect Rules (recommended)

Create one rule (or two if you prefer EN/ZH split):

| Field | Value |
|-------|--------|
| If URI Path | starts with `/business/card-trading` |
| Then | Dynamic redirect → `concat("https://appaw.store/business/", "")` **or** static `/business/` |
| Status | 301 |

| Field | Value |
|-------|--------|
| If URI Path | starts with `/zh/business/card-trading` |
| Then | Static redirect → `/zh/business/` |
| Status | 301 |

Keep trailing-slash and nested paths covered (`/sell/`, `/view/`, `/[id]/`).

## Parity files in repo

- `public/_redirects` — Netlify-style mirror (not applied by GitHub Pages)
- `next.config.js` `redirects()` — used by `next start` / non-static runtimes
- `src/proxy.ts` — local/dev 308 to `/business/` (or `/zh/business/`)
