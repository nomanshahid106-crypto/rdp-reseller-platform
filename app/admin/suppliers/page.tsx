"use client";
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell';

const FIELDS: { key: string; label: string; placeholder: string }[] = [
  { key: 'name', label: 'Supplier Name', placeholder: 'e.g. Hyonix' },
  { key: 'website', label: 'Website', placeholder: 'e.g. https://supplier.example.com' },
  { key: 'contact', label: 'Contact', placeholder: 'e.g. support@supplier.example.com' },
  { key: 'notes', label: 'Notes', placeholder: 'e.g. Delivers within 10–15 minutes' },
];

export default function Page() {
  const [list, setList] = useState<any[]>([]);
  const [f, setF] = useState({ name: '', website: '', contact: '', notes: '' });

  function load() { fetch('/api/admin/suppliers').then(r => r.json()).then(d => setList(d.suppliers || [])); }
  useEffect(load, []);

  async function add(e: any) {
    e.preventDefault();
    await fetch('/api/admin/suppliers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    load();
  }

  return (
    <div>
      <PageHeader title="Suppliers" />
      <div className="space-y-4">
        {list.length === 0
          ? <div className="card px-6 py-10 text-center italic text-[#8496ab] text-sm">No data found</div>
          : list.map(s => (
            <div key={s.id} className="card p-5 sm:p-6">
              <p className="font-semibold text-ink text-[17px]">{s.name}</p>
              <p className="text-sm text-slate-500 mt-1.5">{s.website} · {s.contact} · Total cost: <span className="text-ink font-medium">${s.totalCost}</span> · Purchases: {s.purchases?.length || 0}</p>
              {s.notes && <p className="text-sm text-slate-600 mt-2 leading-6">{s.notes}</p>}
            </div>
          ))}
      </div>

      <h2 className="text-[21px] font-light text-ink mt-10 mb-4">Add Supplier</h2>
      <form onSubmit={add} className="card p-6 grid md:grid-cols-2 gap-4">
        {FIELDS.map(field => (
          <div key={field.key}>
            <label htmlFor={`sup-${field.key}`} className="block text-[13px] font-semibold text-ink mb-1.5">{field.label}</label>
            <input
              id={`sup-${field.key}`}
              placeholder={field.placeholder}
              className="input"
              onChange={e => setF({ ...f, [field.key]: e.target.value })}
            />
          </div>
        ))}
        <button className="btn-primary md:col-span-2 w-full">Add Supplier</button>
      </form>
    </div>
  );
}
