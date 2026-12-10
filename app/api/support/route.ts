
import {NextResponse} from 'next/server'; import {z} from 'zod'; import {getDB,saveDB} from '@/lib/db'; import {uid} from '@/lib/crypto'; import {getCurrentUser} from '@/lib/auth';
const S=z.object({name:z.string().min(1),email:z.string().email(),subject:z.string().min(1),message:z.string().min(3)});
export async function POST(req:Request){const b=S.safeParse(await req.json()); if(!b.success) return NextResponse.json({error:'Invalid'},{status:400}); const u=await getCurrentUser(); const db=await getDB(); db.supportRequests.push({id:uid('sup_req_'),userId:u?.id||null,...b.data,status:'open',createdAt:new Date().toISOString()}); await saveDB(db); return NextResponse.json({ok:true});}
export async function GET(){const u=await getCurrentUser(); if(!u) return NextResponse.json({error:'Unauthorized'},{status:401}); return NextResponse.json({requests:(await getDB()).supportRequests.filter(r=>r.userId===u.id)});}
