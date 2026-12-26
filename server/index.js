/**
 * BananaBit full-stack server
 * - Serves the static site
 * - Provides a BitPay invoice creation endpoint (server-side token)
 *
 * IMPORTANT: Never expose BITPAY_API_TOKEN to the browser.
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT || 3000);
const BITPAY_ENV = (process.env.BITPAY_ENV || 'prod').toLowerCase();
const BITPAY_API = BITPAY_ENV === 'test' ? 'https://test.bitpay.com' : 'https://bitpay.com';
const BITPAY_API_TOKEN = process.env.BITPAY_API_TOKEN || '';
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const MERCHANT_NAME = process.env.MERCHANT_NAME || 'BananaBit';

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '100kb' }));

// --- Helpers ---
function isLikelyBtcAddress(addr) {
  const a = String(addr || '').trim();
  if (a.length < 26 || a.length > 90) return false;
  const bech32 = /^(bc1|tb1)[ac-hj-np-z02-9]{11,}$/i.test(a);
  const base58 = /^[13][a-km-zA-HJ-NP-Z1-9]{25,39}$/.test(a);
  return bech32 || base58;
}

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function badRequest(res, message) {
  return res.status(400).json({ ok: false, error: message });
}

// --- API ---
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    name: MERCHANT_NAME,
    env: BITPAY_ENV,
    bitpayConfigured: Boolean(BITPAY_API_TOKEN),
    time: new Date().toISOString()
  });
});

app.get('/api/config', (_req, res) => {
  // Safe public config only (no secrets)
  res.json({
    ok: true,
    merchantName: MERCHANT_NAME,
    bitpayConfigured: Boolean(BITPAY_API_TOKEN),
    bitpayEnv: BITPAY_ENV,
    publicBaseUrl: PUBLIC_BASE_URL
  });
});

/**
 * Creates a BitPay invoice (server-side).
 * Requires BITPAY_API_TOKEN in server/.env
 *
 * Body: { amount, currency?: "USD"|"BTC", price?: number, itemDesc?: string, buyerEmail?: string }
 * - If currency is BTC, amount is treated as BTC price in BTC terms via BitPay invoice price fields.
 */
app.post('/api/bitpay/invoice', async (req, res) => {
  try {
    if (!BITPAY_API_TOKEN) {
      return res.status(501).json({
        ok: false,
        error: 'BitPay is not configured on the server. Set BITPAY_API_TOKEN in server/.env to enable invoice creation.'
      });
    }

    const body = req.body || {};
    const currency = String(body.currency || 'USD').toUpperCase();
    const amount = toNumber(body.amount);
    const itemDesc = String(body.itemDesc || `${MERCHANT_NAME} payment`).slice(0, 100);
    const buyerEmail = body.buyerEmail ? String(body.buyerEmail).slice(0, 120) : undefined;

    if (!Number.isFinite(amount) || amount <= 0) {
      return badRequest(res, 'A valid amount greater than 0 is required.');
    }
    if (!['USD', 'BTC', 'EUR', 'GBP', 'CAD', 'AUD'].includes(currency)) {
      return badRequest(res, 'Unsupported currency. Use USD, EUR, GBP, CAD, AUD, or BTC.');
    }

    // Build invoice payload for BitPay
    const payload = {
      token: BITPAY_API_TOKEN,
      price: amount,
      currency,
      itemDesc,
      orderId: `bananabit-${Date.now()}`,
      physical: false,
      redirectURL: `${PUBLIC_BASE_URL}/?paid=1`,
      notificationURL: `${PUBLIC_BASE_URL}/api/bitpay/webhook`,
      // Accept JSON response
      acceptanceWindow: 900
    };

    if (buyerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
      payload.buyer = { email: buyerEmail };
    }

    const response = await fetch(`${BITPAY_API}/invoices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Accept-Version': '2.0.0',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const msg = (data && (data.error || data.message || data.errors?.[0]?.error || data.errors?.[0]))
        ? (data.error || data.message || data.errors?.[0]?.error || JSON.stringify(data.errors?.[0]))
        : `BitPay API error (${response.status})`;
      return res.status(response.status).json({ ok: false, error: String(msg), details: data });
    }

    // BitPay may wrap response in { data: {...} }
    const invoice = data && data.data ? data.data : data;

    return res.json({
      ok: true,
      invoice: {
        id: invoice.id || invoice.guid || null,
        url: invoice.url || null,
        status: invoice.status || null,
        price: invoice.price ?? amount,
        currency: invoice.currency || currency,
        expirationTime: invoice.expirationTime || null
      },
      raw: invoice
    });
  } catch (err) {
    console.error('Invoice creation failed:', err);
    return res.status(500).json({ ok: false, error: 'Server error creating BitPay invoice.' });
  }
});

/**
 * Webhook endpoint (optional). Configure in BitPay merchant settings / invoice notificationURL.
 * For production, verify BitPay signatures before trusting payloads.
 */
app.post('/api/bitpay/webhook', (req, res) => {
  // Minimal acknowledgement. In production, verify signature and update order state.
  console.log('[BitPay webhook] received', JSON.stringify({
    id: req.body?.id,
    status: req.body?.status,
    orderId: req.body?.orderId
  }));
  res.status(200).json({ ok: true });
});

// Simple endpoint to validate a BTC address (used by the UI)
app.post('/api/validate-address', (req, res) => {
  const address = String(req.body?.address || '').trim();
  const valid = isLikelyBtcAddress(address);
  res.json({ ok: true, valid });
});

// --- Static site ---
// Serve the project root (one level up from /server)
const staticRoot = path.join(__dirname, '..');
app.use(express.static(staticRoot, {
  extensions: ['html'],
  etag: true,
  maxAge: '1h'
}));

// Fallback to index.html
app.get('*', (req, res) => {
  // Don't hijack API routes
  if (req.path.startsWith('/api/')) return res.status(404).json({ ok: false, error: 'Not found' });
  return res.sendFile(path.join(staticRoot, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`${MERCHANT_NAME} server running on http://localhost:${PORT}`);
  console.log(`BitPay env: ${BITPAY_ENV} (configured: ${Boolean(BITPAY_API_TOKEN)})`);
});
