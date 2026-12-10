"use client";
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import StatusBadge from '@/components/StatusBadge';
import { PageHeader } from '@/components/shell';

function toDateInput(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function Label({ htmlFor, children, optional }: { htmlFor: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-[13px] font-semibold text-ink mb-1.5">
      {children}
      {optional
        ? <span className="ml-1.5 font-normal text-slate-400">(optional)</span>
        : <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

export default function Page() {
  const params = useParams();
  const [d, setD] = useState<any>(null);
  const [sup, setSup] = useState<any[]>([]);
  const [ready, setReady] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [f, setF] = useState<any>({
    rdpId: '', username: 'Administrator', password: '',
    port: 3389, location: '', os: '', expiryDate: '',
    supplierId: '', supplierName: '', supplierOrderRef: '', supplierCostUSD: '', internalNotes: '',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${params.id}`).then(r => r.json()).then(setD);
    fetch('/api/admin/suppliers').then(r => r.json()).then(x => setSup(x.suppliers || []));
  }, [params]);

  /* Prefill once the order loads: server details come from the ordered
     package (or the existing fulfilment when re-delivering). */
  useEffect(() => {
    if (!d?.order || ready) return;
    const o = d.order; const ex = o.fulfilment; const pkg = o.package;
    const expiry = ex?.expiryDate
      ? toDateInput(ex.expiryDate)
      : toDateInput(new Date(new Date(o.createdAt).getTime() + (pkg?.durationDays || 30) * 864e5).toISOString());
    setF((prev: any) => ({
      ...prev,
      rdpId: ex?.host || '',
      username: ex?.username || 'Administrator',
      port: ex?.port || 3389,
      location: ex?.location || pkg?.location || '',
      os: ex?.os || pkg?.os || '',
      expiryDate: expiry,
      supplierId: ex?.supplierId || '',
      supplierName: ex?.supplierName || '',
      supplierOrderRef: ex?.supplierOrderRef || '',
      supplierCostUSD: ex?.supplierCostUSD ?? '',
      internalNotes: ex?.internalNotes || '',
    }));
    setReady(true);
  }, [d, ready]);

  async function deliver(e: any) {
    e.preventDefault();
    setSaving(true); setMsg(''); setErr(false);
    const r = await fetch(`/api/admin/orders/${params.id}/deliver`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        host: f.rdpId, username: f.username, password: f.password,
        port: Number(f.port) || 3389, location: f.location, os: f.os, expiryDate: f.expiryDate,
        supplierId: f.supplierId || null, supplierName: f.supplierName, supplierOrderRef: f.supplierOrderRef,
        supplierCostUSD: f.supplierCostUSD === '' ? 0 : Number(f.supplierCostUSD),
        internalNotes: f.internalNotes,
      }),
    });
    setSaving(false);
    if (r.ok) { setMsg('Delivered — the customer can now see this RDP as Active in their dashboard. Delivery email logged/sent.'); }
    else { const j = await r.json().catch(() => null); setErr(true); setMsg(j?.error || 'Failed — check the required fields'); }
  }

  async function act(action: string) {
    const amount = action === 'refund' ? prompt('Refund amount USD') : undefined;
    const reason = action === 'refund' ? prompt('Refund reason') || '' : '';
    await fetch(`/api/admin/orders/${params.id}/status`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, amount, reason }) });
    location.reload();
  }

  if (!d?.order) return <p className="text-slate-500">Loading…</p>;
  const o = d.order;

  return (
    <div>
      <PageHeader title={`Order ${o.id}`} />
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="text-slate-600 text-[15px] mr-1">{o.package?.name} · ${o.amountUSD}</span>
        <StatusBadge s={o.paymentStatus} /><StatusBadge s={o.fulfilmentStatus} />
      </div>
      <div className="flex gap-3 mt-6 flex-wrap">
        <button onClick={() => act('delayed')} className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white font-medium text-[15px] px-5 py-2.5 rounded">Mark Delayed</button>
        <button onClick={() => act('failed')} className="inline-flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-medium text-[15px] px-5 py-2.5 rounded">Mark Failed</button>
        <button onClick={() => act('refund')} className="btn-secondary">Record Refund</button>
      </div>

      <h2 className="text-[21px] font-light text-ink mt-10 mb-4">Deliver RDP to Customer</h2>
      <form onSubmit={deliver} autoComplete="off" className="card p-6">
        {/* ── Primary: all the admin really needs ─────────────────────── */}
        <div>
          <Label htmlFor="rdp-id">RDP ID (IP Address / Hostname)</Label>
          <input
            id="rdp-id" name="rdp-id" autoComplete="off" required
            className="input !py-3 !text-base font-mono"
            placeholder="e.g. 185.120.40.25"
            value={f.rdpId} onChange={e => setF({ ...f, rdpId: e.target.value })}
          />
          <p className="text-xs text-slate-400 mt-1.5">Copy this from your supplier — once you deliver, the customer sees this RDP as <span className="font-semibold text-emerald-600">Active</span> in their dashboard.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-5">
          <div>
            <Label htmlFor="rdp-username">Username</Label>
            <input
              id="rdp-username" name="rdp-username" autoComplete="off" required
              className="input" placeholder="e.g. Administrator"
              value={f.username} onChange={e => setF({ ...f, username: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="rdp-password">Password</Label>
            <div className="relative">
              <input
                id="rdp-password" name="rdp-password" autoComplete="new-password" required
                type={showPw ? 'text' : 'password'}
                className="input !pr-16" placeholder="RDP login password"
                value={f.password} onChange={e => setF({ ...f, password: e.target.value })}
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2 text-xs bg-white border border-line text-ink px-2.5 py-1 rounded hover:bg-slate-50 font-medium">
                {showPw ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Auto-filled from the package ────────────────────────────── */}
        <div className="mt-8 pt-6 border-t border-[#eef2f7]">
          <h3 className="text-[15px] font-semibold text-ink">
            Server details{' '}
            <span className="font-normal text-slate-400 text-[13px]">— auto-filled from the ordered package; only change them if the supplier gave you different details</span>
          </h3>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div>
              <Label htmlFor="rdp-port" optional>Port</Label>
              <input id="rdp-port" name="rdp-port" autoComplete="off" type="number" min={1} max={65535} className="input" value={f.port} onChange={e => setF({ ...f, port: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="rdp-expiry" optional>Expiry Date</Label>
              <input id="rdp-expiry" name="rdp-expiry" type="date" className="input" value={f.expiryDate} onChange={e => setF({ ...f, expiryDate: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="rdp-location" optional>Location</Label>
              <input id="rdp-location" name="rdp-location" autoComplete="off" className="input" placeholder="e.g. United States" value={f.location} onChange={e => setF({ ...f, location: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="rdp-os" optional>Operating System</Label>
              <input id="rdp-os" name="rdp-os" autoComplete="off" className="input" placeholder="e.g. Windows Server 2022" value={f.os} onChange={e => setF({ ...f, os: e.target.value })} />
            </div>
          </div>
        </div>

        {/* ── Optional supplier details ───────────────────────────────── */}
        <details className="mt-8 border-t border-[#eef2f7]">
          <summary className="cursor-pointer select-none py-4 text-[15px] font-semibold text-ink">
            Supplier details <span className="font-normal text-slate-400 text-[13px]">(optional — for your own records &amp; profit reports)</span>
          </summary>
          <div className="grid md:grid-cols-2 gap-4 pb-2">
            <div>
              <Label htmlFor="supplier-select" optional>Supplier</Label>
              <select
                id="supplier-select" name="supplier-select" className="input !w-full" value={f.supplierId}
                onChange={e => { const s = sup.find((x: any) => x.id === e.target.value); setF({ ...f, supplierId: e.target.value, supplierName: s ? s.name : f.supplierName }); }}
              >
                <option value="">Select supplier…</option>
                {sup.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="supplier-name" optional>Supplier name</Label>
              <input id="supplier-name" name="supplier-name" autoComplete="off" className="input" placeholder="e.g. Hyonix" value={f.supplierName} onChange={e => setF({ ...f, supplierName: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="supplier-order-ref" optional>Supplier order reference</Label>
              <input id="supplier-order-ref" name="supplier-order-ref" autoComplete="off" className="input" placeholder="e.g. INV-12345" value={f.supplierOrderRef} onChange={e => setF({ ...f, supplierOrderRef: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="supplier-cost" optional>Supplier cost (USD)</Label>
              <input id="supplier-cost" name="supplier-cost" autoComplete="off" type="number" step="0.01" min="0" className="input" placeholder="e.g. 7.20" value={f.supplierCostUSD} onChange={e => setF({ ...f, supplierCostUSD: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="internal-notes" optional>Internal notes</Label>
              <textarea id="internal-notes" name="internal-notes" autoComplete="off" className="input" rows={3} placeholder="Notes only visible to admins" value={f.internalNotes} onChange={e => setF({ ...f, internalNotes: e.target.value })} />
            </div>
          </div>
        </details>

        <button className="btn-primary w-full mt-6 !py-3.5" disabled={saving}>{saving ? 'Delivering…' : 'Deliver RDP to Customer'}</button>
        {msg && <p className={`text-sm mt-4 ${err ? 'text-red-600' : 'text-emerald-600'}`}>{msg}</p>}
      </form>
    </div>
  );
}
