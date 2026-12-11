"use client";
import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { TicketStatusBadge, PriorityBadge, TicketThread, ReplyBox, fmtDateTime } from '@/components/tickets';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/tickets/${id}`).then(async r => {
      const d = await r.json();
      if (!r.ok) { setError(d.error || 'Ticket not found'); return; }
      setData(d);
    }).catch(() => setError('Could not load ticket'));
  }, [id]);

  if (error) return (
    <div>
      <p className="text-slate-500 text-sm mb-3"><Link href="/dashboard/support" className="text-brand hover:underline">← Support Tickets</Link></p>
      <div className="card px-6 py-14 text-center text-slate-500">{error}</div>
    </div>
  );
  if (!data) return <div className="card px-6 py-14 text-center text-slate-500">Loading…</div>;

  const t = data.ticket;
  return (
    <div>
      <p className="text-slate-500 text-sm mb-3"><Link href="/dashboard/support" className="text-brand hover:underline">← Support Tickets</Link></p>
      <div className="border-b border-line pb-4 mb-6">
        <h1 className="page-title break-words">{t.subject}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-3 text-sm text-slate-500">
          <span className="font-mono text-[13px]">{t.id}</span>
          <TicketStatusBadge s={t.status} />
          <PriorityBadge p={t.priority} />
          <span>{t.category}</span>
          <span>Opened {fmtDateTime(t.createdAt)}</span>
          {data.relatedOrder && (
            <span>Related order: <Link href={`/dashboard/orders/${data.relatedOrder.id}`} className="text-brand font-medium hover:underline">{data.relatedOrder.id}</Link></span>
          )}
        </div>
      </div>
      <div className="max-w-3xl space-y-6">
        <TicketThread messages={data.messages} customerName={t.customerName} />
        <ReplyBox
          ticketId={t.id}
          closed={t.status === 'Closed'}
          onReplied={d => setData((prev: any) => ({ ...prev, ticket: d.ticket, messages: d.messages }))}
        />
      </div>
    </div>
  );
}
