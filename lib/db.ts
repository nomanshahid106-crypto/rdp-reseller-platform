
import fs from 'fs'; import path from 'path'; import bcrypt from 'bcryptjs';
import {neon, type NeonQueryFunction} from '@neondatabase/serverless';
import type {DB} from './types'; import {encryptText,uid} from './crypto';
const DIR=path.join(process.cwd(),'data'); const FILE=path.join(DIR,'db.json');
const TMPDIR=path.join('/tmp','rdp-reseller-platform'); const TMPFILE=path.join(TMPDIR,'db.json');
let cache:DB|null=null; let activeFile:string|null=FILE; let memoryOnly=false;
let loadedFrom:string|null=null; let loadedMtimeMs=-1;
function tryRead(p:string):DB|null{try{return JSON.parse(fs.readFileSync(p,'utf8')) as DB;}catch{return null;}}
function tryWrite(p:string,db:DB):boolean{try{fs.mkdirSync(path.dirname(p),{recursive:true}); fs.writeFileSync(p,JSON.stringify(db,null,2)); return true;}catch{return false;}}
function mtimeOf(p:string):number{try{return fs.statSync(p).mtimeMs;}catch{return -1;}}
// The freshest on-disk copy wins: another process/instance may have written
// since this process loaded its in-memory cache.
function freshestFile():{path:string,mtimeMs:number}|null{let best:{path:string,mtimeMs:number}|null=null; for(const p of [FILE,TMPFILE]){const m=mtimeOf(p); if(m>=0&&(!best||m>best.mtimeMs)) best={path:p,mtimeMs:m};} return best;}
function noteLoaded(p:string){loadedFrom=p; loadedMtimeMs=mtimeOf(p); if(loadedMtimeMs>=0) activeFile=p;}
function seed():DB{
 const now=new Date().toISOString();
 const admin={id:'user_admin',name:'Admin',email:'admin@rdp.local',passwordHash:bcrypt.hashSync('Admin@12345',10),role:'admin' as const,status:'active' as const,emailVerified:true,createdAt:now,updatedAt:now};
 const demo={id:'user_demo',name:'Demo Customer',email:'demo@rdp.local',passwordHash:bcrypt.hashSync('Demo@12345',10),role:'customer' as const,status:'active' as const,emailVerified:true,createdAt:now,updatedAt:now};
 const pkgs=[
  ['pkg1','Starter RDP — US','Demo package. Entry Windows RDP for everyday tasks.','United States','Windows Server 2022','2 GB','2 vCPU','40 GB SSD',30,11.99],
  ['pkg2','Standard RDP — US','Demo package. More RAM for multitasking.','United States','Windows Server 2022','4 GB','2 vCPU','60 GB SSD',30,19.99],
  ['pkg3','Performance RDP — Germany','Demo package. EU location, higher performance.','Germany','Windows Server 2022','8 GB','4 vCPU','100 GB SSD',30,34.99],
  ['pkg4','Pro RDP — UK','Demo package. UK location for business use.','United Kingdom','Windows 11 Pro','8 GB','4 vCPU','120 GB SSD',30,39.99],
  ['pkg5','Budget RDP — Netherlands','Demo package. Affordable EU RDP.','Netherlands','Windows Server 2019','1 GB','1 vCPU','30 GB SSD',30,8.99],
  ['pkg6','Premium RDP — Singapore','Demo package. Asia location, premium specs.','Singapore','Windows Server 2022','16 GB','6 vCPU','200 GB SSD',30,59.99],
 ].map(a=>({id:a[0] as string,name:a[1] as string,description:a[2] as string,location:a[3] as string,os:a[4] as string,ram:a[5] as string,cpu:a[6] as string,storage:a[7] as string,durationDays:a[8] as number,priceUSD:a[9] as number,isActive:true,isDemo:true,createdAt:now,updatedAt:now}));
 const sup=[{id:'sup1',name:'Demo Supplier A',website:'https://example.com',contact:'sales@example.com',notes:'Demo supplier — replace with real supplier',createdAt:now},{id:'sup2',name:'Demo Supplier B',website:'https://example.org',contact:'support@example.org',notes:'Demo supplier B',createdAt:now}];
 const exp=new Date(Date.now()+25*864e5).toISOString();
 const orders=[
  {id:'ORD-DEMO-001',userId:demo.id,packageId:'pkg1',amountUSD:11.99,paymentStatus:'Payment Verified' as const,fulfilmentStatus:'Delivered' as const,createdAt:now,updatedAt:now,expiryDate:exp},
  {id:'ORD-DEMO-002',userId:demo.id,packageId:'pkg2',amountUSD:19.99,paymentStatus:'Payment Verified' as const,fulfilmentStatus:'Processing' as const,createdAt:now,updatedAt:now,expiryDate:null},
  {id:'ORD-DEMO-003',userId:demo.id,packageId:'pkg3',amountUSD:34.99,paymentStatus:'Payment Verified' as const,fulfilmentStatus:'Delayed' as const,createdAt:now,updatedAt:now,expiryDate:null},
  {id:'ORD-DEMO-004',userId:demo.id,packageId:'pkg1',amountUSD:11.99,paymentStatus:'Awaiting Payment' as const,fulfilmentStatus:'Pending' as const,createdAt:now,updatedAt:now,expiryDate:null},
 ];
 const payments=[{id:'pay1',orderId:'ORD-DEMO-001',userId:demo.id,provider:'sandbox',transactionId:'sandbox_demo_txn_001',amount:11.99,currency:'USD',status:'Payment Verified',gatewayFee:0.66,createdAt:now},{id:'pay2',orderId:'ORD-DEMO-002',userId:demo.id,provider:'sandbox',transactionId:'sandbox_demo_txn_002',amount:19.99,currency:'USD',status:'Payment Verified',gatewayFee:0.90,createdAt:now},{id:'pay3',orderId:'ORD-DEMO-003',userId:demo.id,provider:'sandbox',transactionId:'sandbox_demo_txn_003',amount:34.99,currency:'USD',status:'Payment Verified',gatewayFee:1.35,createdAt:now}];
 const ful=[{id:'ful1',orderId:'ORD-DEMO-001',supplierId:'sup1',supplierName:'Demo Supplier A',supplierOrderRef:'SUP-DEMO-001',host:'203.0.113.10',username:'Administrator',passwordEnc:encryptText('DemoRDP@123'),port:3389,location:'United States',os:'Windows Server 2022',supplierCostUSD:7.20,expiryDate:exp,internalNotes:'Demo fulfilment (TEST-NET IP)',deliveredAt:now,deliveredBy:admin.id,createdAt:now}];
 return {users:[admin,demo],packages:pkgs,orders,payments,suppliers:sup,fulfilments:ful,refunds:[],emailLogs:[],auditLogs:[],supportRequests:[],passwordResetTokens:[]};
}
// ---- File store (local dev fallback, used only when DATABASE_URL is unset) ----
function getFileDB():DB{
 if(!memoryOnly){
  const fresh=freshestFile();
  if(fresh&&(cache===null||fresh.path!==loadedFrom||fresh.mtimeMs!==loadedMtimeMs)){
   const disk=tryRead(fresh.path);
   if(disk){cache=disk; noteLoaded(fresh.path); return cache;}
  }
 }
 if(cache) return cache;
 cache=seed(); saveFileDB(cache); return cache;
}
function saveFileDB(db:DB){cache=db; if(memoryOnly) return; if(activeFile && tryWrite(activeFile,db)){noteLoaded(activeFile); return;} // primary path failed (e.g. Vercel read-only FS) — fall back to /tmp, then memory-only
 if(tryWrite(TMPFILE,db)){activeFile=TMPFILE; noteLoaded(TMPFILE); return;} memoryOnly=true; activeFile=null;}

// ---- Postgres store (Neon) ----
// When DATABASE_URL is set, the whole DB document lives in a single-row table
// `app_state` (id=1, doc jsonb). Every getDB() reads the current row (no
// in-memory caching — that staleness hid admin changes from the public site),
// and every saveDB() writes the whole document in one atomic upsert, so all
// serverless instances/processes sharing the database see the same state.
const DATABASE_URL=process.env.DATABASE_URL;
let sql:NeonQueryFunction<false,false>|null=null;
let pgInit:Promise<void>|null=null;
function pg():NeonQueryFunction<false,false>{ if(!sql) sql=neon(DATABASE_URL as string); return sql; }
function ensurePg():Promise<void>{
 if(pgInit) return pgInit;
 pgInit=(async()=>{
  const q=pg();
  const init=async()=>{
   await q`CREATE TABLE IF NOT EXISTS app_state (id int PRIMARY KEY, doc jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
   const rows=await q`SELECT id FROM app_state WHERE id=1`;
   if(!rows||rows.length===0){
    // ON CONFLICT DO NOTHING: if another instance seeds first, its row wins.
    await q`INSERT INTO app_state (id,doc) VALUES (1,${JSON.stringify(seed())}::jsonb) ON CONFLICT (id) DO NOTHING`;
   }
  };
  // Retry once: concurrent first-time inits on a fresh database can race
  // CREATE TABLE in Postgres; by the retry the table exists and init is a no-op.
  try{ await init(); }catch{ await new Promise(r=>setTimeout(r,250)); await init(); }
 })();
 // A failed init (e.g. transient network error) must not poison later calls.
 pgInit.catch(()=>{pgInit=null;});
 return pgInit;
}
export async function getDB():Promise<DB>{
 if(DATABASE_URL){
  await ensurePg();
  const rows=await pg()`SELECT doc FROM app_state WHERE id=1`;
  return rows[0].doc as DB;
 }
 return getFileDB();
}
export async function saveDB(db:DB):Promise<void>{
 if(DATABASE_URL){
  await ensurePg();
  await pg()`INSERT INTO app_state (id,doc,updated_at) VALUES (1,${JSON.stringify(db)}::jsonb,now()) ON CONFLICT (id) DO UPDATE SET doc=EXCLUDED.doc, updated_at=now()`;
  return;
 }
 saveFileDB(db);
}
export async function audit(actorId:string,action:string,detail:string){const db=await getDB(); db.auditLogs.push({id:uid('aud_'),actorId,action,detail,createdAt:new Date().toISOString()}); await saveDB(db);}
export {uid};
