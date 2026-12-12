"use client";
import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';

export default function Page() {
  const params = useParams();
  const search = useSearchParams();
  const orderId = String(params.orderId);
  const [gateway, setGateway] = useState<string | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [lastState, setLastState] = useState('');
  const [checkAgain, setCheckAgain] = useState(false);
  const pollRef = useRef(0);

  useEffect(() => {
    fetch(`/api/payments/checkout?orderId=${encodeURIComponent(orderId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.gateway) { setGateway(d.gateway); setAmount(d.amountUSD); }
        if (d.paymentStatus === 'Payment Verified') {
          setOk(true);
          setMsg('Your payment has been confirmed. We are preparing your RDP. Estimated delivery time: 30 minutes to 1 hour.');
        }
      })
      .catch(() => setGateway('sandbox'));
  }, [orderId]);

  // Returning from Safepay hosted checkout: poll our server, which verifies
  // the tracker state with Safepay (the redirect alone never marks paid).
  const runConfirmPoll = () => {
    setConfirming(true);
    setCheckAgain(false);
    setMsg('');
    let tries = 0;
    const tick = async () => {
      tries += 1;
      try {
        const r = await fetch('/api/payments/confirm', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });
        const d = await r.json();
        if (d.state) setLastState(d.state);
        if (d.paid) { setOk(true); setMsg(d.message); setConfirming(false); return; }
        if (d.state === 'CONFIRM_REJECTED') {
          setConfirming(false);
          setCheckAgain(true);
          setMsg(`Safepay reports this payment as completed, but we could not match it to your order (${d.error || 'verification failed'}). Please contact support with your order ID — do not pay again.`);
          return;
        }
      } catch { setLastState('CHECK_FAILED'); }
      if (tries < 10) { pollRef.current = window.setTimeout(tick, 3000); }
      else {
        setConfirming(false);
        setCheckAgain(true);
        setMsg('We could not confirm your payment with Safepay yet. If you completed the payment, please wait a minute and tap "Check payment status again" — do not pay again. You can also open this order from My Orders, which re-checks automatically.');
      }
    };
    tick();
  };

  useEffect(() => {
    if (!search.get('returned') || gateway !== 'safepay' || ok) return;
    runConfirmPoll();
    return () => window.clearTimeout(pollRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, gateway, ok, orderId]);

  async function paySandbox(e: any) {
    e.preventDefault(); setBusy(true);
    const r = await fetch('/api/payments/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, cardNumber: card }),
    });
    const d = await r.json(); setBusy(false);
    if (r.ok) { setOk(true); setMsg(d.message); } else setMsg(d.error || 'Payment failed');
  }

  async function paySafepay() {
    setBusy(true); setMsg('');
    const r = await fetch('/api/payments/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    });
    const d = await r.json();
    if (r.ok && d.redirectUrl) { window.location.href = d.redirectUrl; return; }
    setBusy(false);
    setMsg(d.error || 'Could not start Safepay checkout. Please try again.');
  }

  const banner = 'bg-white border border-line border-l-4 border-l-[#f5c518] rounded px-5 py-4 text-sm text-ink leading-6 shadow-[0_1px_4px_rgba(18,40,63,0.06)]';

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      {gateway === 'safepay' ? (
        <div className={banner}>
          <b>Secure payment by Safepay</b> — you will be redirected to Safepay’s secure checkout page to enter your card details. We never see or store your card number.
        </div>
      ) : (
        <div className={banner}>
          <b>SANDBOX GATEWAY</b> — Test mode only. No real payment. Use 4242 4242 4242 4242 to succeed, 4000 0000 0000 0002 to simulate decline. Card numbers are never stored.
        </div>
      )}
      <div className="card p-7 mt-6">
        <h1 className="text-[30px] font-light text-ink">{gateway === 'safepay' ? 'Payment' : 'Sandbox Payment'}</h1>
        <p className="text-slate-500 text-sm mt-2">Order: {orderId}{amount !== null ? ` · $${amount.toFixed(2)} USD` : ''}</p>

        {search.get('cancelled') && !ok && (
          <p className="text-amber-600 text-sm mt-4">Payment was cancelled on Safepay. You can try again below — you have not been charged.</p>
        )}

        {confirming && !ok && (
          <p className="text-slate-600 text-sm mt-6">Confirming your payment with Safepay… please wait, do not close this page.{lastState && lastState !== 'TRACKER_ENDED' ? ` (Safepay status: ${lastState})` : ''}</p>
        )}

        {!ok && !confirming && checkAgain && gateway === 'safepay' && (
          <button onClick={runConfirmPoll} className="btn-primary w-full mt-6">
            Check payment status again
          </button>
        )}

        {!ok && !confirming && gateway === 'safepay' && (
          <>
            {checkAgain && (
              <p className="text-amber-600 text-sm mt-4">Only pay again if you did not complete the payment on Safepay.</p>
            )}
            <button onClick={paySafepay} disabled={busy} className={`${checkAgain ? 'btn-secondary' : 'btn-primary'} w-full mt-3 disabled:opacity-60`}>
              {busy ? 'Redirecting to Safepay…' : `Pay${amount !== null ? ` $${amount.toFixed(2)}` : ''} with Safepay`}
            </button>
          </>
        )}
        {!ok && !confirming && gateway !== null && gateway !== 'safepay' && (
          <form onSubmit={paySandbox} className="space-y-4 mt-6">
            <input value={card} onChange={(e) => setCard(e.target.value)} className="input font-mono" />
            <button disabled={busy} className="btn-primary w-full disabled:opacity-60">Pay Now (Sandbox)</button>
          </form>
        )}
        {!ok && gateway === null && <p className="text-slate-500 text-sm mt-6">Loading payment options…</p>}

        {msg && <p className={ok ? 'text-emerald-600 text-sm mt-4' : 'text-red-600 text-sm mt-4'}>{msg}</p>}
        {ok && <a href="/dashboard/orders" className="text-brand hover:underline block mt-4 text-sm font-medium">Go to My Orders →</a>}
      </div>
    </div>
  );
}
