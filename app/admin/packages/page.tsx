"use client";
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell';

const FIELDS: { key: string; label: string; placeholder: string; type?: string; step?: string }[] = [
  { key: 'name', label: 'Package Name', placeholder: 'e.g. US RDP — Starter' },
  { key: 'location', label: 'Location', placeholder: 'e.g. United States' },
  { key: 'os', label: 'Operating System (OS)', placeholder: 'e.g. Windows Server 2022' },
  { key: 'ram', label: 'RAM', placeholder: 'e.g. 2 GB' },
  { key: 'cpu', label: 'CPU', placeholder: 'e.g. 2 vCPU' },
  { key: 'storage', label: 'Storage', placeholder: 'e.g. 40 GB SSD' },
  { key: 'durationDays', label: 'Duration (days)', placeholder: 'e.g. 30', type: 'number' },
  { key: 'priceUSD', label: 'Price (USD)', placeholder: 'e.g. 9.99', type: 'number', step: '0.01' },
];

export default function Page() {
  const [list, setList] = useState<any[]>([]);
  const [f, setF] = useState<any>({ name: '', location: '', os: 'Windows Server 2022', ram: '2 GB', cpu: '2 vCPU', storage: '40 GB SSD', durationDays: 30, priceUSD: 11.99 });

  function load() { fetch('/api/packages').then(r => r.json()).then(d => setList(d.packages || [])); }
  useEffect(load, []);

  async function add(e: any) {
    e.preventDefault();
    await fetch('/api/admin/packages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...f, durationDays: Number(f.durationDays), priceUSD: Number(f.priceUSD) }),
    });
    load();
  }
  async function del(id: string) { await fetch(`/api/admin/packages/${id}`, { method: 'DELETE' }); load(); }

  return (
    <div>
      <PageHeader title="Packages" />
      <div className="card overflow-hidden">
        <table className="data-table">
          <thead><tr><th>Package ↕</th><th>Price ↕</th><th>Type</th><th></th></tr></thead>
          <tbody>
            {list.length === 0
              ? <tr><td colSpan={4} className="empty-cell">No data found</td></tr>
              : list.map(p => (
                <tr key={p.id}>
                  <td data-label="Package" className="font-medium text-ink">{p.name}</td>
                  <td data-label="Price">${p.priceUSD}</td>
                  <td data-label="Type">{p.isDemo ? <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-1 rounded">DEMO</span> : '—'}</td>
                  <td data-label="Action"><button onClick={() => del(p.id)} className="text-red-600 font-medium hover:underline">Deactivate</button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-[21px] font-light text-ink mt-10 mb-4">Add Package</h2>
      <form onSubmit={add} className="card p-6 grid md:grid-cols-2 gap-4">
        {FIELDS.map(field => (
          <div key={field.key}>
            <label htmlFor={`pkg-${field.key}`} className="block text-[13px] font-semibold text-ink mb-1.5">{field.label}</label>
            <input
              id={`pkg-${field.key}`}
              type={field.type || 'text'}
              step={field.step}
              placeholder={field.placeholder}
              value={f[field.key]}
              className="input"
              onChange={e => setF({ ...f, [field.key]: e.target.value })}
            />
          </div>
        ))}
        <button className="btn-primary md:col-span-2 w-full">Add Package</button>
      </form>
      <p className="text-slate-500 text-sm mt-4">Edit: deactivate and re-add, or use PATCH /api/admin/packages/[id] — the API supports full field updates.</p>
    </div>
  );
}
