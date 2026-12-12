"use client"; import {useEffect,useState} from 'react'; import StatCard from '@/components/StatCard'; import {PageHeader,AlertBanner,EmptyState,Icons} from '@/components/shell'; import ServersTable,{serverExpiry,hasAssignedRDP} from '@/components/ServersTable';
export default function Page(){const [orders,setOrders]=useState<any[]>([]); useEffect(()=>{fetch('/api/orders').then(r=>r.json()).then(d=>setOrders(d.orders||[]))},[]); const now=new Date(); const isExpired=(o:any)=>{if(!hasAssignedRDP(o))return false; const exp=serverExpiry(o); return !!exp&&new Date(exp)<now;}; const active=orders.filter(o=>hasAssignedRDP(o)&&!isExpired(o)).length; const pending=orders.filter(o=>o.fulfilmentStatus==='Processing'||o.paymentStatus==='Awaiting Payment').length; const expired=orders.filter(isExpired).length; const hasProcessing=orders.some(o=>o.fulfilmentStatus==='Processing'); const hasDelayed=orders.some(o=>o.fulfilmentStatus==='Delayed');
 return <div>
 <PageHeader title="Servers" actionLabel="New Order" actionHref="/packages"/>
 {hasProcessing&&<AlertBanner icon={Icons.lock}>Your payment has been confirmed and your RDP is being prepared. Estimated delivery time: 30 minutes to 1 hour.</AlertBanner>}
 {hasDelayed&&<AlertBanner>Your RDP is taking longer than expected. Our team is working on your order. Thank you for your patience.</AlertBanner>}
 <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"><StatCard label="Total Orders" value={orders.length} icon={Icons.orders}/><StatCard label="Active RDPs" value={active} icon={Icons.server}/><StatCard label="Pending Orders" value={pending} icon={Icons.alert}/><StatCard label="Expired RDPs" value={expired} icon={Icons.chart}/></div>

 <div className="mt-10">
 {orders.length===0
  ? <EmptyState title="Looks like you don’t have any active RDPs" subtext="Fortunately, it’s very easy to order one!" ctaLabel="Order one now!" ctaHref="/packages"/>
  : <ServersTable orders={orders}/>}
 </div>

 
 </div>}
