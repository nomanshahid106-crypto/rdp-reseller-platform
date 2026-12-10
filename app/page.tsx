import Link from 'next/link';
import { getDB } from '@/lib/db';
import PackageCard from '@/components/PackageCard';

export const dynamic = 'force-dynamic';

const iconProps = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8,
  strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className: 'w-[22px] h-[22px]',
};
const FEATURES: { title: string; text: string; icon: React.ReactNode }[] = [
  {
    title: 'Secure credential storage',
    text: 'RDP passwords are encrypted at rest and only shown to the account owner.',
    icon: (<svg {...iconProps}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>),
  },
  {
    title: 'Verified payments only',
    text: 'Orders move to processing only after server-side payment verification.',
    icon: (<svg {...iconProps}><path d="M12 3l7 2.8v5.4c0 4.6-3 7.8-7 9.3-4-1.5-7-4.7-7-9.3V5.8z" /><path d="M9 11.8l2.2 2.2L15.4 9.8" /></svg>),
  },
  {
    title: 'Manual quality check',
    text: 'Every RDP is purchased and checked by our team before delivery.',
    icon: (<svg {...iconProps}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 13.5l2.2 2.2L15.5 11" /></svg>),
  },
];
const STEPS = [
  'Register & choose a package',
  'Pay at secure checkout',
  'We purchase & prepare your RDP (10–15 min estimate)',
  'View credentials in your dashboard',
];

export default async function Home() {
  // Newest first (stable sort keeps seed order among equal timestamps) so a
  // package created in admin surfaces here instead of always showing pkg1–3.
  const pkgs = [...(await getDB()).packages].filter(p => p.isActive)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-dark via-navy to-[#0e3a5f]" aria-hidden="true" />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-brand/25 blur-[120px]" aria-hidden="true" />
        <div className="absolute -bottom-40 -right-24 w-[420px] h-[420px] rounded-full bg-brand-light/15 blur-[100px]" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24 lg:py-28 text-center">
          <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-[0.08em] uppercase text-brand-light bg-white/5 border border-white/15 rounded-full px-3.5 py-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Windows RDP · Delivered in minutes
          </span>
          <h1 className="text-[40px] leading-[1.08] sm:text-5xl lg:text-[64px] font-extrabold text-white mt-6 tracking-[-0.025em]">
            Remote Desktop, <span className="text-brand-light">Delivered Securely</span>
          </h1>
          <p className="text-[#b9c9da] mt-6 max-w-2xl mx-auto leading-7 text-[16.5px]">
            Choose an RDP package, pay through a verified checkout, and receive your connection details securely in your account — never by plain email.
          </p>
          <div className="mt-9 flex gap-4 justify-center flex-wrap">
            <Link href="/packages" className="btn-primary !px-8 !py-3 !text-[15.5px]">View Packages</Link>
            <Link href="/register" className="inline-flex items-center justify-center min-h-[46px] border border-white/40 text-white px-8 py-3 rounded-md font-medium transition hover:bg-white/10 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/40">Create Account</Link>
          </div>
          <p className="text-xs text-subtle mt-6">Estimated delivery after verified payment: 10–15 minutes (manual fulfilment)</p>
        </div>
      </section>

      {/* Value props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map(f => (
            <div key={f.title} className="card p-7 transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(18,40,63,0.28)]">
              <span className="icon-chip">{f.icon}</span>
              <h3 className="text-ink font-bold text-[17px] mt-5">{f.title}</h3>
              <p className="text-slate-500 text-sm mt-2 leading-6">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages */}
      <section className="bg-white border-y border-[#e3e9f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="flex items-end justify-between gap-4 flex-wrap mb-8">
            <div>
              <h2 className="section-title">Popular Packages</h2>
              <p className="text-slate-500 mt-2">Straightforward pricing in USD — no hidden fees.</p>
            </div>
            <Link href="/packages" className="btn-secondary">View all packages</Link>
          </div>
          {pkgs.length === 0 ? (
            <div className="card p-10 sm:p-12 text-center">
              <p className="text-ink font-semibold text-lg">No packages available yet</p>
              <p className="text-slate-500 mt-2 leading-6">Please check back soon — new RDP packages are on the way.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">{pkgs.map(p => <PackageCard key={p.id} p={p} />)}</div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <h2 className="section-title">How It Works</h2>
        <p className="text-slate-500 mt-2 max-w-2xl leading-6">From payment to a working RDP in four steps — you can track every stage from your dashboard.</p>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-9">
          {STEPS.map((s, i) => (
            <li key={s} className="card p-6 relative">
              <span className="flex items-center justify-center w-10 h-10 rounded-full bg-navy text-white font-bold text-[15px]">{i + 1}</span>
              <p className="text-slate-600 leading-6 mt-4 text-[15px]">{s}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-navy">
        <div className="absolute inset-0 bg-gradient-to-r from-navy-dark via-navy to-[#0e3a5f]" aria-hidden="true" />
        <div className="absolute -top-24 right-1/4 w-[380px] h-[280px] rounded-full bg-brand/20 blur-[100px]" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-[-0.02em]">Ready to get started?</h2>
          <p className="text-[#b9c9da] mt-3 max-w-xl mx-auto leading-7">Create your account, pick a package, and your RDP will be on its way.</p>
          <Link href="/packages" className="btn-primary inline-flex mt-8 !px-8 !py-3 !text-[15.5px]">Browse RDP Packages</Link>
        </div>
      </section>
    </div>
  );
}
