"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/* ---------------- Icons (small inline SVGs, stroke = currentColor) ---------------- */
const svgProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: 'w-[18px] h-[18px] shrink-0',
};
export const Icons = {
  server: (<svg {...svgProps}><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><circle cx="7.5" cy="7.5" r="0.6" fill="currentColor" stroke="none" /><circle cx="7.5" cy="16.5" r="0.6" fill="currentColor" stroke="none" /></svg>),
  orders: (<svg {...svgProps}><path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z" /><path d="M9.5 8h5M9.5 12h5" /></svg>),
  dollar: (<span className="w-[18px] text-center text-[17px] leading-none font-semibold shrink-0">$</span>),
  help: (<svg {...svgProps}><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4A2.6 2.6 0 1 1 12 12.6v1.2" /><circle cx="12" cy="17" r="0.7" fill="currentColor" stroke="none" /></svg>),
  user: (<svg {...svgProps}><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20.5c1.4-3.8 4.2-5.7 7.5-5.7s6.1 1.9 7.5 5.7" /></svg>),
  grid: (<svg {...svgProps}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>),
  box: (<svg {...svgProps}><path d="M3 8l9-4.5L21 8v8l-9 4.5L3 16z" /><path d="M3 8l9 4.5L21 8M12 12.5V20" /></svg>),
  truck: (<svg {...svgProps}><path d="M2.5 6.5H14V16H2.5zM14 10h3.8L21 13.2V16h-7" /><circle cx="6.5" cy="17.8" r="1.7" /><circle cx="17" cy="17.8" r="1.7" /></svg>),
  users: (<svg {...svgProps}><circle cx="9" cy="8.5" r="3.4" /><path d="M2.8 20c1.2-3.4 3.4-5.2 6.2-5.2s5 1.8 6.2 5.2" /><path d="M15.5 5.4a3.4 3.4 0 0 1 0 6.3M17.8 15.2c1.7.7 2.9 2.3 3.5 4.8" /></svg>),
  chart: (<svg {...svgProps}><path d="M3 3v18h18" /><path d="M8 17v-5M12.5 17V7M17 17v-8" /></svg>),
  bell: (<svg {...svgProps}><path d="M6 16v-4.5a6 6 0 1 1 12 0V16l1.4 3.2H4.6z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></svg>),
  lock: (<svg {...svgProps}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>),
  alert: (<svg {...svgProps}><path d="M12 3.5L2.8 20h18.4z" /><path d="M12 10v4.2" /><circle cx="12" cy="17" r="0.7" fill="currentColor" stroke="none" /></svg>),
  menu: (<svg {...svgProps}><path d="M4 7h16M4 12h16M4 17h16" /></svg>),
  x: (<svg {...svgProps}><path d="M6 6l12 12M18 6L6 18" /></svg>),
};

/* ---------------- Nav model ---------------- */
export type NavChild = { label: string; href?: string; action?: () => void };
export type NavItem = { label: string; icon: ReactNode; href?: string; children?: NavChild[]; badge?: number };

function isActive(pathname: string, href?: string) {
  if (!href) return false;
  if (href === '/dashboard' || href === '/admin') return pathname === href;
  return pathname === href || pathname.startsWith(href + '/');
}

/* ---------------- Shell frame: navy sidebar + white topbar ---------------- */
export function ShellFrame({ nav, userName, onLogout, profileHref, children }: {
  nav: NavItem[];
  userName: string;
  onLogout: () => void;
  profileHref: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    function onDoc(e: MouseEvent) { if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false); }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  // Auto-open the section that contains the active page
  useEffect(() => {
    nav.forEach(item => {
      if (item.children?.some(c => isActive(pathname, c.href))) {
        setOpenSections(s => ({ ...s, [item.label]: true }));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const linkCls = (active: boolean) =>
    `relative flex items-center gap-3 px-6 py-[13px] text-[15px] transition-colors ${active ? 'bg-white/10 text-white font-medium' : 'text-white/85 hover:bg-white/5 hover:text-white'}`;
  const subCls = (active: boolean) =>
    `block pl-[52px] pr-6 py-[9px] text-[14px] transition-colors ${active ? 'text-white font-medium bg-white/5 shadow-[inset_3px_0_0_#4da3ff]' : 'text-subtle hover:text-white'}`;

  return (
    <div className="min-h-screen bg-mist">
      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 bg-navy-dark/60 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-[264px] bg-navy text-white z-40 flex flex-col transition-transform duration-200 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="px-6 pt-6 pb-7">
          <Link href="/" className="text-[22px] font-extrabold tracking-wide text-white">RDP<span className="text-brand-light">RESELLER</span></Link>
        </div>
        <nav className="flex-1 overflow-y-auto pb-4">
          {nav.map(item => {
            if (!item.children) {
              const active = isActive(pathname, item.href);
              return (
                <Link key={item.label} href={item.href!} className={linkCls(active)}>
                  {active && <span className="absolute left-0 top-0 bottom-0 w-[3.5px] bg-brand-light rounded-r" aria-hidden="true" />}
                  {item.icon}<span className="flex-1">{item.label}</span>
                  {!!item.badge && item.badge > 0 && (
                    <span className="ml-auto min-w-[22px] text-center px-1.5 py-[1px] rounded-full bg-brand text-white text-[12px] font-semibold leading-5">{item.badge}</span>
                  )}
                </Link>
              );
            }
            const open = !!openSections[item.label];
            return (
              <div key={item.label}>
                <button
                  onClick={() => setOpenSections(s => ({ ...s, [item.label]: !s[item.label] }))}
                  className={`w-full ${linkCls(false)}`}
                >
                  {item.icon}<span className="flex-1 text-left">{item.label}</span>
                  <span className={`text-white/60 text-lg leading-none transition-transform ${open ? 'rotate-90' : ''}`}>›</span>
                </button>
                {open && (
                  <div className="pb-2">
                    {item.children.map(c => c.action ? (
                      <button key={c.label} onClick={c.action} className={`${subCls(false)} w-full text-left`}>{c.label}</button>
                    ) : (
                      <Link key={c.label} href={c.href!} className={subCls(isActive(pathname, c.href))}>{c.label}</Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="px-4 pb-5">
          <div className="bg-white text-slate-800 rounded-md px-3.5 py-2.5 text-[13px] font-medium flex items-center gap-2.5 shadow">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate">All systems operational</span>
          </div>
        </div>
      </aside>

      {/* Content column */}
      <div className="lg:pl-[264px] flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-line shadow-[0_1px_3px_rgba(18,40,63,0.05)] h-16 flex items-stretch">
          <button className="lg:hidden px-3.5 sm:px-4 text-ink flex items-center shrink-0" onClick={() => setMobileOpen(true)} aria-label="Open menu">{Icons.menu}</button>
          {/* Brand in topbar on mobile (sidebar brand is off-canvas below lg) */}
          <Link href="/" className="lg:hidden flex items-center shrink-0 whitespace-nowrap text-[17px] sm:text-[19px] font-extrabold tracking-wide text-navy" aria-label="RDP Reseller home">RDP<span className="text-brand">RESELLER</span></Link>
          <div className="ml-auto flex items-stretch min-w-0">
            <div className="relative flex items-stretch min-w-0" ref={userRef}>
              <button onClick={() => setUserOpen(o => !o)} className="flex items-center gap-2.5 px-3.5 sm:px-5 border-l border-[#e6ebf2] text-ink hover:bg-slate-50 min-w-0">
                <span className="text-navy shrink-0">{Icons.user}</span>
                <span className="text-[15px] max-w-[72px] sm:max-w-[140px] truncate">{userName || 'Account'}</span>
                <span className={`text-slate-400 text-sm transition-transform ${userOpen ? 'rotate-180' : ''}`}>⌄</span>
              </button>
              {userOpen && (
                <div className="absolute right-0 top-full mt-px w-48 bg-white border border-line rounded-md shadow-lg py-1.5 text-sm z-30">
                  <Link href={profileHref} className="block px-4 py-2 text-slate-700 hover:bg-slate-50" onClick={() => setUserOpen(false)}>Profile</Link>
                  <button onClick={onLogout} className="block w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50">Logout</button>
                </div>
              )}
            </div>
            <button className="flex items-center px-3.5 sm:px-5 border-l border-[#e6ebf2] text-navy hover:bg-slate-50 shrink-0" aria-label="Notifications" title="Notifications">{Icons.bell}</button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

/* ---------------- Alert banner (yellow left border) ---------------- */
export function AlertBanner({ icon, children, action }: {
  icon?: ReactNode;
  children: ReactNode;
  action?: { label: string; href?: string; onClick?: () => void };
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="bg-white border border-line border-l-4 border-l-[#f5c518] rounded shadow-[0_1px_4px_rgba(18,40,63,0.06)] px-5 py-4 flex items-start gap-3 mb-5">
      <span className="text-navy mt-[1px]">{icon || Icons.alert}</span>
      <div className="flex-1 text-[15px] text-ink leading-relaxed flex flex-wrap items-center gap-x-4 gap-y-2">
        <span>{children}</span>
        {action && (action.href ? (
          <Link href={action.href} className="btn-secondary !py-1.5 !px-3.5 !text-[13.5px] font-semibold">{action.label}</Link>
        ) : (
          <button onClick={action.onClick} className="btn-secondary !py-1.5 !px-3.5 !text-[13.5px] font-semibold">{action.label}</button>
        ))}
      </div>
      <button onClick={() => setHidden(true)} className="text-slate-400 hover:text-slate-600 shrink-0" aria-label="Dismiss">{Icons.x}</button>
    </div>
  );
}

/* ---------------- Page header (thin title + primary action) ---------------- */
export function PageHeader({ title, actionLabel, actionHref }: { title: string; actionLabel?: string; actionHref?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line pb-4 mb-7">
      <h1 className="page-title">{title}</h1>
      {actionLabel && actionHref && <Link href={actionHref} className="btn-primary shrink-0">{actionLabel}</Link>}
    </div>
  );
}

/* ---------------- Empty state ---------------- */
export function EmptyState({ title, subtext, ctaLabel, ctaHref }: { title: string; subtext: string; ctaLabel: string; ctaHref: string }) {
  return (
    <div className="card px-6 py-16 sm:py-20 text-center">
      <p className="text-[34px] leading-none font-light text-navy select-none">:(</p>
      <h2 className="text-[26px] sm:text-[28px] text-ink mt-5">{title}</h2>
      <p className="text-slate-500 mt-2.5">{subtext}</p>
      <Link href={ctaHref} className="btn-primary mt-6">{ctaLabel}</Link>
    </div>
  );
}

/* ---------------- Tabs ---------------- */
export function Tabs({ tabs, active, onChange }: { tabs: { key: string; label: string }[]; active: string; onChange: (k: string) => void }) {
  return (
    <div className="flex gap-5 sm:gap-9 border-b border-line overflow-x-auto">
      {tabs.map(t => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`pb-3 -mb-px text-[15px] whitespace-nowrap border-b-2 transition-colors ${active === t.key ? 'border-brand text-brand font-medium' : 'border-transparent text-slate-500 hover:text-ink'}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
