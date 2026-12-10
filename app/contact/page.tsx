"use client";
import Link from 'next/link';
import { useState } from 'react';
import { PageHero } from '@/components/public';

export default function Page() {
  const [f, setF] = useState({ name: '', email: '', subject: 'General', message: '' });
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);

  async function submit(e: any) {
    e.preventDefault();
    const r = await fetch('/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(f),
    });
    setOk(r.ok);
    setMsg(r.ok ? 'Message saved. We will reply by email.' : 'Failed — please check the fields and try again.');
    if (r.ok) setF({ name: '', email: '', subject: 'General', message: '' });
  }

  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  return (
    <div>
      <PageHero
        eyebrow="Contact us"
        title="Talk to our team"
        sub="Questions about a package, an order, or connecting to your RDP? Send us a message — or, if you are already a customer, open a support request from your dashboard."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid lg:grid-cols-[1fr_1.35fr] gap-8 lg:gap-12 items-start">
          <div className="space-y-5">
            <div className="card p-7">
              <span className="icon-chip" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]"><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="2.6" /></svg>
              </span>
              <h2 className="text-ink font-bold text-lg mt-5">Already a customer?</h2>
              <p className="text-slate-500 text-sm leading-6 mt-2">
                The fastest route is a support request from inside your dashboard — it is tied to your
                account and orders, so we can help without asking for details twice.
              </p>
              <Link href="/login" className="btn-secondary btn-pill mt-5">Log in to Your Account</Link>
            </div>
            <div className="card p-7">
              <span className="icon-chip" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[22px] h-[22px]"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.3A2.6 2.6 0 1 1 12 13v.5" /><path d="M12 17h.01" strokeWidth="2.6" /></svg>
              </span>
              <h2 className="text-ink font-bold text-lg mt-5">Before you write</h2>
              <p className="text-slate-500 text-sm leading-6 mt-2">
                Delivery times, where credentials appear, how to connect and refunds are covered in
                our <Link href="/faq" className="font-semibold text-brand hover:underline">FAQs</Link>.
                For anything else, the form here reaches the same team.
              </p>
            </div>
          </div>

          <form onSubmit={submit} className="card p-7 sm:p-9">
            <h2 className="text-ink font-bold text-xl">Send a message</h2>
            <p className="text-slate-500 text-sm mt-1.5">We reply to the email address you provide.</p>
            <div className="grid sm:grid-cols-2 gap-5 mt-7">
              <div>
                <label htmlFor="contact-name" className="field-label">Your name</label>
                <input id="contact-name" required placeholder="Full name" value={f.name} onChange={set('name')} className="input" autoComplete="name" />
              </div>
              <div>
                <label htmlFor="contact-email" className="field-label">Email address</label>
                <input id="contact-email" required type="email" placeholder="you@example.com" value={f.email} onChange={set('email')} className="input" autoComplete="email" />
              </div>
            </div>
            <div className="mt-5">
              <label htmlFor="contact-subject" className="field-label">Subject</label>
              <input id="contact-subject" required placeholder="What is this about?" value={f.subject} onChange={set('subject')} className="input" />
            </div>
            <div className="mt-5">
              <label htmlFor="contact-message" className="field-label">Message</label>
              <textarea id="contact-message" required placeholder="How can we help?" value={f.message} onChange={set('message')} className="input" rows={6} />
            </div>
            <button type="submit" className="btn-primary btn-pill btn-lg w-full mt-7">Send Message</button>
            {msg && (
              <p role="status" className={`mt-5 text-sm font-medium rounded-lg px-4 py-3 border ${ok ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-red-700 bg-red-50 border-red-200'}`}>
                {msg}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
