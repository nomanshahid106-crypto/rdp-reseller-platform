"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader, Tabs } from '@/components/shell';
import { TicketStatusBadge, PriorityBadge, NeedsReplyBadge, UnreadDot, STATUSES, fmtDateTime } from '@/components/tickets';

export default function Page() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('all');

  useEffect(() => {
    fetch('/api/tickets').then(r => r.json()).then(d => setTickets(d.tickets || [])).catch(() => {});
  }, []);

  const filtered = tickets.filter(t => {
    if (tab === 'needs-reply' && !t.needsReply) return false;
    if (tab !== 'all' && tab !== 'needs-reply' && t.status !== tab) return false;
    if (q) {
      const s = q.toLowerCase();
      const hay = `${t.id} ${t.subject} ${t.customerName} ${t.customerEmail} ${t.category}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    return true;
  });
  const needsReplyCount = tickets.filter(t => t.needsReply).length;
  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'needs-reply', label: `Needs Reply${needsReplyCount ? ` (${needsReplyCount})` : ''}` },
    ...STATUSES.map(s => ({ key: s, label: s })),
  ];

  return (
    <div>
      <PageHeader title="Support Tickets" />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <div className="card p-4 mt-5 flex gap-3 flex-wrap items-center">
        <input placeholder="Search ticket ID / subject / customer name or email" value={q}
          onChange={e => setQ(e.target.value)} className="input flex-1 min-w-[200px]" />
      </div>
      <div className="card overflow-hidden mt-6">
        <table className="data-table">
          <thead>
            <tr><th>Ticket</th><th>Customer</th><th>Subject</th><th>Category</th><th>Priority</th><th>Status</th><th>Last Reply</th><th>Updated</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={9} className="empty-cell">No data found</td></tr>
              : filtered.map(t => (
                <tr key={t.id}>
                  <td data-label="Ticket" className="font-mono text-[13px] whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">{t.unread && <UnreadDot />}{t.id}</span>
                  </td>
                  <td data-label="Customer">
                    <span className="block text-ink font-medium break-words">{t.customerName}</span>
                    <span className="block text-[13px] text-slate-500 break-all">{t.customerEmail}</span>
                  </td>
                  <td data-label="Subject">
                    <Link href={`/admin/support/${t.id}`} className={`text-brand hover:underline break-words ${t.unread ? 'font-semibold' : 'font-medium'}`}>{t.subject}</Link>
                  </td>
                  <td data-label="Category">{t.category}</td>
                  <td data-label="Priority"><PriorityBadge p={t.priority} /></td>
                  <td data-label="Status">
                    <span className="inline-flex items-center gap-2 flex-wrap justify-end">
                      <TicketStatusBadge s={t.status} />{t.needsReply && <NeedsReplyBadge />}
                    </span>
                  </td>
                  <td data-label="Last Reply">{t.lastReplyBy === 'admin' ? 'Support' : 'Customer'}</td>
                  <td data-label="Updated" className="whitespace-nowrap">{fmtDateTime(t.updatedAt)}</td>
                  <td data-label="Action"><Link className="text-brand font-medium hover:underline" href={`/admin/support/${t.id}`}>Open</Link></td>
                </tr>
              ))}
          </tbody>
        </table>
        <div className="px-5 py-4 border-t border-[#eef2f7] text-sm text-slate-500">
          {filtered.length === 0 ? 'No ticket found' : `${filtered.length} ticket${filtered.length === 1 ? '' : 's'} found`}
        </div>
      </div>
    </div>
  );
}
