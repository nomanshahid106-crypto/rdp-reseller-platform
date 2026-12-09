"use client"; import {useEffect,useState} from 'react'; import StatCard from '@/components/StatCard'; import Link from 'next/link'; import StatusBadge from '@/components/StatusBadge'; import {PageHeader,AlertBanner,EmptyState,Icons} from '@/components/shell';
export default function Page(){const [orders,setOrders]=useState<any[]>([]); useEffect(()=>{fetch('/api/orders').then(r=>r.json()).then(d=>setOrders(d.orders||[]))},[]); const now=new Date(); const isExpired=(o:any)=>o.expiryDate&&new Date(o.expiryDate)<now; const activeList=orders.filter(o=>o.fulfilmentStatus==='Delivered'&&!isExpired(o)); const active=activeList.length; const pending=orders.filter(o=>o.fulfilmentStatus==='Processing'||o.paymentStatus==='Awaiting Payment').length; const expired=orders.filter(isExpired).length; const hasProcessing=orders.some(o=>o.fulfilmentStatus==='Processing'); const hasDelayed=orders.some(o=>o.fulfilmentStatus==='Delayed'); const recent=orders.slice(-5).reverse();
 return <div>
 <PageHeader title="Servers" actionLabel="New Order" actionHref="/packages"/>
 {hasProcessing&&<AlertBanner icon={Icons.lock}>Your payment has been confirmed and your RDP is being prepared. Estimated delivery time: 10–15 minutes.</AlertBanner>}
 {hasDelayed&&<AlertBanner>Your RDP is taking longer than expected. Our team is working on your order. Thank you for your patience.</AlertBanner>}
 <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"><StatCard label="Total Orders" value={orders.length}/><StatCard label="Active RDPs" value={active}/><StatCard label="Pending Orders" value={pending}/><StatCard label="Expired RDPs" value={expired}/></div>

 <h2 className="text-[21px] font-light text-ink mt-10 mb-4">My RDPs</h2>
 {activeList.length===0
  ? <EmptyState title="Looks like you don’t have any active RDPs" subtext="Fortunately, it’s very easy to order one!" ctaLabel="Order one now!" ctaHref="/packages"/>
  : <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="data-table min-w-[640px]"><thead><tr><th>Server ↕</th><th>Package ↕</th><th>Location ↕</th><th>Expiry ↕</th><th>Status</th><th></th></tr></thead><tbody>{activeList.map(o=><tr key={o.id}><td className="font-mono text-[13px]">{o.fulfilment?.host||o.id}</td><td>{o.package?.name}</td><td>{o.fulfilment?.location||o.package?.location||'—'}</td><td>{o.expiryDate?new Date(o.expiryDate).toLocaleDateString():'—'}</td><td><StatusBadge s={o.fulfilmentStatus}/></td><td><Link className="text-brand font-medium hover:underline" href={`/dashboard/orders/${o.id}`}>Manage</Link></td></tr>)}</tbody></table></div></div>}

 <h2 className="text-[21px] font-light text-ink mt-10 mb-4">Recent Orders</h2>
 <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="data-table min-w-[640px]"><thead><tr><th>Order ↕</th><th>Package ↕</th><th>Date ↕</th><th>Payment</th><th>Delivery</th><th></th></tr></thead><tbody>
 {recent.length===0
  ? <tr><td colSpan={6} className="empty-cell">No data found</td></tr>
  : recent.map(o=><tr key={o.id}><td className="font-mono text-[13px]">{o.id}</td><td>{o.package?.name}</td><td>{new Date(o.createdAt).toLocaleDateString()}</td><td><StatusBadge s={o.paymentStatus}/></td><td><StatusBadge s={o.fulfilmentStatus}/></td><td><Link className="text-brand font-medium hover:underline" href={`/dashboard/orders/${o.id}`}>View</Link></td></tr>)}
 </tbody></table></div>
 <div className="px-5 py-4 border-t border-[#eef2f7] text-sm text-slate-500 flex items-center gap-3 flex-wrap"><span>Show:</span><span className="border border-line rounded px-2.5 py-1 bg-white text-ink">10</span><span>orders per page</span><span className="ml-auto">{orders.length===0?'No order found':`${orders.length} order${orders.length===1?'':'s'} found`}</span></div></div>
 </div>}
