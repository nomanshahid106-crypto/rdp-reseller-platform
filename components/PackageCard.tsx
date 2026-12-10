import Link from 'next/link';

export default function PackageCard({ p }: { p: any }) {
  return (
    <div className="card p-6 sm:p-7 flex flex-col transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(18,40,63,0.3)]">
      <div className="flex justify-between items-start gap-3">
        <h3 className="text-ink font-bold text-lg leading-snug">{p.name}</h3>
        {p.isDemo && <span className="text-[11px] font-bold tracking-wide bg-amber-100 text-amber-700 px-2 py-1 rounded shrink-0">DEMO</span>}
      </div>
      {p.description ? <p className="text-slate-500 text-sm mt-2 flex-1 leading-6">{p.description}</p> : <div className="flex-1" />}
      <ul className="text-slate-600 text-sm mt-5 space-y-2 border-t border-[#eef2f7] pt-5">
        <li className="flex justify-between gap-3"><span className="text-slate-400">Location</span><span className="font-medium text-ink">{p.location}</span></li>
        <li className="flex justify-between gap-3"><span className="text-slate-400">OS</span><span className="font-medium text-ink">{p.os}</span></li>
        <li className="flex justify-between gap-3"><span className="text-slate-400">RAM / CPU</span><span className="font-medium text-ink">{p.ram} · {p.cpu}</span></li>
        <li className="flex justify-between gap-3"><span className="text-slate-400">Storage</span><span className="font-medium text-ink">{p.storage}</span></li>
        <li className="flex justify-between gap-3"><span className="text-slate-400">Duration</span><span className="font-medium text-ink">{p.durationDays} days</span></li>
      </ul>
      <p className="text-[34px] leading-none font-extrabold text-ink mt-6 tracking-[-0.02em]">
        ${p.priceUSD.toFixed(2)}<span className="text-sm font-normal text-slate-400 tracking-normal"> / {p.durationDays} days</span>
      </p>
      <Link href={`/checkout/${p.id}`} className="btn-primary mt-5 w-full">Buy Now</Link>
    </div>
  );
}
