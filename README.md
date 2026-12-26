# BananaBit

BananaBit is a full-stack, open-source Bitcoin commercial dashboard you can host yourself. It includes:

- **BitPay invoicing (full-stack)** ? create real BitPay invoices from the built-in server (`/api/bitpay/invoice`) using your merchant token.
- **BitPay-friendly payment tools** ? generate a Bitcoin payment URI and a shareable BitPay-style checkout link from your public wallet address.
- **Mining simulator** ? a visual, educational demo of hashrate/reward metrics (no real mining, no real income).
- **GitHub integration** ? load live public repository stats from the GitHub API.
- **Static + server modes** ? run as a static site (GitHub Pages) or as a full-stack Node/Express app for real invoice creation.

> **Important:** This project is a template/demo. The mining feature is a **simulation only** and does not mine real Bitcoin or generate income. Nothing in this project is financial advice.

## What's included

- `index.html` ? the site layout and content
- `styles.css` ? the theme and responsive styles
- `app.js` ? dashboard logic (payment builder, simulator, GitHub lookup, invoice UI)
- `assets/favicon.svg` ? site icon
- `server/` ? Node/Express full-stack server (BitPay invoice API + static hosting)
- `.github/workflows/pages.yml` ? GitHub Pages deployment workflow
- `LICENSE` ? MIT license

## Quick start (static)

Because this is a static site, you can open `index.html` directly in a browser. For the best experience (and to avoid any browser restrictions), serve it locally:

```bash
# Option A: Python
python -m http.server 8000

# Option B: Node (npx)
npx serve .
```

Then open `http://localhost:8000`.

## Full-stack mode (real BitPay invoices)

Use this mode for commercial payment flows where you want the app to create BitPay invoices server-side.

```bash
cd server
npm install
cp .env.example .env
# Edit .env and set BITPAY_API_TOKEN=...
npm start
```

Then open `http://localhost:3000`.

### Server API

- `GET /api/health` ? server status
- `GET /api/config` ? safe public config (no secrets)
- `POST /api/bitpay/invoice` ? create a BitPay invoice (requires `BITPAY_API_TOKEN`)
- `POST /api/bitpay/webhook` ? webhook receiver (verify signatures in production)

**Security:** Never put your BitPay API token in frontend code. Keep it in `server/.env`.

## Make it yours

1. **Add your Bitcoin address** in the Wallet section of the site (or edit the default in `index.html`).
2. **Configure BitPay** by setting `BITPAY_API_TOKEN` in `server/.env` for real invoice creation.
3. **Point the GitHub card at your repo** by entering `your-username/your-repo` in the GitHub section.
4. **Customize the branding** in `index.html` and `styles.css` (name, colors, copy).

## Deploy

### GitHub Pages (static mode, free)
1. Push this project to GitHub.
2. In your GitHub repository, go to **Settings ? Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included workflow (`.github/workflows/pages.yml`) will deploy the site automatically.

> Note: GitHub Pages hosts the static frontend only. The "Create BitPay invoice" button requires the Node server.

### Full-stack hosting (commercial)
Deploy the `server/` Node app to a host that supports Node.js (Render, Railway, Fly.io, VPS, etc.). Set the environment variables from `server/.env.example` in your host's dashboard. The server serves the frontend and the API together.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/shdwkillz/banana-bitpay-site)

Ready-to-use deploy configs are included:
- `render.yaml` — Render blueprint (import the repo; add `BITPAY_API_TOKEN` and `PUBLIC_BASE_URL` in the dashboard)
- `Dockerfile` + `.dockerignore` — container build
- A standalone API-only repo also exists at [shdwkillz/banana-bitpay-server](https://github.com/shdwkillz/banana-bitpay-server) with `render.yaml`, `fly.toml`, and `Dockerfile`.

## BitPay notes

- The **payment request builder** generates a standard `bitcoin:` URI and a shareable BitPay-style checkout link based on the address and amount you enter.
- For real merchant/payment processing (invoices, webhooks, settlement), use the server endpoint with your official [BitPay API](https://developer.bitpay.com/) token. For production, verify webhook signatures and persist order state.

## Safety & disclaimer

- **Never share your private keys or recovery phrase.** This site only uses your public receiving address.
- The mining dashboard is a **simulation for educational/UI purposes only**. It does not connect to mining hardware, does not mine cryptocurrency, and does not generate real earnings.
- This project is provided "as is" without warranty. See the [MIT License](LICENSE).

## License

[MIT](LICENSE) ? 2026 BananaBit Contributors
