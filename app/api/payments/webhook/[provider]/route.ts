
import { NextResponse } from 'next/server';
import { getDB, audit } from '@/lib/db';
import { getGateway } from '@/lib/payments';
import { SafepayGateway } from '@/lib/payments/safepay';
import { confirmSafepayPayment } from '@/lib/payments/confirm';

// Safepay webhook endpoint: POST /api/payments/webhook/safepay
// Subscribe in Safepay Dashboard -> Developers -> Endpoints (events version
// 2.0.0): payment.succeeded (and payment.failed). Signature: HMAC-SHA512 hex
// of the JSON payload with the endpoint shared secret, in X-SFPY-SIGNATURE.
async function safepayWebhook(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get('x-sfpy-signature');
  const gw = new SafepayGateway();
  if (!gw.verifyWebhookSignature(raw, signature)) {
    await audit('system', 'safepay_webhook_bad_signature', 'rejected webhook with invalid signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }
  let event: any;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const data = event?.data || {};
  const tracker: string | undefined = data.tracker;

  if (event?.type === 'payment.succeeded' && tracker) {
    const res = await confirmSafepayPayment({
      tracker,
      amountMinor: typeof data.amount === 'number' ? data.amount : undefined,
      currency: data.currency,
      feeMinor: typeof data.fee === 'number' ? data.fee : undefined,
      source: 'webhook',
    });
    // Always 200 for a validly-signed event so Safepay stops retrying;
    // mismatches/unknown trackers are audit-logged inside confirm.
    return NextResponse.json({ ok: true, processed: res.ok, alreadyPaid: Boolean(res.alreadyPaid) });
  }
  if (event?.type === 'payment.failed') {
    // A failed attempt does not fail the order: the shopper can retry on the
    // hosted checkout page, and Safepay sends a webhook per attempt.
    await audit('system', 'safepay_payment_failed', `tracker ${tracker || '?'}: ${data.message || data.code || 'failed'}`);
    return NextResponse.json({ ok: true, processed: false });
  }
  return NextResponse.json({ ok: true, ignored: event?.type || 'unknown' });
}

export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (provider === 'safepay') return safepayWebhook(req);
  const body = await req.json();
  const gw = getGateway(provider);
  let res;
  try { res = await gw.handleWebhook(body); } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 501 }); }
  const db = await getDB();
  if (db.payments.find((p) => p.transactionId === res.transactionId)) return NextResponse.json({ ok: true, idempotent: true });
  return NextResponse.json({ ok: true, received: res });
}
