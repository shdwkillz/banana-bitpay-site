# Security Guide

## Keys & secrets

| Item | Where it belongs | Never put it here |
| --- | --- | --- |
| Public Bitcoin receive address | Frontend / `localStorage` | — |
| BitPay merchant API token | `server/.env` or host env vars | Frontend JS, HTML, Git |
| Wallet private key / seed phrase | Your own wallet only | Anywhere in this project |

`.gitignore` excludes `.env` and `server/.env` so secrets are not accidentally committed.

## Production checklist

1. **Set `BITPAY_API_TOKEN`** in your hosting provider's environment variables (not in source).
2. **Set `BITPAY_ENV=test`** while testing, then switch to `prod` for real payments.
3. **Set `PUBLIC_BASE_URL`** to your real public HTTPS URL so BitPay redirect/webhook URLs are correct.
4. **Verify BitPay webhook signatures** in `server/index.js` (`POST /api/bitpay/webhook`) before marking any order as paid. The included handler is a stub that only acknowledges receipt.
5. **Persist order state** in a database (the demo does not include a DB). Match `orderId`, `status`, `price`, and `currency` from verified webhooks.
6. **Use HTTPS** (Render/Fly provide it automatically).
7. **Add rate limiting / authentication** on `/api/bitpay/invoice` before exposing it publicly, so visitors cannot spam invoice creation.
8. **Review BitPay's merchant terms** and your local regulatory obligations.

## Reporting a vulnerability

Open a private GitHub security advisory or contact the maintainer via the access request issue template. Please do not post secrets or private keys in public issues.
