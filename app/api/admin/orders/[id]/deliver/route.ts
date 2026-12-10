
import {NextResponse} from 'next/server'; import {requireAdmin} from '@/lib/auth'; import {getDB,saveDB,audit} from '@/lib/db'; import {encryptText,uid} from '@/lib/crypto'; import {sendEmail} from '@/lib/email'; import {z} from 'zod';

/* Simplified delivery: only the RDP ID (IP/hostname), username and password are
   required. Everything else is optional — when omitted, the server fills the
   same defaults the admin form shows (port 3389, location/OS from the ordered
   package, expiry = purchase date + package duration, supplier cost 0). */
const S=z.object({
  host:z.string().trim().min(1).optional(),
  ipAddress:z.string().trim().min(1).optional(),
  rdpId:z.string().trim().min(1).optional(),
  username:z.string().trim().min(1),
  password:z.string().min(1),
  port:z.coerce.number().int().min(1).max(65535).optional(),
  location:z.string().trim().optional(),
  os:z.string().trim().optional(),
  expiryDate:z.string().trim().optional(),
  supplierName:z.string().trim().optional(),
  supplierId:z.string().nullable().optional(),
  supplierOrderRef:z.string().trim().optional(),
  supplierCostUSD:z.coerce.number().min(0).optional(),
  internalNotes:z.string().optional(),
});

export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
  const a=await requireAdmin(); if(!a) return NextResponse.json({error:'Forbidden'},{status:403});
  const {id}=await params;
  const b=S.safeParse(await req.json().catch(()=>null));
  if(!b.success) return NextResponse.json({error:'RDP ID, username and password are required'},{status:400});
  const d=b.data;
  const host=(d.host||d.ipAddress||d.rdpId||'').trim();
  if(!host) return NextResponse.json({error:'RDP ID (IP address / hostname) is required'},{status:400});

  const db=await getDB(); const o=db.orders.find(x=>x.id===id); if(!o) return NextResponse.json({error:'Not found'},{status:404});
  const pkg=db.packages.find(p=>p.id===o.packageId);

  const expiryIso=(()=>{ 
    if(d.expiryDate){const t=new Date(d.expiryDate); if(!isNaN(t.getTime())) return t.toISOString();}
    const base=new Date(o.createdAt); base.setDate(base.getDate()+(pkg?.durationDays||30)); return base.toISOString();
  })();

  const f={
    id:uid('ful_'),orderId:id,
    supplierId:d.supplierId||null,
    supplierName:d.supplierName||'',
    supplierOrderRef:d.supplierOrderRef||'',
    host,
    username:d.username,
    passwordEnc:encryptText(d.password),
    port:d.port||3389,
    location:d.location||pkg?.location||'',
    os:d.os||pkg?.os||'',
    supplierCostUSD:d.supplierCostUSD??0,
    expiryDate:expiryIso,
    internalNotes:d.internalNotes||'',
    deliveredAt:new Date().toISOString(),deliveredBy:a.id,createdAt:new Date().toISOString(),
  };
  db.fulfilments=db.fulfilments.filter(x=>x.orderId!==id);
  db.fulfilments.push(f);
  o.fulfilmentStatus='Delivered'; o.expiryDate=f.expiryDate; o.updatedAt=new Date().toISOString();
  await saveDB(db); await audit(a.id,'deliver',id);
  const cust=db.users.find(u=>u.id===o.userId); if(cust) await sendEmail('delivery',cust.email,{orderId:id});
  return NextResponse.json({ok:true});
}
