
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { getGateway, activeGatewayName } from '@/lib/payments';
import { confirmSafepayPayment } from '@/lib/payments/confirm';

// Called by the pay page after the customer returns from Safepay's hosted
// checkout. The redirect alone never marks an order paid: we fetch the
// tracker state server-side from Safepay and only confirm on TRACKER_ENDED.
// The webhook may also confirm first — both paths share one idempotent
// confirm function.
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (activeGatewayName() !== 'safepay') return NextResponse.json({ error: 'Safepay is not the active gateway' }, { status: 400 });
  const { orderId } = await req.json();
  const db = await getDB();
  const o = db.orders.find((x) => x.id === orderId && x.userId === u.id);
  if (!o) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  if (o.paymentStatus === 'Payment Verified') {
    return NextResponse.json({ ok: true, paid: true, message: 'Your payment has been confirmed. We are preparing your RDP. Estimated delivery time: 10–15 minutes.' });
  }
  const pending = [...db.payments].reverse().find((p) => p.orderId === o.id && p.provider === 'safepay');
  if (!pending) return NextResponse.json({ ok: true, paid: false, state: 'NO_TRACKER' });

  let status;
  try {
    status = await getGateway('safepay').fetchTracker(pending.transactionId);
  } catch (e: any) {
    return NextResponse.json({ ok: true, paid: false, state: 'CHECK_FAILED', error: e.message });
  }
  if (!status.paid) return NextResponse.json({ ok: true, paid: false, state: status.state || 'UNKNOWN' });

  const res = await confirmSafepayPayment({
    tracker: pending.transactionId,
    amountMinor: status.amountMinor,
    currency: status.currency,
    source: 'status-fetch',
  });
  if (!res.ok) return NextResponse.json({ ok: true, paid: false, state: 'CONFIRM_REJECTED', error: res.error });
  return NextResponse.json({ ok: true, paid: true, message: 'Your payment has been confirmed. We are preparing your RDP. Estimated delivery time: 10–15 minutes.' });
}
