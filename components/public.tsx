import Link from 'next/link';

/* Shared building blocks for the public marketing pages. */

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex items-center justify-center w-9 h-9 rounded-[10px] bg-gradient-to-br from-brand to-[#0b4f96] shadow-[0_6px_16px_-6px_rgba(15,122,229,0.7)] shrink-0" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </svg>
      </span>
      <span className={`text-[19px] font-extrabold tracking-wide leading-none ${dark ? 'text-ink' : 'text-white'}`}>
        RDP<span className="text-brand-light">RESELLER</span>
      </span>
    </span>
  );
}

export function SectionHeading({ eyebrow, title, sub, center = false, light = false }: {
  eyebrow: string; title: React.ReactNode; sub?: string; center?: boolean; light?: boolean;
}) {
  return (
    <div className={center ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      <span className={`eyebrow ${center ? 'eyebrow-center' : ''} ${light ? 'eyebrow-light' : ''}`}>{eyebrow}</span>
      <h2 className={`text-[30px] sm:text-4xl font-bold leading-[1.15] mt-3.5 ${light ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {sub && <p className={`mt-3.5 leading-7 ${light ? 'text-[#b9c9da]' : 'text-slate-500'}`}>{sub}</p>}
    </div>
  );
}

/* Navy hero band used at the top of inner public pages. */
export function PageHero({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy">
      <div className="absolute inset-0 bg-gradient-to-b from-navy-dark via-navy to-[#0e3a5f]" aria-hidden="true" />
      <div className="absolute inset-0 hero-pattern" aria-hidden="true" />
      <div className="absolute -top-28 left-1/3 w-[520px] h-[300px] rounded-full bg-brand/25 blur-[110px]" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <span className="eyebrow eyebrow-light">{eyebrow}</span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-[-0.025em] leading-[1.1] mt-4">{title}</h1>
        {sub && <p className="text-[#b9c9da] mt-4 max-w-2xl leading-7 text-[16.5px]">{sub}</p>}
      </div>
    </section>
  );
}

export function FaqList({ faqs }: { faqs: [string, string][] }) {
  return (
    <div className="space-y-3.5">
      {faqs.map(([q, a]) => (
        <details key={q} className="faq-item card overflow-hidden">
          <summary className="flex items-center justify-between gap-4 px-6 py-5">
            <span className="text-ink font-semibold text-[15.5px] leading-snug">{q}</span>
            <span className="faq-chevron flex items-center justify-center w-8 h-8 rounded-full bg-[#e8f2fd] text-brand shrink-0" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m6 9 6 6 6-6" /></svg>
            </span>
          </summary>
          <p className="px-6 pb-6 -mt-1 text-slate-500 text-[15px] leading-7">{a}</p>
        </details>
      ))}
    </div>
  );
}

const AUTH_BULLETS = [
  'Credentials stored encrypted — shown only in your account',
  'Manual fulfilment, estimated 30 minutes to 1 hour after verified payment',
  'Track every order from Processing to Active in your dashboard',
];

/* Split layout for auth pages: navy brand panel + form card. */
export function AuthShell({ title, sub, children, footer }: {
  title: string; sub: string; children: React.ReactNode; footer?: React.ReactNode;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="card overflow-hidden grid lg:grid-cols-[1.05fr_1fr] rounded-2xl">
        <div className="relative overflow-hidden bg-navy hidden lg:block">
          <div className="absolute inset-0 bg-gradient-to-br from-navy-dark via-navy to-[#0e3a5f]" aria-hidden="true" />
          <div className="absolute inset-0 hero-pattern" aria-hidden="true" />
          <div className="absolute -bottom-24 -left-16 w-[340px] h-[340px] rounded-full bg-brand/25 blur-[100px]" aria-hidden="true" />
          <div className="relative p-10 xl:p-12 flex flex-col h-full">
            <Logo />
            <h2 className="text-[32px] leading-[1.18] font-extrabold text-white tracking-[-0.02em] mt-12">
              Your Windows RDP,<br />ready within <span className="text-brand-light">1 hour</span>.
            </h2>
            <p className="text-[#b9c9da] leading-7 mt-4 max-w-sm">
              Order a package, pay through a verified checkout, and receive your connection details securely in your account.
            </p>
            <ul className="mt-9 space-y-4">
              {AUTH_BULLETS.map(b => (
                <li key={b} className="flex gap-3 text-[14.5px] text-[#d7e4f2] leading-6">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-400/15 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M20 6 9 17l-5-5" /></svg>
                  </span>
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-12 text-[13px] text-subtle flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" /> All systems operational
            </p>
          </div>
        </div>
        <div className="p-7 sm:p-10 xl:p-12 bg-white">
          <div className="lg:hidden mb-7"><Logo dark /></div>
          <h1 className="text-[28px] font-bold text-ink tracking-[-0.02em]">{title}</h1>
          <p className="text-slate-500 text-[15px] mt-2 leading-6">{sub}</p>
          {children}
          {footer && <div className="mt-7 pt-6 border-t border-[#eef2f7] text-sm text-slate-500">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

/* Document layout for Terms / Privacy / Refund Policy. */
export function LegalLayout({ eyebrow, title, sub, toc, children }: {
  eyebrow: string; title: string; sub: string;
  toc: { id: string; label: string }[]; children: React.ReactNode;
}) {
  return (
    <div>
      <PageHero eyebrow={eyebrow} title={title} sub={sub} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid lg:grid-cols-[240px_minmax(0,1fr)] gap-10 items-start">
          <aside className="lg:sticky lg:top-24">
            <p className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-slate-400">On this page</p>
            <nav className="mt-3.5 flex lg:flex-col flex-wrap gap-x-5 gap-y-2">
              {toc.map(t => (
                <a key={t.id} href={`#${t.id}`} className="text-[14.5px] text-slate-500 hover:text-brand transition-colors py-0.5">{t.label}</a>
              ))}
            </nav>
            <p className="text-[13px] text-slate-400 mt-6">Last updated: December 2026</p>
          </aside>
          <article className="card p-7 sm:p-10 legal-prose max-w-3xl">{children}</article>
        </div>
      </div>
    </div>
  );
}

export function CtaBand({ title = 'Ready to get your RDP?', sub = 'Create your account, pick a package, and your RDP will be on its way.' }: {
  title?: string; sub?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy">
      <div className="absolute inset-0 bg-gradient-to-r from-navy-dark via-navy to-[#0e3a5f]" aria-hidden="true" />
      <div className="absolute inset-0 hero-pattern" aria-hidden="true" />
      <div className="absolute -top-24 right-1/4 w-[380px] h-[280px] rounded-full bg-brand/20 blur-[100px]" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-[-0.02em]">{title}</h2>
        <p className="text-[#b9c9da] mt-3.5 max-w-xl mx-auto leading-7">{sub}</p>
        <div className="mt-8 flex gap-4 justify-center flex-wrap">
          <Link href="/packages" className="btn-primary btn-pill btn-lg">Browse RDP Packages</Link>
          <Link href="/register" className="inline-flex items-center justify-center min-h-[46px] border border-white/40 text-white px-8 py-3 rounded-full font-medium transition hover:bg-white/10 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/40">Create Account</Link>
        </div>
      </div>
    </section>
  );
}
