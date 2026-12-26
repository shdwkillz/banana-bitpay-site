# BananaBit — Commercial Guide & Plans

BananaBit is MIT-licensed software. You can use it for commercial purposes, modify it, rebrand it, and sell services built on it without paying us anything. Paid plans exist for people who want a **managed, production-ready deployment** and support.

## What the code gives you (free, MIT)

| Capability | Included in the repo |
| --- | --- |
| Static dashboard (wallet tools, checklist, mining simulator, GitHub stats) | Yes |
| Bitcoin `bitcoin:` payment URI + shareable BitPay-style link generator | Yes |
| Full-stack Node/Express server (`server/`) | Yes |
| `POST /api/bitpay/invoice` real BitPay invoice creation | Yes (requires your own BitPay merchant token) |
| `POST /api/bitpay/webhook` receiver stub | Yes (signature verification is your responsibility in production) |
| GitHub Pages workflow, Render blueprint, Dockerfile | Yes |
| MIT license (commercial use, modification, resale allowed) | Yes |

## Plans

### Community — $0 / forever
Self-host everything yourself. Free GitHub Pages for the static frontend, or run `server/` on any Node host you choose. You bring your own BitPay merchant account and token.

**Best for:** developers, hobbyists, and DIY merchants.

### Pro — $49 / month
Everything in Community, plus managed delivery:
- Full-stack server deployed and monitored for you
- BitPay merchant API token wiring (token stays in your host environment, never in browser code)
- Webhook handling and payment status tracking setup
- Custom branding, logo, copy, and custom domain
- Deployment guidance and priority email support

**Best for:** small businesses that want to accept Bitcoin payments without running infra.

### Enterprise — Custom
- Multi-merchant / multi-store architecture
- Verified webhook signatures, persistent order ledger, reconciliation exports
- Role-based API access, audit logs
- Dedicated infrastructure, SLA, custom integrations, and onboarding

**Best for:** platforms, marketplaces, and teams with compliance needs.

## How to request access

Open a GitHub **Access request** issue in this repository:

https://github.com/shdwkillz/banana-bitpay-site/issues/new?template=access_request.yml

Choose the tier and describe your use case. We will follow up with deployment options and what credentials you need to provide (and what you should never share).

## What we will never ask for

- Your wallet **private keys**
- Your **recovery / seed phrase**
- Direct access to your personal wallet

We only need a **public receiving address** for the UI, and a **BitPay merchant API token** in your own server environment if you enable real invoicing.

## Honest commercial disclaimer

BananaBit is a **payments and dashboard tool**, not an income product:

- The **mining simulator is a simulation**. It does not mine Bitcoin, connect to mining hardware, or generate earnings.
- No plan guarantees profit, returns, or "financial freedom."
- Real Bitcoin mining requires hardware, electricity, and pool configuration outside this app.
- BitPay invoicing requires your own approved BitPay merchant account and compliance with BitPay's terms.
- Software is provided "as is" under the [MIT License](../LICENSE).
