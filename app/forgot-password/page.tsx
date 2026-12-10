"use client";
import Link from 'next/link';
import { useState } from 'react';
import { AuthShell } from '@/components/public';

export default function Page() {
  const [email, setEmail] = useState('');
  const [m, setM] = useState('');

  async function s(e: any) {
    e.preventDefault();
    await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    setM('If that email exists, a reset link has been logged/sent. Check server email logs in dev.');
  }

  return (
    <AuthShell
      title="Forgot your password?"
      sub="Enter the email address on your account and we will send you a reset link."
      footer={<>Remembered it? <Link href="/login" className="font-semibold text-brand hover:underline">Back to log in</Link></>}
    >
      <form onSubmit={s} className="mt-8 space-y-5">
        <div>
          <label htmlFor="forgot-email" className="field-label">Email address</label>
          <input id="forgot-email" required type="email" placeholder="you@example.com" className="input"
            autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        {m && <p role="status" className="text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">{m}</p>}
        <button type="submit" className="btn-primary btn-pill btn-lg w-full">Send Reset Link</button>
      </form>
    </AuthShell>
  );
}
