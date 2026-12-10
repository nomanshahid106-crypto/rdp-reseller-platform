"use client";
import Link from 'next/link';
import { useState } from 'react';
import { AuthShell } from '@/components/public';

export default function Page() {
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [e, setE] = useState('');
  const [show, setShow] = useState(false);

  async function s(ev: any) {
    ev.preventDefault();
    const r = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f),
    });
    const d = await r.json();
    if (!r.ok) return setE(d.error || 'Failed');
    location.href = '/dashboard';
  }

  return (
    <AuthShell
      title="Create your account"
      sub="Order RDP packages and receive your credentials securely in your dashboard."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-brand hover:underline">Log in</Link></>}
    >
      <form onSubmit={s} className="mt-8 space-y-5">
        <div>
          <label htmlFor="register-name" className="field-label">Full name</label>
          <input id="register-name" required placeholder="Your full name" className="input"
            autoComplete="name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
        </div>
        <div>
          <label htmlFor="register-email" className="field-label">Email address</label>
          <input id="register-email" required type="email" placeholder="you@example.com" className="input"
            autoComplete="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="register-password" className="field-label">Password</label>
          <div className="relative">
            <input id="register-password" required type={show ? 'text' : 'password'} placeholder="Choose a password" className="input pr-16"
              autoComplete="new-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
            <button type="button" onClick={() => setShow(v => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-slate-500 hover:text-brand px-2 py-1 rounded transition-colors">
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          <p className="text-[12.5px] text-slate-400 mt-1.5">Minimum 8 characters.</p>
        </div>
        {e && <p role="alert" className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{e}</p>}
        <button type="submit" className="btn-primary btn-pill btn-lg w-full">Create Account</button>
        <p className="text-[12.5px] text-slate-400 text-center leading-5">
          By creating an account you agree to our <Link href="/terms" className="text-brand hover:underline">Terms</Link> and{' '}
          <Link href="/privacy" className="text-brand hover:underline">Privacy Policy</Link>.
        </p>
      </form>
    </AuthShell>
  );
}
