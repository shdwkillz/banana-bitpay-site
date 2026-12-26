# Frequently Asked Questions

## Does this mine Bitcoin or make money?
**No.** The mining section is an educational **simulation**. It does not run mining software, connect to hardware or a pool, or produce real BTC. No plan or upgrade changes that.

## Is it really free / MIT licensed?
Yes. The [MIT License](../LICENSE) allows commercial use, modification, distribution, sublicensing, and sale, with only the requirement to keep the copyright/license notice. Paid plans are optional managed hosting, configuration, and support.

## Do I need a BitPay merchant account?
- For the **static payment URI / shareable link builder**: no. You only need a public Bitcoin address.
- For the **server `/api/bitpay/invoice` endpoint**: yes. You need an approved BitPay merchant account and API token, configured in your own server environment.

## Will you ask for my wallet private keys or seed phrase?
**Never.** Only share a public receiving address. Your private keys and recovery phrase must stay exclusively with you.

## Can I deploy it for free?
Yes — the static frontend deploys free on GitHub Pages using the included workflow. Note that GitHub Pages only hosts static files; the Node invoice API needs a Node host (Render free tier, Railway, Fly.io, VPS, or your own machine).

## Why did the GitHub card show a rate limit message?
GitHub's unauthenticated API allows 60 requests/hour per IP. Wait a while, or add your own GitHub token in a future enhancement.

## Can I rebrand and resell it?
Yes, under MIT. Keep the license notice, then change names, colors, copy, and features freely.

## How do I request managed access / Pro / Enterprise?
Open an **Access request** issue here:
https://github.com/shdwkillz/banana-bitpay-site/issues/new?template=access_request.yml
