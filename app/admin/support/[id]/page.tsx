"use client";
import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import StatusBadge from '@/components/StatusBadge';
import { TicketStatusBadge, PriorityBadge, TicketThread, ReplyBox, STATUSES, PRIORITIES, fmtDateTime } from '@/components/tickets';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/tickets/${id}`).then(async r => {
      const d = await r.json();
      if (!r.ok) { setError(d.error || 'Ticket not found'); return; }
      setData(d);
    }).catch(() => setError('Could not load ticket'));
  }, [id]);

  async function patch(body: any) {
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (r.ok) setData((prev: any) => ({ ...prev, ticket: d.ticket }));
      else setError(d.error || 'Update failed');
    } catch {
      setError('Update failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (error && !data) return (
    <div>
      <p className="text-slate-500 text-sm mb-3"><Link href="/admin/support" className="text-brand hover:underline">← Support Tickets</Link></p>
      <div className="card px-6 py-14 text-center text-slate-500">{error}</div>
    </div>
  );
  if (!data) return <div className="card px-6 py-14 text-center text-slate-500">Loading…</div>;

  const t = data.ticket;
  const labelCls = 'block text-sm font-medium text-ink mb-1.5';
  return (
    <div>
      <p className="text-slate-500 text-sm mb-3"><Link href="/admin/support" className="text-brand hover:underline">← Support Tickets</Link></p>
      <div className="border-b border-line pb-4 mb-6">
        <h1 className="page-title break-words">{t.subject}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-3 text-sm text-slate-500">
          <span className="font-mono text-[13px]">{t.id}</span>
          <TicketStatusBadge s={t.status} />
          <PriorityBadge p={t.priority} />
          <span>{t.category}</span>
          <span>Opened {fmtDateTime(t.createdAt)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          <TicketThread messages={data.messages} customerName={t.customerName} />
          <ReplyBox
            ticketId={t.id}
            closed={t.status === 'Closed'}
            onReplied={d => setData((prev: any) => ({ ...prev, ticket: d.ticket, messages: d.messages }))}
          />
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="text-ink font-semibold text-[17px]">Customer</h2>
            <p className="text-[15px] text-ink font-medium mt-3 break-words">{t.customerName}</p>
            <p className="text-sm text-slate-500 break-all">{t.customerEmail}</p>
            {data.relatedOrder ? (
              <div className="mt-4 pt-4 border-t border-[#eef2f7]">
                <p className="text-sm font-medium text-ink mb-1.5">Related Order</p>
                <Link href={`/admin/orders/${data.relatedOrder.id}`} className="text-brand font-medium hover:underline break-all">{data.relatedOrder.id}</Link>
                <p className="text-sm text-slate-500 mt-1">${data.relatedOrder.amountUSD} · {fmtDateTime(data.relatedOrder.createdAt)}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <StatusBadge s={data.relatedOrder.paymentStatus} />
                  <StatusBadge s={data.relatedOrder.fulfilmentStatus} />
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 mt-4 pt-4 border-t border-[#eef2f7]">No related order.</p>
            )}
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="text-ink font-semibold text-[17px]">Manage Ticket</h2>
            <div>
              <label className={labelCls} htmlFor="t-status">Status</label>
              <select id="t-status" className="input !w-full" value={t.status} disabled={busy}
                onChange={e => patch({ status: e.target.value })}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="t-priority">Priority</label>
              <select id="t-priority" className="input !w-full" value={t.priority} disabled={busy}
                onChange={e => patch({ priority: e.target.value })}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <p className="text-[13px] text-slate-500 leading-relaxed">
              Replying moves an Open ticket to In Progress. The customer is emailed when you reply or mark the ticket Resolved / Closed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
