import Link from 'next/link';
import { getDB } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import PackageCard from '@/components/PackageCard';
import DashboardShell from '@/components/DashboardShell';
import AdminShell from '@/components/AdminShell';
import { PageHeader } from '@/components/shell';
import Reveal from '@/components/Reveal';
import { PageHero, CtaBand } from '@/components/public';

export const dynamic = 'force-dynamic';

const ASSURANCES: [string, string][] = [
  ['Manual fulfilment', 'Each RDP is purchased and checked by our team after your payment is verified — estimated delivery 30 minutes to 1 hour.'],
  ['Encrypted credentials', 'Your IP, username and password are stored encrypted and shown only inside your account — never by plain email.'],
  ['Track it live', 'Watch your order move from Processing to Active in your dashboard, and open a support ticket any time.'],
];

export default async function Page() {
  const [db, user] = await Promise.all([getDB(), getCurrentUser()]);
  const pkgs = db.packages.filter(p => p.isActive);

  const grid = pkgs.length === 0 ? (
    <div className="card p-10 sm:p-12 mt-10 text-center">
      <p className="text-ink font-semibold text-lg">No packages available yet</p>
      <p className="text-slate-500 mt-2 leading-6">Please check back soon — new RDP packages are on the way.</p>
    </div>
  ) : (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
      {pkgs.map(p => <PackageCard key={p.id} p={p} />)}
    </div>
  );

  // Logged-in users (New Order flow) stay inside the sidebar shell design.
  if (user) {
    const Shell = user.role === 'admin' ? AdminShell : DashboardShell;
    return (
      <Shell>
        <div>
          <PageHeader title="New Order" />
          <p className="text-slate-500 leading-6 -mt-3">Choose an RDP package to order. All prices in USD.</p>
          {grid}
        </div>
      </Shell>
    );
  }

  // Public marketing page for logged-out visitors.
  return (
    <div>
      <PageHero
        eyebrow="RDP packages"
        title="Choose your Remote Desktop"
        sub="Windows Server RDP in the location and size that fits your work. All prices in USD, with the full specification on every package — no hidden fees."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 sm:pb-24">
        {pkgs.length === 0 ? (
          <div className="card p-10 sm:p-14 mt-14 text-center">
            <p className="text-ink font-semibold text-lg">No packages available yet</p>
            <p className="text-slate-500 mt-2 leading-6">Please check back soon — new RDP packages are on the way.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-14 items-stretch">
            {pkgs.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 90} className="h-full">
                <PackageCard p={p} featured={i === 0 && pkgs.length > 1} />
              </Reveal>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          {ASSURANCES.map(([title, text], i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="h-full rounded-2xl border border-[#dbe2ec] bg-white/60 p-6">
                <span className="flex items-center justify-center w-9 h-9 rounded-full bg-[#e8f2fd] text-brand" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]"><path d="M20 6 9 17l-5-5" /></svg>
                </span>
                <h2 className="text-ink font-bold text-[16px] mt-4">{title}</h2>
                <p className="text-slate-500 text-sm leading-6 mt-1.5">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="text-center text-slate-500 text-[15px] mt-14">
          Not sure which package fits? <Link href="/contact" className="font-semibold text-brand hover:underline">Ask us</Link> or read the <Link href="/faq" className="font-semibold text-brand hover:underline">FAQs</Link>.
        </p>
      </div>
      <CtaBand />
    </div>
  );
}
