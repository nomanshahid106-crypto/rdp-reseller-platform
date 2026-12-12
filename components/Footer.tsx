"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Logo } from './public';

const COLS: { title: string; links: [string, string][] }[] = [
  {
    title: 'Product',
    links: [['RDP Packages', '/packages'], ['How It Works', '/#how-it-works'], ['FAQs', '/faq'], ['Create Account', '/register']],
  },
  {
    title: 'Company',
    links: [['About Us', '/about'], ['Contact Us', '/contact'], ['Log in', '/login']],
  },
  {
    title: 'Legal',
    links: [['Terms and Conditions', '/terms'], ['Privacy Policy', '/privacy'], ['Refund Policy', '/refund-policy']],
  },
];

/* Public footer. Hidden wherever the sidebar shell design is in use:
   /dashboard, /admin, and — for logged-in users — /packages + /checkout/*. */
export default function Footer({ initialAuthed = false }: { initialAuthed?: boolean }) {
  const [authed, setAuthed] = useState(initialAuthed);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setAuthed(!!d.user)).catch(() => {});
  }, [pathname]);

  const inShell = pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin')
    || (authed && (pathname === '/packages' || pathname?.startsWith('/checkout')));
  if (inShell) return null;

  return (
    <footer className="relative overflow-hidden bg-navy-dark text-[#b9c9da]">
      <div className="absolute -top-32 right-0 w-[420px] h-[300px] rounded-full bg-brand/10 blur-[110px] pointer-events-none" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-sm leading-7">
              Windows Remote Desktop packages, delivered manually after verified payment —
              with your credentials stored encrypted and shown only in your account.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-[#d7e4f2] bg-white/5 border border-white/10 rounded-full px-3.5 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
              All systems operational
            </p>
          </div>
          {COLS.map(col => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-white font-semibold text-[15px]">{col.title}</p>
              <ul className="mt-4 space-y-1">
                {col.links.map(([label, href]) => (
                  <li key={href + label}>
                    <Link href={href} className="inline-block py-1.5 text-sm text-[#b9c9da] hover:text-white hover:translate-x-0.5 transition-all rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light/50">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-white/10 mt-12 pt-7 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#8fa8bf]">
          <p>© {new Date().getFullYear()} RDP Reseller. All rights reserved.</p>
          <p>Estimated delivery 30 minutes to 1 hour after verified payment.</p>
        </div>
      </div>
    </footer>
  );
}
