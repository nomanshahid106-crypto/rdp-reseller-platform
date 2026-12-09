
export default function StatusBadge({s}:{s:string}){const c=s==='Delivered'||s==='Payment Verified'?'bg-emerald-500/20 text-emerald-300':s==='Delayed'?'bg-amber-500/20 text-amber-300':s==='Failed'||s==='Refunded'?'bg-red-500/20 text-red-300':'bg-blue-500/20 text-blue-300'; return <span className={`px-2 py-1 rounded text-xs ${c}`}>{s}</span>}
