
export default function StatCard({label,value}:{label:string;value:any}){return <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><p className="text-slate-400 text-sm">{label}</p><p className="text-white text-2xl font-bold mt-1">{value}</p></div>}
