import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { activeGatewayName } from '@/lib/payments';
import { recheckSafepayOrder } from '@/lib/payments/confirm';

// Called by the pay page after the customer returns from Safepay's hosted
// checkout (and by its "Check again" button). The redirect alone never marks
// an order paid: we fetch the tracker state server-side from Safepay and only
// confirm on TRACKER_ENDED. The webhook may also confirm first — both paths
// share one idempotent confirm function. Always returns a clear status
// (paid / tracker state / CHECK_FAILED / CONFIRM_REJECTED) so the page can
// stop polling and show the customer what is happening.
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (activeGatewayName() !== 'safepay') return NextResponse.json({ error: 'Safepay is not the active gateway' }, { status: 400 });
  const { orderId } = await req.json();
  const db = await getDB();
  const o = db.orders.find((x) => x.id === orderId && (x.userId === u.id || u.role === 'admin'));
  if (!o) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  const res = await recheckSafepayOrder(o.id);
  if (res.paid) {
    return NextResponse.json({ ok: true, paid: true, state: res.state, message: 'Your payment has been confirmed. We are preparing your RDP. Estimated delivery time: 30 minutes to 1 hour.' });
  }
  return NextResponse.json({ ok: true, paid: false, state: res.state, error: res.error });
}
