"use client";
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthShell } from '@/components/public';

function Inner() {
  const sp = useSearchParams();
  const token = sp.get('token') || '';
  const [pw, setPw] = useState('');
  const [m, setM] = useState('');
  const [ok, setOk] = useState(false);
  const [show, setShow] = useState(false);

  async function s(e: any) {
    e.preventDefault();
    const r = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password: pw }),
    });
    setOk(r.ok);
    setM(r.ok ? 'Your password has been reset. You can now log in with your new password.' : 'Invalid or expired token');
  }

  return (
    <form onSubmit={s} className="mt-8 space-y-5">
      <div>
        <label htmlFor="reset-password" className="field-label">New password</label>
        <div className="relative">
          <input id="reset-password" required type={show ? 'text' : 'password'} placeholder="Choose a new password" className="input pr-16"
            autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} />
          <button type="button" onClick={() => setShow(v => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[12.5px] font-semibold text-slate-500 hover:text-brand px-2 py-1 rounded transition-colors">
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
        <p className="text-[12.5px] text-slate-400 mt-1.5">Minimum 8 characters.</p>
      </div>
      {m && (
        <p role="status" className={`text-sm font-medium rounded-lg px-4 py-3 border ${ok ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-red-700 bg-red-50 border-red-200'}`}>
          {m}
        </p>
      )}
      {ok
        ? <Link href="/login" className="btn-primary btn-pill btn-lg w-full">Go to Log in</Link>
        : <button type="submit" className="btn-primary btn-pill btn-lg w-full">Reset Password</button>}
    </form>
  );
}

export default function Page() {
  return (
    <AuthShell
      title="Reset your password"
      sub="Choose a new password for your account."
      footer={<>Back to <Link href="/login" className="font-semibold text-brand hover:underline">log in</Link></>}
    >
      <Suspense>
        <Inner />
      </Suspense>
    </AuthShell>
  );
}
