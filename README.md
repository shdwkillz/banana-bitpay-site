# BananaBit

BananaBit is a free, open-source Bitcoin dashboard template you can host yourself. It includes:

- **BitPay-friendly payment tools** — generate a Bitcoin payment URI and a shareable BitPay-style checkout link from your wallet address.
- **Mining simulator** — a visual, educational demo of hashrate/reward metrics (no real mining, no real income).
- **GitHub integration** — load live public repository stats from the GitHub API.
- **Static site** — no backend, no build step. Works on GitHub Pages.

> **Important:** This project is a template/demo. The mining feature is a **simulation only** and does not mine real Bitcoin or generate income. Nothing in this project is financial advice.

## What's included

- `index.html` — the site layout and content
- `styles.css` — the theme and responsive styles
- `app.js` — dashboard logic (payment builder, simulator, GitHub lookup)
- `assets/favicon.svg` — site icon
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow
- `LICENSE` — MIT license

## Quick start (local)

Because this is a static site, you can open `index.html` directly in a browser. For the best experience (and to avoid any browser restrictions), serve it locally:

```bash
# Option A: Python
python -m http.server 8000

# Option B: Node (npx)
npx serve .
```

Then open `http://localhost:8000`.

## Make it yours

1. **Add your Bitcoin address** in the Wallet section of the site (or edit the default in `index.html`).
2. **Point the GitHub card at your repo** by entering `your-username/your-repo` in the GitHub section.
3. **Customize the branding** in `index.html` and `styles.css` (name, colors, copy).

## Deploy to GitHub Pages (free)

1. Create a new GitHub repository (for example, `banana-bitpay-site`).
2. Push this project to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Initial BananaBit site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. The included workflow (`.github/workflows/pages.yml`) will deploy the site automatically. Your site will be available at:

   `https://<your-username>.github.io/<your-repo>/`

## BitPay notes

- The **payment request builder** generates a standard `bitcoin:` URI and a shareable BitPay-style checkout link based on the address and amount you enter.
- For real merchant/payment processing (invoices, webhooks, settlement), use the official [BitPay API](https://developer.bitpay.com/) and a secure backend. Never expose private keys or API secrets in a static site.

## Safety & disclaimer

- **Never share your private keys or recovery phrase.** This site only uses your public receiving address.
- The mining dashboard is a **simulation for educational/UI purposes only**. It does not connect to mining hardware, does not mine cryptocurrency, and does not generate real earnings.
- This project is provided "as is" without warranty. See the [MIT License](LICENSE).

## License

[MIT](LICENSE) © 2026 BananaBit Contributors
