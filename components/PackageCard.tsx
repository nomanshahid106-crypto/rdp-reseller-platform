import Link from 'next/link';

const FLAGS: [string, string][] = [
  ['united states', '🇺🇸'], ['usa', '🇺🇸'], ['us', '🇺🇸'],
  ['united kingdom', '🇬🇧'], ['uk', '🇬🇧'], ['london', '🇬🇧'],
  ['germany', '🇩🇪'], ['frankfurt', '🇩🇪'],
  ['netherlands', '🇳🇱'], ['amsterdam', '🇳🇱'],
  ['singapore', '🇸🇬'], ['france', '🇫🇷'], ['paris', '🇫🇷'],
  ['canada', '🇨🇦'], ['india', '🇮🇳'], ['australia', '🇦🇺'],
];
function flagFor(location?: string | null): string {
  if (!location) return '🌐';
  const l = location.toLowerCase();
  for (const [key, flag] of FLAGS) if (l.includes(key)) return flag;
  return '🌐';
}

function Check() {
  return (
    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#e8f2fd] text-brand shrink-0" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><path d="M20 6 9 17l-5-5" /></svg>
    </span>
  );
}

export default function PackageCard({ p, featured = false }: { p: any; featured?: boolean }) {
  const specs: [string, string][] = [
    ['Location', p.location],
    ['Operating System', p.os],
    ['RAM', p.ram],
    ['CPU', p.cpu],
    ['Storage', p.storage],
    ['Duration', `${p.durationDays} days`],
  ];
  return (
    <div className={`relative card h-full flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1.5 ${
      featured
        ? 'card-featured shadow-[0_24px_48px_-20px_rgba(15,122,229,0.45)] hover:shadow-[0_30px_56px_-20px_rgba(15,122,229,0.55)]'
        : 'hover:shadow-[0_22px_44px_-20px_rgba(18,40,63,0.32)] hover:border-[#c9d9ec]'
    }`}>
      <div className={`h-1.5 ${featured ? 'bg-gradient-to-r from-brand to-brand-light' : 'bg-gradient-to-r from-navy to-[#1b4a73]'}`} aria-hidden="true" />
      <div className="p-6 sm:p-7 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-navy bg-mist border border-[#e3e9f0] rounded-full px-3 py-1">
            <span aria-hidden="true">{flagFor(p.location)}</span> {p.location}
          </span>
          {featured && !p.isDemo && (
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase bg-brand text-white px-2.5 py-1 rounded-full shrink-0">Featured</span>
          )}
          {p.isDemo && <span className="text-[11px] font-bold tracking-wide bg-amber-100 text-amber-700 px-2 py-1 rounded shrink-0">DEMO</span>}
        </div>

        <h3 className="text-ink font-bold text-[20px] leading-snug mt-4">{p.name}</h3>
        {p.description
          ? <p className="text-slate-500 text-sm mt-1.5 leading-6">{p.description}</p>
          : <p className="text-slate-500 text-sm mt-1.5 leading-6">Windows Remote Desktop, delivered to your account after verified payment.</p>}

        <p className="mt-5 flex items-baseline gap-1.5">
          <span className="text-[38px] leading-none font-extrabold text-ink tracking-[-0.03em]">${p.priceUSD.toFixed(2)}</span>
          <span className="text-sm text-slate-400 font-medium">USD / {p.durationDays} days</span>
        </p>

        <ul className="mt-6 pt-5 border-t border-[#eef2f7] space-y-2.5 flex-1">
          {specs.map(([label, value]) => (
            <li key={label} className="flex items-center gap-2.5 text-sm">
              <Check />
              <span className="text-slate-400">{label}:</span>
              <span className="font-semibold text-ink ml-auto text-right">{value}</span>
            </li>
          ))}
        </ul>

        <Link href={`/checkout/${p.id}`} className={`btn-primary btn-pill mt-7 w-full ${featured ? '' : 'btn-navy'}`}>
          Buy Now
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </Link>
        <p className="text-center text-[12.5px] text-slate-400 mt-3.5">Estimated delivery 30 min – 1 hour after verified payment</p>
      </div>
    </div>
  );
}
