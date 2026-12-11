import { getDB, saveDB, audit } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { calcFee } from './types';
import { SafepayGateway, safepayConfigured } from './safepay';

// Single idempotent confirmation path for Safepay payments, used by BOTH the
// payment.succeeded webhook and the server-side tracker status fetch on return.
// A payment is only ever marked paid here — never from the browser redirect.
export async function confirmSafepayPayment(args: {
  tracker: string;
  amountMinor?: number;   // amount Safepay reports, lowest denomination
  currency?: string;
  feeMinor?: number;      // actual gateway fee if Safepay reports it
  source: 'webhook' | 'status-fetch';
}): Promise<{ ok: boolean; alreadyPaid?: boolean; error?: string }> {
  const db = await getDB();
  const payment = db.payments.find((p) => p.provider === 'safepay' && p.transactionId === args.tracker);
  if (!payment) {
    await audit('system', 'safepay_confirm_unknown_tracker', `${args.tracker} via ${args.source}`);
    return { ok: false, error: 'Unknown tracker' };
  }
  const order = db.orders.find((o) => o.id === payment.orderId);
  if (!order) return { ok: false, error: 'Order not found for tracker' };

  if (order.paymentStatus === 'Payment Verified' || payment.status === 'Payment Verified') {
    return { ok: true, alreadyPaid: true }; // duplicate webhook / double confirm — no-op
  }

  // Amount integrity: what Safepay charged must match the order total.
  // Compare in minor units, but tolerate Safepay reporting major units
  // (9.99 instead of 999) — either denomination of the same total matches.
  const expectedMinor = Math.round(order.amountUSD * 100);
  if (args.amountMinor !== undefined
    && args.amountMinor !== expectedMinor
    && Math.round(args.amountMinor * 100) !== expectedMinor) {
    await audit('system', 'safepay_amount_mismatch', `order ${order.id} tracker ${args.tracker}: expected ${expectedMinor} got ${args.amountMinor} via ${args.source}`);
    return { ok: false, error: 'Amount mismatch' };
  }
  if (args.currency !== undefined && args.currency.toUpperCase() !== 'USD') {
    await audit('system', 'safepay_currency_mismatch', `order ${order.id} tracker ${args.tracker}: currency ${args.currency} via ${args.source}`);
    return { ok: false, error: 'Currency mismatch' };
  }

  payment.status = 'Payment Verified';
  payment.amount = order.amountUSD;
  payment.currency = 'USD';
  payment.gatewayFee = args.feeMinor !== undefined
    ? Math.round(args.feeMinor) / 100
    : calcFee(order.amountUSD);
  order.paymentStatus = 'Payment Verified';
  order.fulfilmentStatus = 'Processing';
  order.updatedAt = new Date().toISOString();
  await saveDB(db);
  await audit(order.userId, 'payment_verified', `${order.id} via safepay ${args.source} tracker ${args.tracker}`);

  const user = db.users.find((u) => u.id === order.userId);
  if (user) {
    await sendEmail('paymentConfirmation', user.email, { orderId: order.id, amount: order.amountUSD });
    await sendEmail('orderProcessing', user.email, { orderId: order.id });
  }
  return { ok: true };
}

// Re-check a pending Safepay order against Safepay's tracker state and
// confirm it if paid. Used by the pay-page return poll AND whenever the
// customer/admin opens the order detail, so confirmation does not depend
// on the webhook firing (the dashboard endpoint may have no events).
// Returns a clear status the UI can show instead of polling forever.
export async function recheckSafepayOrder(orderId: string): Promise<{
  paid: boolean;
  state: string;
  error?: string;
}> {
  const db = await getDB();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { paid: false, state: 'ORDER_NOT_FOUND' };
  if (order.paymentStatus === 'Payment Verified') return { paid: true, state: 'TRACKER_ENDED' };
  const pending = [...db.payments].reverse().find((p) => p.orderId === order.id && p.provider === 'safepay');
  if (!pending) return { paid: false, state: 'NO_TRACKER' };
  if (!safepayConfigured()) return { paid: false, state: 'CHECK_FAILED', error: 'Safepay not configured' };

  let status;
  try {
    status = await new SafepayGateway().fetchTracker(pending.transactionId);
  } catch (e: any) {
    await audit('system', 'safepay_check_failed', `order ${order.id} tracker ${pending.transactionId}: ${e.message}`);
    return { paid: false, state: 'CHECK_FAILED', error: e.message };
  }
  if (!status.paid) return { paid: false, state: status.state || 'UNKNOWN' };

  const res = await confirmSafepayPayment({
    tracker: pending.transactionId,
    amountMinor: status.amountMinor,
    currency: status.currency,
    source: 'status-fetch',
  });
  if (!res.ok) {
    await audit('system', 'safepay_confirm_rejected', `order ${order.id} tracker ${pending.transactionId}: ${res.error}`);
    return { paid: false, state: 'CONFIRM_REJECTED', error: res.error };
  }
  return { paid: true, state: 'TRACKER_ENDED' };
}
