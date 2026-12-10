
import {NextResponse} from 'next/server'; import {requireAdmin} from '@/lib/auth'; import {getDB,saveDB,audit} from '@/lib/db'; import {sendEmail} from '@/lib/email';
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){const a=await requireAdmin(); if(!a) return NextResponse.json({error:'Forbidden'},{status:403}); const {id}=await params; const {action,amount,reason}=await req.json(); const db=await getDB(); const o=db.orders.find(x=>x.id===id); if(!o) return NextResponse.json({error:'Not found'},{status:404}); const cust=db.users.find(u=>u.id===o.userId);
 if(action==='delayed'){o.fulfilmentStatus='Delayed'; if(cust) await sendEmail('delayed',cust.email,{orderId:id});}
 else if(action==='failed'){o.fulfilmentStatus='Failed'; o.paymentStatus='Failed'; if(cust) await sendEmail('failure',cust.email,{orderId:id});}
 else if(action==='refund'){o.fulfilmentStatus='Refunded'; o.paymentStatus='Refunded'; db.refunds.push({id:'ref_'+Date.now(),orderId:id,amount:Number(amount||o.amountUSD),reason:reason||'',createdAt:new Date().toISOString(),createdBy:a.id}); if(cust) await sendEmail('refund',cust.email,{orderId:id,amount:amount||o.amountUSD,reason});}
 else return NextResponse.json({error:'Unknown action'},{status:400});
 o.updatedAt=new Date().toISOString(); await saveDB(db); await audit(a.id,'order_'+action,id); return NextResponse.json({ok:true});}
