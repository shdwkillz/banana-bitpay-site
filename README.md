# BananaBit 🍌₿

**A full-stack, MIT-licensed commercial Bitcoin payments dashboard.**

BananaBit lets you accept Bitcoin payments via BitPay, generate BIP-21 payment URIs from any public wallet address, explore mining metrics with an educational simulator, and display live GitHub repository stats — all from one clean, self-hostable app.

🌐 **Live demo:** https://shdwkillz.github.io/banana-bitpay-site/  
📦 **Full-stack repo:** https://github.com/shdwkillz/banana-bitpay-site  
🖥️ **Standalone server repo:** https://github.com/shdwkillz/banana-bitpay-server  
📚 **Docs:** [Commercial & Plans](docs/COMMERCIAL.md) · [API Reference](docs/API.md) · [Architecture](docs/ARCHITECTURE.md) · [Security](docs/SECURITY.md) · [FAQ](docs/FAQ.md)

> **Honest note:** The mining feature is an **educational simulation only**. It does not mine real Bitcoin, connect to hardware, or generate income. BananaBit is a payments/dashboard tool, not an investment or earning product. Nothing here is financial advice.

---

## What's inside

| Area | What it does | Mode |
| --- | --- | --- |
| **Payment request builder** | Enter a public BTC address + amount → get a `bitcoin:` URI and a shareable BitPay-style checkout link | Static |
| **Wallet setup checklist** | 4-step self-custody onboarding with local progress | Static |
| **Mining simulator** | Interactive hashrate/earnings/blocks dashboard + live log (**demo numbers only**) | Static |
| **GitHub integration** | Enter `owner/repo` or a GitHub URL → live stars, forks, issues, language, latest commit | Static |
| **BitPay invoice API** | `POST /api/bitpay/invoice` creates real BitPay invoices using your server-side merchant token | Full-stack |
| **Webhook endpoint** | `POST /api/bitpay/webhook` receiver stub (add signature verification in production) | Full-stack |
| **Plans & access** | Community (free), Pro, Enterprise tiers + GitHub access-request form | Static |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full system diagram and file map.

---

## Plans & access

| Tier | Price | What you get |
| --- | --- | --- |
| **Community** | $0 / forever | Complete MIT-licensed source, static dashboard, payment URI builder, simulator, GitHub stats, self-hosting |
| **Pro** | $49 / month | Everything in Community + managed full-stack server, real BitPay invoice setup, webhook handling, custom branding/domain, priority support |
| **Enterprise** | Custom | Multi-merchant support, verified webhooks + order ledger, role-based API access, dedicated infra + SLA |

👉 **Request access:** https://github.com/shdwkillz/banana-bitpay-site/issues/new?template=access_request.yml

Full details in [docs/COMMERCIAL.md](docs/COMMERCIAL.md). Upgrading never promises mining rewards or profit — paid tiers only cover deployment, configuration, hosting, and support.

---

## Quick start (static, free)

Open `index.html` in a browser, or serve it locally:

```bash
python -m http.server 8000
# or
npx serve .
```

Then visit `http://localhost:8000`.

## Quick start (full-stack / real BitPay invoices)

```bash
cd server
npm install
cp .env.example .env
# Edit .env: set BITPAY_API_TOKEN=your_merchant_token and BITPAY_ENV=test|prod
npm start
```

Visit `http://localhost:3000`. The UI automatically detects server mode and enables the "Create BitPay invoice" form.

**Server endpoints:** `GET /api/health`, `GET /api/config`, `POST /api/bitpay/invoice`, `POST /api/bitpay/webhook`, `POST /api/validate-address` — full examples in [docs/API.md](docs/API.md).

> 🔒 Never expose `BITPAY_API_TOKEN` in frontend code or commit `.env`. See [docs/SECURITY.md](docs/SECURITY.md).

---

## Deploy

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/shdwkillz/banana-bitpay-site)

- **Static (free):** Push to GitHub → **Settings → Pages → Build and deployment → Source: GitHub Actions**. The included `.github/workflows/pages.yml` publishes the frontend to `https://<username>.github.io/<repo>/`.
- **Full-stack (commercial):** Import this repo into Render (`render.yaml` configures it automatically), deploy `Dockerfile` to any container host, or use the standalone [banana-bitpay-server](https://github.com/shdwkillz/banana-bitpay-server) repo (`render.yaml`, `fly.toml`, `Dockerfile`).

---

## Project structure

```
.
├── index.html                          # Landing page + dashboard UI
├── styles.css                          # Responsive theme & plans styles
├── app.js                              # Frontend logic
├── assets/favicon.svg                  # Icon
├── server/
│   ├── index.js                        # Express server + BitPay API
│   ├── package.json / package-lock.json
│   └── .env.example                    # Environment template
├── docs/
│   ├── COMMERCIAL.md                   # Plans, upsell, access process
│   ├── API.md                          # Endpoint reference
│   ├── ARCHITECTURE.md                 # How it works + file map
│   ├── SECURITY.md                     # Production checklist
│   └── FAQ.md                          # Honest answers
├── .github/workflows/pages.yml         # GitHub Pages deploy
├── .github/ISSUE_TEMPLATE/access_request.yml
├── render.yaml                         # Render full-stack blueprint
├── Dockerfile                          # Container build
├── LICENSE                             # MIT
└── README.md
```

---

## Safety & disclaimer

- **Never share your wallet private keys or recovery phrase.** Only a public receiving address is used.
- BitPay invoice creation requires your own approved BitPay merchant account; verify webhook signatures and persist order state in production.
- The mining dashboard is a **simulation** for educational/UI purposes only — no real mining, no earnings, no returns.
- Software is provided "as is" without warranty under the [MIT License](LICENSE).

## License

[MIT](LICENSE) © 2026 BananaBit Contributors — free for commercial use.
