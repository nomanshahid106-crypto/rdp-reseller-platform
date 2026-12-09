"use client"; import {useEffect,useState} from 'react'; import Link from 'next/link'; import StatusBadge from '@/components/StatusBadge'; import {PageHeader,Tabs} from '@/components/shell';
export default function Page(){const [orders,setOrders]=useState<any[]>([]); const [q,setQ]=useState(''); const [pay,setPay]=useState(''); const [ful,setFul]=useState(''); const [tab,setTab]=useState('all');
 useEffect(()=>{fetch('/api/orders').then(r=>r.json()).then(d=>setOrders(d.orders||[]))},[]);
 const tabMatch=(o:any)=>tab==='all'||o.fulfilmentStatus===tab||o.paymentStatus===tab;
 const filtered=orders.filter(o=>tabMatch(o)&&(!q||o.id.toLowerCase().includes(q.toLowerCase()))&&(!pay||o.paymentStatus===pay)&&(!ful||o.fulfilmentStatus===ful));
 const tabs=[{key:'all',label:'All'},{key:'Processing',label:'Processing'},{key:'Delivered',label:'Delivered'},{key:'Delayed',label:'Delayed'},{key:'Awaiting Payment',label:'Awaiting Payment'},{key:'Failed',label:'Failed'}];
 return <div><PageHeader title="Orders"/>
 <Tabs tabs={tabs} active={tab} onChange={setTab}/>
 <p className="text-slate-500 text-sm mt-5 leading-6">Search by order ID below; customer-email search is available via the Customers page (orders are linked to customers there). Use the tabs and filters to narrow by status.</p>
 <div className="card p-4 mt-4 flex gap-3 flex-wrap items-center"><input placeholder="Search order ID / email keyword" value={q} onChange={e=>setQ(e.target.value)} className="input flex-1 min-w-[220px]"/><select value={pay} onChange={e=>setPay(e.target.value)} className="input"><option value="">Payment: All</option><option>Awaiting Payment</option><option>Payment Verified</option><option>Failed</option><option>Refunded</option></select><select value={ful} onChange={e=>setFul(e.target.value)} className="input"><option value="">Delivery: All</option><option>Processing</option><option>Delayed</option><option>Delivered</option><option>Failed</option><option>Refunded</option></select></div>
 <div className="card overflow-hidden mt-6"><div className="overflow-x-auto"><table className="data-table min-w-[860px]"><thead><tr><th>Order ↕</th><th>Package ↕</th><th>Amount ↕</th><th>Date ↕</th><th>Payment</th><th>Delivery</th><th></th></tr></thead><tbody>
 {filtered.length===0
  ? <tr><td colSpan={7} className="empty-cell">No data found</td></tr>
  : filtered.map(o=><tr key={o.id}><td className="font-mono text-[13px]">{o.id}</td><td>{o.package?.name}</td><td>${o.amountUSD}</td><td>{new Date(o.createdAt).toLocaleDateString()}</td><td><StatusBadge s={o.paymentStatus}/></td><td><StatusBadge s={o.fulfilmentStatus}/></td><td><Link className="text-brand font-medium hover:underline" href={`/admin/orders/${o.id}`}>Open</Link></td></tr>)}
 </tbody></table></div>
 <div className="px-5 py-4 border-t border-[#eef2f7] text-sm text-slate-500 flex items-center gap-3 flex-wrap"><span>Show:</span><span className="border border-line rounded px-2.5 py-1 bg-white text-ink">10</span><span>orders per page</span><span className="ml-auto">{filtered.length===0?'No order found':`${filtered.length} order${filtered.length===1?'':'s'} found`}</span></div></div></div>}
