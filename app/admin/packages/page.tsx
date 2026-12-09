"use client"; import {useEffect,useState} from 'react'; import {PageHeader} from '@/components/shell'; export default function Page(){const [list,setList]=useState<any[]>([]); const [f,setF]=useState<any>({name:'',description:'',location:'',os:'Windows Server 2022',ram:'2 GB',cpu:'2 vCPU',storage:'40 GB SSD',durationDays:30,priceUSD:11.99});
 function load(){fetch('/api/packages').then(r=>r.json()).then(d=>setList(d.packages||[]))} useEffect(load,[]);
 async function add(e:any){e.preventDefault(); await fetch('/api/admin/packages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,durationDays:Number(f.durationDays),priceUSD:Number(f.priceUSD)})}); load();}
 async function del(id:string){await fetch(`/api/admin/packages/${id}`,{method:'DELETE'}); load();}
 async function toggle(p:any){await fetch(`/api/admin/packages/${p.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({priceUSD:p.priceUSD})});}
 return <div><PageHeader title="Packages"/>
 <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="data-table min-w-[640px]"><thead><tr><th>Package ↕</th><th>Price ↕</th><th>Type</th><th></th></tr></thead><tbody>
 {list.length===0
  ? <tr><td colSpan={4} className="empty-cell">No data found</td></tr>
  : list.map(p=><tr key={p.id}><td className="font-medium text-ink">{p.name}</td><td>${p.priceUSD}</td><td>{p.isDemo?<span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-1 rounded">DEMO</span>:'—'}</td><td><button onClick={()=>del(p.id)} className="text-red-600 font-medium hover:underline">Deactivate</button></td></tr>)}
 </tbody></table></div></div>
 <h2 className="text-[21px] font-light text-ink mt-10 mb-4">Add Package</h2>
 <form onSubmit={add} className="card p-6 grid md:grid-cols-2 gap-4">{Object.keys(f).map(k=><input key={k} placeholder={k} value={f[k]} className="input" onChange={e=>setF({...f,[k]:e.target.value})}/> )}<button className="btn-primary md:col-span-2 w-full">Add Package</button></form>
 <p className="text-slate-500 text-sm mt-4">Edit: deactivate and re-add, or use PATCH /api/admin/packages/[id] — the API supports full field updates.</p></div>}
