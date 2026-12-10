"use client";
import Link from 'next/link';
import { useState } from 'react';
import { AuthShell } from '@/components/public';

export default function Page() {
  const [f, setF] = useState({ email: '', password: '' });
  const [e, setE] = useState('');
  const [show, setShow] = useState(false);

  async function s(ev: any) {
    ev.preventDefault();
    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f),
    });
    const d = await r.json();
    if (!r.ok) return setE(d.error || 'Login failed');
    location.href = d.user.role === 'admin' ? '/admin' : '/dashboard';
  }

  return (
    <AuthShell
      title="Welcome back"
      sub="Log in to manage your servers, orders and support requests."
      footer={<>New here? <Link href="/register" className="font-semibold text-brand hover:underline">Create an account</Link></>}
    >
      <form onSubmit={s} className="mt-8 space-y-5">
        <div>
          <label htmlFor="login-email" className="field-label">Email address</label>
          <input id="login-email" required type="email" placeholder="you@example.com" className="input"
            autoComplete="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="field-label">Password</label>
            <Link href="/forgot-password" className="text-[13px] font-semibold text-brand hover:underline">Forgot password?</Link>
          </div>
          <div className="relative mt-1.5">
            <input id="login-password" required type={show ? 'text' : 'password'} placeholder="Your password" className="input pr-16"
              autoComplete="current-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
            <button type="button" onClick={() => setShow(v => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-slate-500 hover:text-brand px-2 py-1 rounded transition-colors">
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        {e && <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{e}</p>}
        <button type="submit" className="btn-primary btn-pill btn-lg w-full">Log in</button>
      </form>
    </AuthShell>
  );
}
