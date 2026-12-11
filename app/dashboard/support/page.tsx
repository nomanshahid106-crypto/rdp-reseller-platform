"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader, EmptyState } from '@/components/shell';
import { TicketStatusBadge, PriorityBadge, UnreadDot, fmtDateTime } from '@/components/tickets';

export default function Page() {
  const [tickets, setTickets] = useState<any[] | null>(null);
  useEffect(() => {
    fetch('/api/tickets').then(r => r.json()).then(d => setTickets(d.tickets || [])).catch(() => setTickets([]));
  }, []);

  return (
    <div>
      <PageHeader title="Support Tickets" actionLabel="New Complaint" actionHref="/dashboard/support/new" />
      {tickets === null ? (
        <div className="card px-6 py-14 text-center text-slate-500">Loading…</div>
      ) : tickets.length === 0 ? (
        <EmptyState
          title="No tickets yet"
          subtext="Have a problem with your RDP, a payment, or your account? Open a complaint and our team will reply here."
          ctaLabel="New Complaint"
          ctaHref="/dashboard/support/new"
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr><th>Ticket</th><th>Subject</th><th>Category</th><th>Priority</th><th>Status</th><th>Last Updated</th><th></th></tr>
            </thead>
            <tbody>
              {tickets.map(t => (
                <tr key={t.id}>
                  <td data-label="Ticket" className="font-mono text-[13px] whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">{t.unread && <UnreadDot />}{t.id}</span>
                  </td>
                  <td data-label="Subject">
                    <Link href={`/dashboard/support/${t.id}`} className={`text-brand hover:underline break-words ${t.unread ? 'font-semibold' : 'font-medium'}`}>{t.subject}</Link>
                  </td>
                  <td data-label="Category">{t.category}</td>
                  <td data-label="Priority"><PriorityBadge p={t.priority} /></td>
                  <td data-label="Status"><TicketStatusBadge s={t.status} /></td>
                  <td data-label="Last Updated" className="whitespace-nowrap">{fmtDateTime(t.updatedAt)}</td>
                  <td data-label="Action"><Link className="text-brand font-medium hover:underline" href={`/dashboard/support/${t.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-5 py-4 border-t border-[#eef2f7] text-sm text-slate-500">
            {tickets.length} ticket{tickets.length === 1 ? '' : 's'} found
          </div>
        </div>
      )}
    </div>
  );
}
