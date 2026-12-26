# How BananaBit Works

## Overview

BananaBit can run in two modes using the same codebase:

```
                         ┌─────────────────────────────────────┐
                         │  Browser (index.html + app.js)      │
                         │  - Payment URI builder (BIP-21)     │
                         │  - Wallet checklist (localStorage)  │
                         │  - Mining simulator (in-memory)     │
                         │  - GitHub stats (public API)        │
                         │  - BitPay invoice form              │
                         └───────────────┬─────────────────────┘
                                         │
                   ┌─────────────────────┴──────────────────────┐
                   │                                            │
        Static mode (GitHub Pages)                 Full-stack mode (Node)
        - No server                                 - server/index.js
        - Payment URIs + links work                  - Serves frontend
        - Invoice button shows setup notice           - /api/bitpay/invoice
        - Free hosting                               - BITPAY_API_TOKEN in .env
                   │                                            │
                   │                                    ┌───────▼───────┐
                   │                                    │  BitPay API   │
                   │                                    └───────────────┘
                   ▼
        GitHub public API (repo stats)
```

## File map

| File | Purpose |
| --- | --- |
| `index.html` | Page structure: hero, wallet, mining sim, GitHub, plans, setup, footer |
| `styles.css` | Responsive dark theme + pricing/banner styles |
| `app.js` | All browser logic: nav, payment builder, checklist, simulator, GitHub lookup, invoice UI |
| `server/index.js` | Node/Express server: static hosting + API endpoints |
| `server/package.json` | Dependencies (`express`, `cors`, `dotenv`) and scripts |
| `server/.env.example` | Environment variable template (copy to `.env`, never commit) |
| `render.yaml` | Render blueprint for one-click full-stack deploy |
| `Dockerfile` | Container build for the full-stack app |
| `.github/workflows/pages.yml` | GitHub Pages deployment for the static frontend |
| `.github/ISSUE_TEMPLATE/access_request.yml` | Customer access request form |
| `assets/favicon.svg` | Site icon |
| `docs/` | Commercial, API, architecture, security, and FAQ docs |

## Features explained

### 1. Wallet & payment request builder (static)
- Validates the basic format of a public Bitcoin address (`bc1...` / `1...` / `3...`).
- Generates a BIP-21 `bitcoin:` URI with `amount` and optional `label`.
- Generates a shareable BitPay-style checkout link.
- Saves only your **public address** in `localStorage` for convenience.

### 2. Wallet setup checklist (static)
- Four steps to create and back up a self-custody wallet.
- Progress saved locally in `localStorage`.

### 3. Mining simulator (static, educational)
- Lets you choose a demo hashrate plan and a demo BTC price.
- On each 1-second tick, adds an illustrative BTC amount and emits share/block events to an activity log.
- Stores nothing on a server; resets on page reload.
- **Does not mine Bitcoin.** It is a UI/education demo only.

### 4. GitHub integration (static)
- Accepts `owner/repo` or a full GitHub URL.
- Fetches public repo data (`stargazers_count`, `forks_count`, `open_issues_count`, `language`, `description`, `html_url`, `pushed_at`) and the latest commit from `api.github.com`.
- Remembers the last repo in `localStorage`.
- Subject to GitHub's unauthenticated API rate limits (60 req/hour per IP).

### 5. BitPay invoice API (full-stack)
- Browser calls `POST /api/config` to detect server mode.
- When a server is present and `BITPAY_API_TOKEN` is configured, the invoice form calls `POST /api/bitpay/invoice`.
- The token stays server-side in `server/.env`; it is never shipped to the browser.

## Deployment

- **Static:** push to GitHub → **Settings → Pages → Source: GitHub Actions** → workflow publishes to `https://<username>.github.io/<repo>/`.
- **Full-stack:** import the repo into Render (uses `render.yaml`), deploy the `Dockerfile` anywhere, or run `cd server && npm install && npm start`.

## Security model

See [SECURITY.md](SECURITY.md). Short version: only public addresses in the browser, secrets only in server env vars, verify webhooks before fulfilling orders.
