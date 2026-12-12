
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB, saveDB, audit } from '@/lib/db';
import { getGateway, calcFee, activeGatewayName } from '@/lib/payments';
import { sendEmail } from '@/lib/email';

// Tells the pay page which gateway is active and the order's payment state.
export async function GET(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const orderId = new URL(req.url).searchParams.get('orderId') || '';
  const db = await getDB();
  const o = db.orders.find((x) => x.id === orderId && x.userId === u.id);
  if (!o) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  return NextResponse.json({ gateway: activeGatewayName(), orderId: o.id, amountUSD: o.amountUSD, paymentStatus: o.paymentStatus, fulfilmentStatus: o.fulfilmentStatus });
}

export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { orderId, cardNumber } = await req.json();
  const db = await getDB();
  const o = db.orders.find((x) => x.id === orderId && x.userId === u.id);
  if (!o) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  if (o.paymentStatus === 'Payment Verified') return NextResponse.json({ error: 'Already paid' }, { status: 400 });

  // Safepay hosted checkout: create tracker, hand back the redirect URL.
  // The order is NOT marked paid here; confirmation arrives via webhook /
  // server-side tracker status fetch (see lib/payments/confirm.ts).
  if (activeGatewayName() === 'safepay') {
    const gw = getGateway('safepay');
    const base = (process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin).replace(/\/$/, '');
    let session;
    try {
      session = await gw.createCheckout(o, {
        redirectUrl: `${base}/checkout/pay/${o.id}?returned=1`,
        cancelUrl: `${base}/checkout/pay/${o.id}?cancelled=1`,
      });
    } catch (e: any) {
      return NextResponse.json({ error: e.message || 'Safepay checkout could not be started' }, { status: 502 });
    }
    if (!db.payments.find((p) => p.transactionId === session.tracker)) {
      db.payments.push({
        id: 'pay_' + session.tracker, orderId: o.id, userId: u.id, provider: 'safepay',
        transactionId: session.tracker, amount: o.amountUSD, currency: 'USD',
        status: 'Awaiting Payment', gatewayFee: 0, createdAt: new Date().toISOString(),
      });
      await saveDB(db);
    }
    await audit(u.id, 'safepay_checkout_started', `${o.id} tracker ${session.tracker}`);
    return NextResponse.json({ ok: true, gateway: 'safepay', redirectUrl: session.checkoutUrl, tracker: session.tracker });
  }

  // Sandbox gateway (unchanged behaviour).
  const gw = getGateway();
  const res = await gw.verifyPayment(String(cardNumber || '4242424242424242').replace(/\s/g, ''));
  if (!res.success) {
    o.paymentStatus = 'Failed'; o.fulfilmentStatus = 'Failed';
    await saveDB(db);
    await sendEmail('failure', u.email, { orderId: o.id });
    return NextResponse.json({ error: res.error || 'Payment failed' }, { status: 402 });
  }
  if (db.payments.find((p) => p.transactionId === res.transactionId)) {
    return NextResponse.json({ error: 'Duplicate transaction' }, { status: 409 });
  }
  const fee = calcFee(o.amountUSD);
  db.payments.push({ id: 'pay_' + res.transactionId, orderId: o.id, userId: u.id, provider: 'sandbox', transactionId: res.transactionId, amount: o.amountUSD, currency: 'USD', status: 'Payment Verified', gatewayFee: fee, createdAt: new Date().toISOString() });
  o.paymentStatus = 'Payment Verified'; o.fulfilmentStatus = 'Processing'; o.updatedAt = new Date().toISOString();
  await saveDB(db);
  await audit(u.id, 'payment_verified', o.id);
  await sendEmail('paymentConfirmation', u.email, { orderId: o.id, amount: o.amountUSD });
  await sendEmail('orderProcessing', u.email, { orderId: o.id });
  return NextResponse.json({ ok: true, message: 'Your payment has been confirmed. We are preparing your RDP. Estimated delivery time: 30 minutes to 1 hour.', transactionId: res.transactionId });
}
