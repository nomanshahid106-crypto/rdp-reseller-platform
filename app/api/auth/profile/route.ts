
import {NextResponse} from 'next/server'; import {getCurrentUser} from '@/lib/auth'; import {getDB,saveDB} from '@/lib/db';
export async function PATCH(req:Request){const u=await getCurrentUser(); if(!u) return NextResponse.json({error:'Unauthorized'},{status:401}); const {name}=await req.json(); const db=await getDB(); const me=db.users.find(x=>x.id===u.id)!; if(name) me.name=name; me.updatedAt=new Date().toISOString(); await saveDB(db); return NextResponse.json({ok:true});}
