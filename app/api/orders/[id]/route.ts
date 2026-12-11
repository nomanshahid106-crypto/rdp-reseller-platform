import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { decryptText } from '@/lib/crypto';
import { activeGatewayName } from '@/lib/payments';
import { recheckSafepayOrder } from '@/lib/payments/confirm';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let db = await getDB();
  let o = db.orders.find((x) => x.id === id);
  if (!o || (u.role !== 'admin' && o.userId !== u.id)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  // If a Safepay payment is still pending, ask Safepay for the tracker state
  // before answering — confirmation must not depend on the webhook firing
  // (the dashboard endpoint may have no events subscribed). Idempotent:
  // an already-paid order is untouched. Errors are swallowed so the order
  // page always loads.
  if (o.paymentStatus !== 'Payment Verified' && activeGatewayName() === 'safepay'
    && db.payments.some((p) => p.orderId === id && p.provider === 'safepay')) {
    try {
      const res = await recheckSafepayOrder(id);
      if (res.paid) {
        db = await getDB();
        o = db.orders.find((x) => x.id === id) || o;
      }
    } catch { /* status check is best-effort here */ }
  }

  const f = db.fulfilments.find((x) => x.orderId === id);
  const fulfilment = f && o.fulfilmentStatus === 'Delivered'
    ? { ...f, password: decryptText(f.passwordEnc), passwordEnc: undefined }
    : f ? { ...f, passwordEnc: undefined, password: undefined } : null;
  const payment = [...db.payments].reverse().find((p) => p.orderId === id);
  return NextResponse.json({
    order: { ...o, package: db.packages.find((p) => p.id === o.packageId), payment, fulfilment },
  });
}
