"use client"; import {useEffect,useState} from 'react'; import Link from 'next/link'; import StatusBadge from '@/components/StatusBadge'; import {PageHeader,Tabs} from '@/components/shell';
export default function Page(){const [orders,setOrders]=useState<any[]>([]); const [tab,setTab]=useState('all'); useEffect(()=>{fetch('/api/orders').then(r=>r.json()).then(d=>setOrders(d.orders||[]))},[]);
 const now=new Date(); const isExpired=(o:any)=>!!o.expiryDate&&new Date(o.expiryDate)<now;
 const filtered=orders.filter(o=>{if(tab==='all')return true; if(tab==='expired')return isExpired(o); return o.fulfilmentStatus===tab;});
 const tabs=[{key:'all',label:'All Orders'},{key:'Processing',label:'Processing'},{key:'Delivered',label:'Delivered'},{key:'Delayed',label:'Delayed'},{key:'expired',label:'Expired'}];
 return <div>
 <PageHeader title="Orders" actionLabel="New Order" actionHref="/packages"/>
 <Tabs tabs={tabs} active={tab} onChange={setTab}/>
 <div className="card overflow-hidden mt-6"><div className="overflow-x-auto"><table className="data-table min-w-[820px]"><thead><tr><th>Order ID ↕</th><th>Package ↕</th><th>Date ↕</th><th>Amount ↕</th><th>Payment</th><th>Delivery</th><th>Expiry ↕</th><th></th></tr></thead><tbody>
 {filtered.length===0
  ? <tr><td colSpan={8} className="empty-cell">No data found</td></tr>
  : filtered.map(o=><tr key={o.id}><td className="font-mono text-[13px]">{o.id}</td><td>{o.package?.name}</td><td>{new Date(o.createdAt).toLocaleDateString()}</td><td>${o.amountUSD}</td><td><StatusBadge s={o.paymentStatus}/></td><td><StatusBadge s={o.fulfilmentStatus}/></td><td>{o.expiryDate?new Date(o.expiryDate).toLocaleDateString():'—'}</td><td><Link className="text-brand font-medium hover:underline" href={`/dashboard/orders/${o.id}`}>View details</Link></td></tr>)}
 </tbody></table></div>
 <div className="px-5 py-4 border-t border-[#eef2f7] text-sm text-slate-500 flex items-center gap-3 flex-wrap"><span>Show:</span><span className="border border-line rounded px-2.5 py-1 bg-white text-ink">10</span><span>orders per page</span><span className="ml-auto">{filtered.length===0?'No order found':`${filtered.length} order${filtered.length===1?'':'s'} found`}</span></div></div>

 <h2 className="text-[21px] font-light text-ink mt-10 mb-4">Payment History</h2>
 <div className="card p-6"><p className="text-slate-500 text-sm leading-6">Payments are shown on each order detail page — open an order above to see its transaction ID, gateway fee and payment status.</p></div>
 </div>}
