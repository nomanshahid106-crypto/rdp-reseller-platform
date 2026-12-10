"use client";
import { useMemo } from 'react';
import Link from 'next/link';
import CopyButton from './CopyButton';
import { ServerStatusPill, hasAssignedRDP, rdpIdFor, serverStatus } from './ServersTable';

/* Payment status pill for the tracking table.
   'Payment Verified' (set only by server-side payment verification) -> Paid. */
function paymentPill(o: any): { label: string; cls: string; dot: string } {
  if (o.paymentStatus === 'Payment Verified')
    return { label: 'Paid', cls: 'bg-emerald-50 text-emerald-700 border-emerald-300', dot: 'bg-emerald-500' };
  if (o.paymentStatus === 'Refunded')
    return { label: 'Refunded', cls: 'bg-slate-100 text-slate-600 border-slate-300', dot: 'bg-slate-400' };
  if (o.paymentStatus === 'Failed')
    return { label: 'Failed', cls: 'bg-red-50 text-red-600 border-red-300', dot: 'bg-red-500' };
  return { label: 'Pending', cls: 'bg-slate-100 text-slate-600 border-slate-300', dot: 'bg-slate-400' };
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/* Dedicated "My RDP Orders" tracking table.
   RDP Status is derived by serverStatus(): "Active" appears ONLY when a
   fulfilment with an IP exists for the order (i.e. after an admin has
   submitted the RDP details) — never from payment alone. */
export default function RdpOrdersTable({ orders }: { orders: any[] }) {
  const rows = useMemo(
    () => [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [orders]
  );

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="data-table min-w-[980px]">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>RDP ID</th>
              <th>RDP Details / Configuration</th>
              <th>Payment Amount</th>
              <th>Payment Status</th>
              <th>RDP Status</th>
              <th>Purchase Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="empty-cell">No data found</td></tr>
            ) : rows.map(o => {
              const assigned = hasAssignedRDP(o);
              const rdpId = rdpIdFor(o);
              const ip = o.fulfilment?.ipAddress || o.fulfilment?.host || null;
              const pay = paymentPill(o);
              const st = serverStatus(o);
              const rdpLabel = st.label === 'Awaiting Payment' ? 'Pending Payment' : st.label;
              const p = o.package || {};
              const configMain = [p.ram ? `${p.ram} RAM` : null, p.cpu || null, p.storage || null].filter(Boolean).join(' · ');
              const configSub = [p.os || null, o.fulfilment?.location || p.location || null].filter(Boolean).join(' · ');
              return (
                <tr key={o.id}>
                  <td>
                    <Link href={`/dashboard/orders/${o.id}`} className="font-mono text-[13px] text-brand font-medium hover:underline">{o.id}</Link>
                  </td>
                  <td>
                    {assigned && rdpId
                      ? <span className="font-mono text-[13px] text-ink">{rdpId}</span>
                      : <span className="text-slate-400">— Not assigned</span>}
                  </td>
                  <td>
                    <div className="text-ink">{configMain || p.name || 'RDP'}</div>
                    {configSub && <div className="text-xs text-slate-400 mt-0.5">{configSub}</div>}
                    {assigned && ip ? (
                      <div className="mt-1.5 inline-flex items-center gap-2">
                        <span className="text-xs text-slate-400">IP:</span>
                        <span className="font-mono text-[13px] text-ink">{ip}</span>
                        <CopyButton text={ip} />
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 mt-1.5 italic">Awaiting admin delivery</div>
                    )}
                  </td>
                  <td className="text-ink font-medium">${Number(o.amountUSD).toFixed(2)}</td>
                  <td>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full border text-xs font-medium whitespace-nowrap ${pay.cls}`}>
                      <span className={`w-2 h-2 rounded-full shrink-0 ${pay.dot}`} />
                      {pay.label}
                    </span>
                  </td>
                  <td><ServerStatusPill status={{ label: rdpLabel, tone: st.tone }} /></td>
                  <td>{fmtDate(o.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-4 border-t border-[#eef2f7] text-sm text-slate-500">
        {rows.length === 0 ? 'No orders yet' : `Showing ${rows.length} order${rows.length === 1 ? '' : 's'} — RDP details appear here automatically once the admin assigns them.`}
      </div>
    </div>
  );
}
