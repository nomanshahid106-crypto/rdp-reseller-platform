import Link from 'next/link';
import { getDB } from '@/lib/db';
import PackageCard from '@/components/PackageCard';
import Reveal from '@/components/Reveal';
import { SectionHeading, FaqList, CtaBand } from '@/components/public';

export const dynamic = 'force-dynamic';

const iconProps = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8,
  strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, className: 'w-[22px] h-[22px]',
};

const FEATURES: { title: string; text: string; icon: React.ReactNode }[] = [
  {
    title: 'Checked manual delivery',
    text: 'Every order is prepared by our team after verified payment — estimated delivery is 30 minutes to 1 hour, and you can watch the status change in your dashboard.',
    icon: (<svg {...iconProps}><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5z" /></svg>),
  },
  {
    title: 'Encrypted credential storage',
    text: 'RDP passwords are encrypted at rest and only ever shown to the account owner. They are never sent in plain email.',
    icon: (<svg {...iconProps}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>),
  },
  {
    title: 'Multiple locations',
    text: 'Choose the server location that suits your work — available locations are listed on every package before you order.',
    icon: (<svg {...iconProps}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" /></svg>),
  },
  {
    title: 'Windows Server RDP',
    text: 'Full Remote Desktop access on Windows Server. Connect from any Windows PC with the built-in Remote Desktop Connection app.',
    icon: (<svg {...iconProps}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>),
  },
  {
    title: 'Transparent pricing',
    text: 'Package prices are listed in USD with the full specification up front — RAM, CPU, storage, location and duration. No hidden fees.',
    icon: (<svg {...iconProps}><path d="M12 3v18M16.5 6.5c-.8-1-2.4-1.5-4.5-1.5-2.8 0-4.5 1.4-4.5 3.2 0 4.3 9.3 2.3 9.3 6.6 0 1.8-1.9 3.2-4.8 3.2-2.2 0-3.9-.7-4.8-1.9" /></svg>),
  },
  {
    title: 'Support tickets',
    text: 'Need help with an order or a connection? Open a support request from your dashboard and track the conversation in one place.',
    icon: (<svg {...iconProps}><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="2.6" /></svg>),
  },
];

const STEPS: [string, string][] = [
  ['Register & choose a package', 'Create your account and pick the RDP package that fits your workload and location.'],
  ['Pay at secure checkout', 'Complete checkout — your order moves to Processing only after the payment is verified on our server.'],
  ['We prepare your RDP', 'Our team purchases and checks your server. Estimated delivery: 30 minutes to 1 hour after verified payment.'],
  ['Connect from your dashboard', 'Your IP, username and password appear in your account the moment your RDP is Active.'],
];

const HOME_FAQS: [string, string][] = [
  ['How long does delivery take?', 'Estimated 30 minutes to 1 hour after verified payment. Fulfilment is manual, so delays can occasionally occur — if that happens your order is marked Delayed with an update in your dashboard.'],
  ['Where do I find my RDP details?', 'In your dashboard, as soon as the status becomes Active. For your security, passwords are never sent in plain email — you log in to view them.'],
  ['How do I connect?', 'On Windows, open Remote Desktop Connection (mstsc), enter the IP/hostname from your dashboard, then the username and password shown with your order.'],
  ['Can I get a refund?', 'If we cannot deliver your RDP, you are eligible for a refund. See our Refund Policy for the full details.'],
];

const TRUST = [
  'Windows Server RDP',
  'Manual fulfilment in 30 minutes to 1 hour',
  'Encrypted credentials',
  'Server-side verified payments',
];

/* Illustrative mock of the customer Servers dashboard (pure JSX/CSS). */
function DashboardMock() {
  const rows: [string, string, string, boolean][] = [
    ['Windows RDP — US', '🇺🇸 United States', '185.•••.•••.••', true],
    ['Windows RDP — EU', '🇩🇪 Germany', '— Pending', false],
  ];
  return (
    <div className="relative" aria-hidden="true">
      <div className="rounded-2xl bg-white shadow-[0_40px_80px_-32px_rgba(3,20,38,0.65)] overflow-hidden ring-1 ring-white/20">
        <div className="flex items-center gap-2 px-4 py-3 bg-[#eef3f9] border-b border-[#e3e9f0]">
          <span className="w-3 h-3 rounded-full bg-[#f26d6d]" />
          <span className="w-3 h-3 rounded-full bg-[#f5c518]" />
          <span className="w-3 h-3 rounded-full bg-[#34c77b]" />
          <span className="ml-3 flex-1 max-w-[240px] truncate text-[11.5px] text-slate-400 bg-white border border-[#e3e9f0] rounded-md px-2.5 py-1">your-account / servers</span>
        </div>
        <div className="flex">
          <div className="hidden sm:flex flex-col gap-1 w-[118px] shrink-0 bg-navy px-3 py-4">
            <span className="text-white text-[11px] font-extrabold tracking-wide px-1.5 pb-3">RDP<span className="text-brand-light">RESELLER</span></span>
            {['Servers', 'Orders', 'Billing', 'Support', 'Account'].map((m, i) => (
              <span key={m} className={`text-[11.5px] font-medium rounded-md px-2 py-1.5 ${i === 0 ? 'bg-brand text-white' : 'text-[#a9bfd6]'}`}>{m}</span>
            ))}
          </div>
          <div className="flex-1 min-w-0 bg-mist p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[17px] font-light text-ink">Servers</p>
              <span className="text-[11px] font-semibold bg-brand text-white rounded px-2.5 py-1.5">New Order</span>
            </div>
            <div className="mt-3.5 bg-white border border-[#e3e9f0] rounded-lg overflow-hidden">
              <div className="grid grid-cols-[1.3fr_1fr_auto] gap-2 px-3.5 py-2.5 bg-[#f2f6fb] text-[10.5px] font-bold text-ink">
                <span>Server</span><span className="hidden sm:block">IP Address</span><span>Status</span>
              </div>
              {rows.map(([name, loc, ip, active]) => (
                <div key={name} className="grid grid-cols-[1.3fr_1fr_auto] gap-2 items-center px-3.5 py-3 border-t border-[#eef2f7]">
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold text-ink truncate">{name}</span>
                    <span className="block text-[11px] text-slate-400 truncate">{loc}</span>
                  </span>
                  <span className="hidden sm:block font-mono text-[11.5px] text-slate-500">{ip}</span>
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold rounded-full px-2.5 py-1 ${active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    {active ? 'Active' : 'Processing'}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-3">Credentials appear here the moment your RDP is delivered.</p>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-3 sm:-left-6 flex items-center gap-2.5 bg-white rounded-xl shadow-[0_18px_36px_-14px_rgba(3,20,38,0.45)] border border-[#e3e9f0] px-3.5 py-2.5">
        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 text-emerald-600">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M20 6 9 17l-5-5" /></svg>
        </span>
        <span className="text-[12.5px] leading-tight"><span className="block font-bold text-ink">RDP delivered</span><span className="text-slate-400">IP &amp; login in your account</span></span>
      </div>
    </div>
  );
}

export default async function Home() {
  const db = await getDB();
  const active = db.packages.filter(p => p.isActive);
  // Newest first (stable sort keeps seed order among equal timestamps) so a
  // package created in admin surfaces here instead of always showing pkg1–3.
  const pkgs = [...active].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const locations = [...new Set(active.map(p => p.location).filter(Boolean))];

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-navy">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-dark via-navy to-[#0e3a5f]" aria-hidden="true" />
        <div className="absolute inset-0 hero-pattern" aria-hidden="true" />
        <div className="absolute -top-36 left-1/4 w-[640px] h-[420px] rounded-full bg-brand/25 blur-[130px]" aria-hidden="true" />
        <div className="absolute -bottom-44 -right-24 w-[460px] h-[460px] rounded-full bg-brand-light/15 blur-[110px]" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-[0.06em] uppercase text-brand-light bg-white/5 border border-white/15 rounded-full px-3.5 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
              Windows RDP · Delivered within 1 hour
            </span>
            <h1 className="text-[42px] leading-[1.06] sm:text-6xl font-extrabold text-white mt-6 tracking-[-0.028em]">
              Remote Desktop,<br />
              <span className="bg-gradient-to-r from-brand-light to-[#8ec5ff] bg-clip-text text-transparent">Delivered Securely</span>
            </h1>
            <p className="text-[#b9c9da] mt-6 max-w-xl leading-7 text-[16.5px]">
              Choose an RDP package, pay through a verified checkout, and receive your connection
              details securely in your account — prepared by our team, never sent by plain email.
            </p>
            <div className="mt-9 flex gap-3.5 flex-wrap">
              <Link href="/packages" className="btn-primary btn-pill btn-lg">
                View Packages
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </Link>
              <Link href="#how-it-works" className="inline-flex items-center justify-center min-h-[50px] border border-white/35 text-white px-8 rounded-full font-medium transition hover:bg-white/10 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/40">
                How It Works
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2.5">
              {TRUST.map(t => (
                <li key={t} className="flex items-center gap-2 text-[13.5px] font-medium text-[#c8d8ea]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-emerald-400" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <Reveal delay={120} className="lg:pl-4 pb-6 lg:pb-0">
            <DashboardMock />
          </Reveal>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
          <Reveal>
            <SectionHeading center eyebrow="Why choose us" title="Built for a smooth RDP order"
              sub="Everything between payment and a working Remote Desktop is handled for you — and visible in your account at every step." />
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-14">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 90}>
                <div className="card h-full p-7 transition duration-200 hover:-translate-y-1 hover:border-[#b9d4f2] hover:shadow-[0_20px_40px_-20px_rgba(15,122,229,0.35)]">
                  <span className="icon-chip">{f.icon}</span>
                  <h3 className="text-ink font-bold text-[17px] mt-5">{f.title}</h3>
                  <p className="text-slate-500 text-sm mt-2 leading-6">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Packages ---------- */}
      <section className="bg-mist border-y border-[#e3e9f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
          <Reveal>
            <div className="flex items-end justify-between gap-5 flex-wrap">
              <SectionHeading eyebrow="RDP packages" title="Packages & pricing"
                sub="Straightforward pricing in USD — full specification on every package, no hidden fees." />
              <Link href="/packages" className="btn-secondary btn-pill shrink-0">View all packages</Link>
            </div>
          </Reveal>
          {pkgs.length === 0 ? (
            <div className="card p-10 sm:p-14 mt-12 text-center">
              <p className="text-ink font-semibold text-lg">No packages available yet</p>
              <p className="text-slate-500 mt-2 leading-6">Please check back soon — new RDP packages are on the way.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6 mt-12 items-stretch">
              {pkgs.map((p, i) => (
                <Reveal key={p.id} delay={i * 90} className="h-full">
                  <PackageCard p={p} featured={i === 0 && pkgs.length > 1} />
                </Reveal>
              ))}
            </div>
          )}
          {locations.length > 0 && (
            <div className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
              <span className="text-sm font-semibold text-slate-500 mr-1">Available locations:</span>
              {locations.map(loc => (
                <span key={loc} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy bg-white border border-[#dbe2ec] rounded-full px-3.5 py-1.5">{loc}</span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how-it-works" className="bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
          <Reveal>
            <SectionHeading center eyebrow="How it works" title="From payment to a working RDP"
              sub="Four simple steps — and you can track every stage from your dashboard, without contacting support." />
          </Reveal>
          <ol className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
            <span className="hidden lg:block absolute top-7 left-[13%] right-[13%] border-t-2 border-dashed border-[#c9d9ec]" aria-hidden="true" />
            {STEPS.map(([title, text], i) => (
              <Reveal key={title} delay={i * 90}>
                <li className="relative text-center px-2">
                  <span className="relative z-10 mx-auto flex items-center justify-center w-14 h-14 rounded-2xl bg-navy text-white font-extrabold text-lg shadow-[0_14px_28px_-12px_rgba(10,46,77,0.6)] ring-8 ring-white">{i + 1}</span>
                  <h3 className="text-ink font-bold text-[16px] mt-5 leading-snug">{title}</h3>
                  <p className="text-slate-500 text-sm leading-6 mt-2 max-w-[260px] mx-auto">{text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- FAQ preview ---------- */}
      <section className="bg-mist border-t border-[#e3e9f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24 grid lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-16 items-start">
          <Reveal>
            <SectionHeading eyebrow="FAQs" title="Questions, answered"
              sub="The essentials about delivery, credentials and refunds. Anything else — our team is one message away." />
            <div className="mt-7 flex gap-3.5 flex-wrap">
              <Link href="/faq" className="btn-secondary btn-pill">All FAQs</Link>
              <Link href="/contact" className="inline-flex items-center min-h-[42px] px-2 font-semibold text-brand hover:underline rounded focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand/30">Contact us</Link>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <FaqList faqs={HOME_FAQS} />
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
