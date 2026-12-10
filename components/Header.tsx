"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Logo } from './public';

const NAV = [
  { href: '/packages', label: 'Packages' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQs' },
  { href: '/contact', label: 'Contact' },
];

/* Public top menu. Hidden wherever the sidebar shell design is in use:
   /dashboard, /admin, and — for logged-in users — the New Order flow
   (/packages and /checkout/*). */
export default function Header({ initialAuthed = false }: { initialAuthed?: boolean }) {
  const [u, setU] = useState<any>(null);
  const [authed, setAuthed] = useState(initialAuthed);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => { setU(d.user); setAuthed(!!d.user); }).catch(() => {});
  }, [pathname]);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/'; }

  const inShell = pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin')
    || (authed && (pathname === '/packages' || pathname?.startsWith('/checkout')));
  if (inShell) return null;

  return (
    <header className={`bg-navy/90 backdrop-blur-md sticky top-0 z-50 border-b transition-shadow duration-200 ${scrolled ? 'border-white/10 shadow-[0_10px_30px_-12px_rgba(7,37,64,0.55)]' : 'border-white/5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-5">
        <Link href="/" aria-label="RDP Reseller — home" className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-light/50">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium" aria-label="Main">
          {NAV.map(n => (
            <Link key={n.href} href={n.href} className={`nav-link ${pathname === n.href ? 'nav-link-active' : ''}`}>{n.label}</Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 text-[15px]">
          {u ? <>
            <button onClick={logout} className="text-white/75 hover:text-white transition-colors font-medium px-2 py-2 rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-light/50">Logout</button>
            <Link className="btn-primary btn-pill" href={u.role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link>
          </> : <>
            <Link href="/login" className="text-white/85 hover:text-white transition-colors font-medium px-2 py-2 rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-light/50">Log in</Link>
            <Link href="/register" className="btn-primary btn-pill">Get Started</Link>
          </>}
        </div>

        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="md:hidden flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand-light/50"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-6 h-6" aria-hidden="true">
            {open
              ? <path d="M6 6l12 12M18 6L6 18" />
              : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu panel */}
      <div className={`md:hidden overflow-hidden transition-[max-height,opacity] duration-300 ease-out ${open ? 'max-h-[420px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <nav className="px-4 sm:px-6 pb-6 pt-1 border-t border-white/10" aria-label="Mobile">
          <div className="flex flex-col">
            {NAV.map(n => (
              <Link key={n.href} href={n.href}
                className={`py-3.5 text-[16px] font-medium border-b border-white/8 transition-colors ${pathname === n.href ? 'text-white' : 'text-white/75 hover:text-white'}`}>
                {n.label}
              </Link>
            ))}
          </div>
          <div className="flex gap-3 mt-5">
            {u ? <>
              <Link className="btn-primary btn-pill flex-1" href={u.role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link>
              <button onClick={logout} className="flex-1 min-h-[42px] border border-white/30 text-white rounded-full font-medium hover:bg-white/10 transition">Logout</button>
            </> : <>
              <Link href="/login" className="flex-1 inline-flex items-center justify-center min-h-[42px] border border-white/30 text-white rounded-full font-medium hover:bg-white/10 transition">Log in</Link>
              <Link href="/register" className="btn-primary btn-pill flex-1">Get Started</Link>
            </>}
          </div>
        </nav>
      </div>
    </header>
  );
}
