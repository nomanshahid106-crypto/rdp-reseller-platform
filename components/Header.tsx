"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/* Public top menu. Hidden wherever the sidebar shell design is in use:
   /dashboard, /admin, and — for logged-in users — the New Order flow
   (/packages and /checkout/*). */
export default function Header({ initialAuthed = false }: { initialAuthed?: boolean }) {
  const [u, setU] = useState<any>(null);
  const [authed, setAuthed] = useState(initialAuthed);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => { setU(d.user); setAuthed(!!d.user); }).catch(() => {});
  }, [pathname]);

  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/'; }

  const inShell = pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin')
    || (authed && (pathname === '/packages' || pathname?.startsWith('/checkout')));
  if (inShell) return null;

  return (
    <header className="bg-navy/97 backdrop-blur sticky top-0 z-50 shadow-[0_2px_12px_rgba(7,37,64,0.35)] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[68px] py-2 flex items-center justify-between gap-x-5 gap-y-2 flex-wrap">
        <Link href="/" className="text-[21px] font-extrabold tracking-wide text-white shrink-0">RDP<span className="text-brand-light">RESELLER</span></Link>
        <nav className="hidden md:flex gap-7 text-[15px] text-white/75 flex-wrap">
          <Link className="hover:text-white transition-colors" href="/packages">Packages</Link>
          <Link className="hover:text-white transition-colors" href="/about">About</Link>
          <Link className="hover:text-white transition-colors" href="/faq">FAQs</Link>
          <Link className="hover:text-white transition-colors" href="/contact">Contact</Link>
        </nav>
        <div className="flex items-center gap-4 text-[15px]">
          {u ? <>
            <Link className="btn-primary !py-2" href={u.role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link>
            <button onClick={logout} className="text-white/75 hover:text-white transition-colors">Logout</button>
          </> : <>
            <Link href="/login" className="text-white/85 hover:text-white transition-colors">Log in</Link>
            <Link href="/register" className="btn-primary !py-2">Get Started</Link>
          </>}
        </div>
      </div>
    </header>
  );
}
