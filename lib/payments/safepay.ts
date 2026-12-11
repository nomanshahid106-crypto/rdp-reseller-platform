import crypto from 'crypto';
import { calcFee } from './types';

// Safepay Express Checkout (hosted checkout) integration.
// Docs: https://safepay.alihamas.pk/docs/payments/get-started/express-checkout
// Flow: POST /order/payments/v3/ (tracker) -> POST /client/passport/v1/token (TBT)
//       -> redirect shopper to {host}/embedded/?environment=..&tracker=..&tbt=..&source=hosted&redirect_url=..&cancel_url=..
// Confirmation: payment.succeeded webhook (HMAC-SHA512, X-SFPY-SIGNATURE header)
//       and/or GET /reporter/api/v1/payments/{tracker} (state TRACKER_ENDED = paid).
// Amounts are sent in the lowest denomination (USD cents). Card details are
// entered only on Safepay's hosted page — we never see or store card numbers.

export interface SafepayConfig {
  apiKey: string;       // public merchant API key (merchant_api_key)
  secretKey: string;    // X-SFPY-MERCHANT-SECRET header value
  webhookSecret: string;
  environment: 'sandbox' | 'production';
  host: string;
}

export function safepayConfig(): SafepayConfig {
  const apiKey = process.env.SAFEPAY_API_KEY || '';
  const secretKey = process.env.SAFEPAY_SECRET_KEY || '';
  const webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET || '';
  const environment = (process.env.SAFEPAY_ENV || 'sandbox') === 'production' ? 'production' : 'sandbox';
  if (!apiKey || !secretKey) {
    throw new Error('Safepay not configured: set SAFEPAY_API_KEY and SAFEPAY_SECRET_KEY (see README "Safepay setup")');
  }
  const host = process.env.SAFEPAY_API_HOST
    || (environment === 'production' ? 'https://api.getsafepay.com' : 'https://sandbox.api.getsafepay.com');
  return { apiKey, secretKey, webhookSecret, environment, host };
}

export function safepayConfigured(): boolean {
  return Boolean(process.env.SAFEPAY_API_KEY && process.env.SAFEPAY_SECRET_KEY);
}

async function sfpyFetch(cfg: SafepayConfig, path: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(cfg.host + path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-SFPY-MERCHANT-SECRET': cfg.secretKey,
      ...(init.headers || {}),
    },
    cache: 'no-store',
  });
  const text = await res.text();
  let json: any = null;
  try { json = JSON.parse(text); } catch { /* non-JSON error body */ }
  if (!res.ok) {
    const msg = json?.status?.errors?.join('; ') || json?.message || text.slice(0, 200) || res.statusText;
    throw new Error(`Safepay API ${path} failed (${res.status}): ${msg}`);
  }
  return json;
}

export class SafepayGateway {
  name = 'safepay';
  fee = calcFee;

  // Creates a payment tracker + auth token and returns the hosted checkout URL.
  async createCheckout(order: { id: string; amountUSD: number }, urls: { redirectUrl: string; cancelUrl: string }) {
    const cfg = safepayConfig();
    const amountMinor = Math.round(order.amountUSD * 100);
    const trackerRes = await sfpyFetch(cfg, '/order/payments/v3/', {
      method: 'POST',
      body: JSON.stringify({
        merchant_api_key: cfg.apiKey,
        intent: 'CYBERSOURCE',
        mode: 'payment',
        currency: 'USD',
        amount: amountMinor,
        metadata: { order_id: order.id },
      }),
    });
    const tracker: string | undefined = trackerRes?.data?.tracker?.token;
    if (!tracker) throw new Error('Safepay did not return a tracker token');

    const tbtRes = await sfpyFetch(cfg, '/client/passport/v1/token', { method: 'POST', body: JSON.stringify({}) });
    const tbt: string | undefined = typeof tbtRes?.data === 'string' ? tbtRes.data : tbtRes?.data?.token;
    if (!tbt) throw new Error('Safepay did not return an authentication token');

    const params = new URLSearchParams({
      environment: cfg.environment,
      tracker,
      tbt,
      source: 'hosted',
      order_id: order.id,
      redirect_url: urls.redirectUrl,
      cancel_url: urls.cancelUrl,
    });
    return { provider: 'safepay', tracker, checkoutUrl: `${cfg.host}/embedded/?${params.toString()}`, amountMinor, currency: 'USD' };
  }

  // Server-side status fetch: state TRACKER_ENDED means the payment completed.
  // Response shape differs across Safepay doc versions: Express Checkout docs
  // show data.tracker.{state,purchase_totals}, Fetch Tracker docs show the
  // tracker directly on data.{state,purchase_totals}. Parse BOTH — reading
  // only data.tracker made a paid tracker look stateless, so confirmation
  // never completed (live bug, order stuck on "Confirming your payment").
  async fetchTracker(tracker: string) {
    const cfg = safepayConfig();
    let res: any;
    try {
      res = await sfpyFetch(cfg, `/reporter/api/v1/payments/${encodeURIComponent(tracker)}`, { method: 'GET' });
    } catch (e1) {
      // Payments 2.0 reporter (v2) as fallback if v1 is unavailable.
      try {
        res = await sfpyFetch(cfg, `/reporter/api/v2/payments/${encodeURIComponent(tracker)}`, { method: 'GET' });
      } catch {
        throw e1;
      }
    }
    const t = res?.data?.tracker || res?.data || {};
    const quote = t.purchase_totals?.quote_amount || {};
    const rawAmount = quote.amount;
    const amountMinor = typeof rawAmount === 'number'
      ? rawAmount
      : (typeof rawAmount === 'string' && rawAmount.trim() !== '' && !Number.isNaN(Number(rawAmount))
        ? Number(rawAmount)
        : undefined);
    return {
      tracker: t.token || tracker,
      state: t.state as string | undefined,
      paid: t.state === 'TRACKER_ENDED',
      amountMinor,
      currency: quote.currency as string | undefined,
      raw: res,
    };
  }

  // Webhook HMAC verification per docs: HMAC-SHA512 hex of the JSON payload,
  // keyed with the endpoint shared secret, sent in X-SFPY-SIGNATURE.
  // We check both the raw request body and the re-stringified JSON (the docs'
  // custom-solution example stringifies the parsed payload).
  verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
    const secret = process.env.SAFEPAY_WEBHOOK_SECRET || '';
    if (!secret || !signature) return false;
    const candidates = [rawBody];
    try { candidates.push(JSON.stringify(JSON.parse(rawBody))); } catch { /* raw only */ }
    return candidates.some((payload) => {
      const expected = crypto.createHmac('sha512', secret).update(Buffer.from(payload)).digest('hex');
      const a = Buffer.from(expected);
      const b = Buffer.from(signature.trim().toLowerCase());
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    });
  }

  async verifyPayment(): Promise<never> {
    throw new Error('Safepay payments are confirmed via webhook / tracker status, not card verification');
  }

  async handleWebhook(): Promise<never> {
    throw new Error('Safepay webhooks are handled by /api/payments/webhook/safepay with signature verification');
  }
}
