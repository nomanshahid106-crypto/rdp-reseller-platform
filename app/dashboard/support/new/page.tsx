"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageHeader } from '@/components/shell';
import { CATEGORIES, PRIORITIES } from '@/components/tickets';

export default function Page() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [f, setF] = useState({ subject: '', category: 'RDP Not Working', priority: 'Normal', relatedOrderId: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/orders').then(r => r.json()).then(d => setOrders(d.orders || [])).catch(() => {});
  }, []);

  async function submit(e: any) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/tickets', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, relatedOrderId: f.relatedOrderId || null }),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error || 'Could not create ticket'); return; }
      router.push(`/dashboard/support/${d.ticket.id}`);
    } catch {
      setError('Could not create ticket. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const labelCls = 'block text-sm font-medium text-ink mb-1.5';
  return (
    <div>
      <PageHeader title="New Complaint" />
      <div className="card p-6 sm:p-7 max-w-2xl">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className={labelCls} htmlFor="t-subject">Subject</label>
            <input id="t-subject" className="input" placeholder="e.g. My RDP is not connecting"
              value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} required maxLength={150} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls} htmlFor="t-category">Category</label>
              <select id="t-category" className="input !w-full" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="t-priority">Priority</label>
              <select id="t-priority" className="input !w-full" value={f.priority} onChange={e => setF({ ...f, priority: e.target.value })}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls} htmlFor="t-order">Related Order (optional)</label>
            <select id="t-order" className="input !w-full" value={f.relatedOrderId} onChange={e => setF({ ...f, relatedOrderId: e.target.value })}>
              <option value="">No related order</option>
              {orders.map(o => (
                <option key={o.id} value={o.id}>
                  {o.id}{o.package?.name ? ` — ${o.package.name}` : ''} (${o.amountUSD})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="t-message">Message</label>
            <textarea id="t-message" className="input" rows={6}
              placeholder="Describe the problem. Please do not share your RDP password here."
              value={f.message} onChange={e => setF({ ...f, message: e.target.value })} required />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit Complaint'}</button>
            <Link href="/dashboard/support" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
