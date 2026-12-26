# BananaBit Server API Reference

Base URL (local): `http://localhost:3000`  
All responses are JSON. Errors return `{ "ok": false, "error": "..." }`.

---

## `GET /api/health`

Server status and BitPay configuration flag (no secrets).

```json
{
  "ok": true,
  "name": "BananaBit",
  "env": "prod",
  "bitpayConfigured": true,
  "time": "2026-12-26T01:56:02.411Z"
}
```

---

## `GET /api/config`

Safe public configuration for the frontend.

```json
{
  "ok": true,
  "merchantName": "BananaBit",
  "bitpayConfigured": true,
  "bitpayEnv": "prod",
  "publicBaseUrl": "https://your-app.onrender.com"
}
```

---

## `POST /api/bitpay/invoice`

Creates a real BitPay invoice server-side. Requires `BITPAY_API_TOKEN` in `server/.env`.

### Request body

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `amount` | number | Yes | Greater than 0 |
| `currency` | string | No | `USD` (default), `EUR`, `GBP`, `CAD`, `AUD`, `BTC` |
| `itemDesc` | string | No | Up to 100 chars, default `BananaBit payment` |
| `buyerEmail` | string | No | Optional buyer email |

```bash
curl -X POST http://localhost:3000/api/bitpay/invoice \
  -H "Content-Type: application/json" \
  -d '{"amount":25,"currency":"USD","itemDesc":"Consulting payment"}'
```

### Success response (`200`)

```json
{
  "ok": true,
  "invoice": {
    "id": "Hq4...",
    "url": "https://bitpay.com/invoice?id=Hq4...",
    "status": "new",
    "price": 25,
    "currency": "USD",
    "expirationTime": 1766720000000
  },
  "raw": { "...": "full BitPay invoice object" }
}
```

### Error responses

- `400` — invalid amount or unsupported currency
- `501` — `BITPAY_API_TOKEN` not configured
- `4xx / 5xx` — forwarded BitPay API error

---

## `POST /api/bitpay/webhook`

Configured as `notificationURL` on created invoices. Currently logs and acknowledges (`200 { "ok": true }`).

**Production requirement:** verify BitPay webhook signatures and persist order state before marking any order paid. Do not trust unverified payloads.

---

## `POST /api/validate-address`

Basic format check for a Bitcoin address (not a full cryptographic checksum validation).

```bash
curl -X POST http://localhost:3000/api/validate-address \
  -H "Content-Type: application/json" \
  -d '{"address":"bc1q..."}'
```

```json
{ "ok": true, "valid": true }
```

---

## Frontend-only payment URI (no server required)

The static page also generates a standard Bitcoin URI locally in the browser:

```
bitcoin:<address>?amount=0.001&label=BananaBit%20payment
```

This works with any BIP-21 compatible wallet and does not need a server or API token.
