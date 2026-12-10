"use client";
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import CopyButton from './CopyButton';

/* ---------- Status mapping: order/payment/fulfilment -> Hyonix-style server status ---------- */
export type ServerTone = 'green' | 'amber' | 'orange' | 'red' | 'grey' | 'blue';
export interface ServerStatus { label: string; tone: ServerTone }

export function serverExpiry(o: any): string | null {
  return o?.fulfilment?.expiryDate || o?.expiryDate || null;
}

/* An RDP counts as assigned ONLY when a fulfilment record with an actual
   IP/hostname exists for the order (created solely by an admin delivery
   submission). Payment status or elapsed time never assign an RDP. */
export function hasAssignedRDP(o: any): boolean {
  return !!(o?.fulfilment && (o.fulfilment.ipAddress || o.fulfilment.host));
}

/* Stable RDP ID, derived deterministically from the order once assigned. */
export function rdpIdFor(o: any): string | null {
  return hasAssignedRDP(o) ? `RDP-${shortCode(o.id)}` : null;
}

export function serverStatus(o: any): ServerStatus {
  if (o.paymentStatus === 'Refunded' || o.fulfilmentStatus === 'Refunded') return { label: 'Refunded', tone: 'grey' };
  if (o.paymentStatus === 'Failed' || o.fulfilmentStatus === 'Failed') return { label: 'Failed', tone: 'red' };
  // "Active" is computed ONLY from an existing fulfilment with an IP —
  // a bare 'Delivered' flag without a fulfilment falls through to Processing.
  if (o.fulfilmentStatus === 'Delivered' && hasAssignedRDP(o)) {
    const exp = serverExpiry(o);
    if (exp && new Date(exp) < new Date()) return { label: 'Expired', tone: 'red' };
    return { label: 'Active', tone: 'green' };
  }
  if (o.fulfilmentStatus === 'Delayed') return { label: 'Delayed', tone: 'orange' };
  if (o.paymentStatus === 'Awaiting Payment') return { label: 'Awaiting Payment', tone: 'grey' };
  // Payment Verified + not yet delivered (Processing / Pending) reads as "Processing"
  return { label: 'Processing', tone: 'amber' };
}

const TONE_PILL: Record<ServerTone, string> = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  amber: 'bg-amber-50 text-amber-700 border-amber-300',
  orange: 'bg-orange-50 text-orange-700 border-orange-300',
  red: 'bg-red-50 text-red-600 border-red-300',
  grey: 'bg-slate-100 text-slate-600 border-slate-300',
  blue: 'bg-blue-50 text-brand border-blue-300',
};
const TONE_DOT: Record<ServerTone, string> = {
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  grey: 'bg-slate-400',
  blue: 'bg-brand',
};

export function ServerStatusPill({ status }: { status: ServerStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full border text-xs font-medium whitespace-nowrap ${TONE_PILL[status.tone]}`}>
      <span className={`w-2 h-2 rounded-full shrink-0 ${TONE_DOT[status.tone]}`} />
      {status.label}
    </span>
  );
}

/* ---------- Location flag ---------- */
const FLAGS: [string, string][] = [
  ['united states', '🇺🇸'],
  ['united kingdom', '🇬🇧'],
  ['london', '🇬🇧'],
  ['germany', '🇩🇪'],
  ['netherlands', '🇳🇱'],
  ['singapore', '🇸🇬'],
  ['france', '🇫🇷'],
  ['canada', '🇨🇦'],
];
export function flagFor(location?: string | null): string {
  if (!location) return '🌐';
  const l = location.toLowerCase();
  for (const [key, flag] of FLAGS) if (l.includes(key)) return flag;
  return '🌐';
}

/* ---------- Helpers ---------- */
function fmtDue(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function ymd(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function mdy(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getMonth() + 1)}-${p(d.getDate())}-${d.getFullYear()}`;
}
function shortCode(id: string): string {
  return id.replace(/^ORD-/i, '');
}
function periodLabel(durationDays?: number): string {
  if (durationDays === 30) return 'Monthly';
  if (durationDays === 365) return 'Yearly';
  if (durationDays) return `${durationDays} days`;
  return 'Monthly';
}
function haystack(o: any): string {
  const st = serverStatus(o);
  const loc = o.fulfilment?.location || o.package?.location || '';
  const ip = o.fulfilment?.ipAddress || o.fulfilment?.host || '';
  const created = new Date(o.createdAt);
  const exp = serverExpiry(o);
  const parts = [
    o.id, shortCode(o.id), o.package?.name || '', loc, ip,
    st.label, o.paymentStatus, o.fulfilmentStatus,
    ymd(created), mdy(created), fmtDue(o.createdAt),
    exp ? fmtDue(exp) : '', exp ? ymd(new Date(exp)) : '', exp ? mdy(new Date(exp)) : '',
  ];
  return parts.join(' ').toLowerCase();
}

const iconProps = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9,
  strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className: 'w-4 h-4',
};
const SearchIcon = (<svg {...iconProps}><circle cx="11" cy="11" r="7" /><path d="M20.5 20.5L16.6 16.6" /></svg>);
const WrenchIcon = (<svg {...iconProps}><path d="M14.7 6.3a4.2 4.2 0 0 1 5.6-4L17.5 5l1.8 1.8 2.4-1.3a4.2 4.2 0 0 1-5.5 4.9L8 18.6a2.05 2.05 0 0 1-2.9-2.9l8.2-8.2a4.2 4.2 0 0 0 1.4-1.2z" /></svg>);
const RenewIcon = (<svg {...iconProps}><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 3v4h-4" /></svg>);

/* ---------- Servers table (search + table + pagination footer) ---------- */
export default function ServersTable({ orders }: { orders: any[] }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const rows = useMemo(
    () => [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [orders]
  );
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter(o => haystack(o).includes(needle));
  }, [rows, q]);

  useEffect(() => { setPage(1); }, [q, perPage]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const cur = Math.min(page, totalPages);
  const start = total === 0 ? 0 : (cur - 1) * perPage + 1;
  const end = Math.min(total, cur * perPage);
  const pageRows = filtered.slice((cur - 1) * perPage, cur * perPage);

  return (
    <div>
      {/* Search bar */}
      <div className="relative mb-5">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search server by name / location / status / date (yyyy-mm-dd/mm-dd-yyyy)"
          className="input !py-3 !pr-12 !rounded-lg shadow-[0_1px_4px_rgba(18,40,63,0.05)]"
          aria-label="Search servers"
        />
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 text-navy" aria-hidden="true">{SearchIcon}</span>
      </div>

      <div className="card overflow-hidden">
        <table className="data-table">
            <thead>
              <tr><th>Server ↕</th><th>Location ↕</th><th>IP Address ↕</th><th>Due Date ↕</th><th>Pricing ↕</th><th>Status ↕</th><th>Action</th></tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr><td colSpan={7} className="empty-cell">No data found</td></tr>
              ) : pageRows.map(o => {
                const st = serverStatus(o);
                const delivered = hasAssignedRDP(o);
                const ip = o.fulfilment?.ipAddress || o.fulfilment?.host || null;
                const loc = o.fulfilment?.location || o.package?.location || '—';
                const exp = serverExpiry(o);
                return (
                  <tr key={o.id}>
                    <td data-label="Server">
                      <div>
                        <div className="text-ink font-medium">{o.package?.name || 'RDP'}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{shortCode(o.id)}</div>
                      </div>
                    </td>
                    <td data-label="Location"><span><span className="mr-2 text-base" aria-hidden="true">{flagFor(loc)}</span>{loc}</span></td>
                    <td data-label="IP Address">
                      {delivered && ip ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="font-mono text-[13.5px] text-ink">{ip}</span>
                          <CopyButton text={ip} />
                        </span>
                      ) : (
                        <span className="text-slate-400">— Pending</span>
                      )}
                    </td>
                    <td data-label="Due Date">{delivered && exp ? fmtDue(exp) : '—'}</td>
                    <td data-label="Pricing">
                      <div>
                        <div className="text-ink">${Number(o.amountUSD).toFixed(2)}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{periodLabel(o.package?.durationDays)}</div>
                      </div>
                    </td>
                    <td data-label="Status"><ServerStatusPill status={st} /></td>
                    <td data-label="Action">
                      <div className="flex items-center gap-2 flex-wrap">
                        {st.label === 'Awaiting Payment' ? (
                          <Link href={`/checkout/pay/${o.id}`} className="btn-primary !px-4 !py-2 !text-[13.5px]">Pay Now</Link>
                        ) : (
                          <>
                            <Link href={`/dashboard/orders/${o.id}`} className="btn-primary !px-4 !py-2 !text-[13.5px]">{WrenchIcon}Manage</Link>
                            {delivered && <Link href={`/checkout/${o.packageId}`} className="btn-success !px-4 !py-2 !text-[13.5px]">{RenewIcon}Renew</Link>}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#eef2f7] text-sm text-slate-500">
          <div className="flex items-center gap-3 flex-wrap">
            <span>Show:</span>
            <select
              value={perPage}
              onChange={e => setPerPage(Number(e.target.value))}
              className="border border-line rounded px-2.5 py-1.5 bg-white text-ink"
              aria-label="Servers per page"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>servers per page</span>
            {totalPages > 1 && (
              <span className="ml-auto flex items-center gap-2">
                <button disabled={cur <= 1} onClick={() => setPage(cur - 1)} className="btn-secondary !py-1.5 !px-3 !text-[13px] disabled:opacity-40">Prev</button>
                <span>{cur} / {totalPages}</span>
                <button disabled={cur >= totalPages} onClick={() => setPage(cur + 1)} className="btn-secondary !py-1.5 !px-3 !text-[13px] disabled:opacity-40">Next</button>
              </span>
            )}
          </div>
          <p className="mt-3">Showing {start} to {end} of {total} servers</p>
        </div>
      </div>
    </div>
  );
}
