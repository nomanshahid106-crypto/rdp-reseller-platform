"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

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
    <footer className="bg-navy-dark text-[#b9c9da]">
      <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8 text-sm">
        <div>
          <p className="text-white font-extrabold text-lg tracking-wide">RDP<span className="text-brand-light">RESELLER</span></p>
          <p className="mt-3 leading-6">Remote Desktop packages delivered manually after verified payment, with credentials stored encrypted in your account.</p>
        </div>
        <div>
          <p className="text-white font-semibold mb-3">Company</p>
          <Link className="block py-1 hover:text-white" href="/about">About Us</Link>
          <Link className="block py-1 hover:text-white" href="/contact">Contact Us</Link>
          <Link className="block py-1 hover:text-white" href="/faq">FAQs</Link>
        </div>
        <div>
          <p className="text-white font-semibold mb-3">Legal</p>
          <Link className="block py-1 hover:text-white" href="/terms">Terms and Conditions</Link>
          <Link className="block py-1 hover:text-white" href="/privacy">Privacy Policy</Link>
          <Link className="block py-1 hover:text-white" href="/refund-policy">Refund Policy</Link>
        </div>
        <div>
          <p className="text-white font-semibold mb-3">Account</p>
          <Link className="block py-1 hover:text-white" href="/login">Login</Link>
          <Link className="block py-1 hover:text-white" href="/register">Register</Link>
          <Link className="block py-1 hover:text-white" href="/packages">RDP Packages</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-[#8fa8bf]">Live payments are disabled until an approved gateway is configured.</div>
    </footer>
  );
}
