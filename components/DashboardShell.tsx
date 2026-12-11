"use client";
import { useEffect, useState, type ReactNode } from 'react';
import { ShellFrame, Icons, type NavItem } from './shell';

export default function DashboardShell({ children }: { children: ReactNode }) {
  const [name, setName] = useState('');
  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setName(d.user?.name || '')).catch(() => {});
  }, []);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    location.href = '/';
  }

  const nav: NavItem[] = [
    { label: 'Servers', icon: Icons.server, href: '/dashboard' },
    { label: 'Orders', icon: Icons.orders, href: '/dashboard/orders' },
    {
      label: 'Billing', icon: Icons.dollar, children: [
        { label: 'Payments', href: '/dashboard/orders' },
        { label: 'Renew Services', href: '/packages' },
      ],
    },
    {
      label: 'Support', icon: Icons.help, children: [
        { label: 'My Tickets', href: '/dashboard/support' },
        { label: 'New Complaint', href: '/dashboard/support/new' },
      ],
    },
    {
      label: 'Account', icon: Icons.user, children: [
        { label: 'Profile', href: '/dashboard/profile' },
        { label: 'Logout', action: logout },
      ],
    },
  ];

  return (
    <ShellFrame nav={nav} userName={name} onLogout={logout} profileHref="/dashboard/profile">
      {children}
    </ShellFrame>
  );
}
