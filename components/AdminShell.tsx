"use client";
import { useEffect, useState, type ReactNode } from 'react';
import { ShellFrame, Icons, type NavItem } from './shell';

export default function AdminShell({ children }: { children: ReactNode }) {
  const [name, setName] = useState('');
  const [openTickets, setOpenTickets] = useState(0);
  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setName(d.user?.name || '')).catch(() => {});
    fetch('/api/tickets').then(r => r.json()).then(d => setOpenTickets(d.openCount || 0)).catch(() => {});
  }, []);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    location.href = '/';
  }

  const nav: NavItem[] = [
    { label: 'Overview', icon: Icons.grid, href: '/admin' },
    { label: 'Orders', icon: Icons.orders, href: '/admin/orders' },
    { label: 'Support Tickets', icon: Icons.help, href: '/admin/support', badge: openTickets },
    { label: 'Packages', icon: Icons.box, href: '/admin/packages' },
    { label: 'Suppliers', icon: Icons.truck, href: '/admin/suppliers' },
    { label: 'Customers', icon: Icons.users, href: '/admin/customers' },
    { label: 'Reports', icon: Icons.chart, href: '/admin/reports' },
    {
      label: 'Account', icon: Icons.user, children: [
        { label: 'Back to Site', href: '/' },
        { label: 'Logout', action: logout },
      ],
    },
  ];

  return (
    <ShellFrame nav={nav} userName={name} onLogout={logout} profileHref="/admin">
      {children}
    </ShellFrame>
  );
}
