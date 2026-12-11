
import fs from 'fs'; import path from 'path'; import bcrypt from 'bcryptjs';
import {neon, type NeonQueryFunction} from '@neondatabase/serverless';
import type {DB} from './types'; import {uid} from './crypto';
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
// Clean-slate seed: ONLY the admin account exists. No demo customer, no demo
// packages/suppliers/orders — the owner enters real data himself.
const CLEAN_SLATE=1;
function seed():DB{
 const now=new Date().toISOString();
 const admin={id:'user_admin',name:'Admin',email:'admin@rdp.local',passwordHash:bcrypt.hashSync('Admin@12345',10),role:'admin' as const,status:'active' as const,emailVerified:true,createdAt:now,updatedAt:now};
 return {meta:{cleanSlate:CLEAN_SLATE},users:[admin],packages:[],orders:[],payments:[],suppliers:[],fulfilments:[],refunds:[],emailLogs:[],auditLogs:[{id:uid('aud_'),actorId:admin.id,action:'clean_slate_reset',detail:'Database initialised as a clean slate (all demo data removed).',createdAt:now}],supportRequests:[],passwordResetTokens:[],tickets:[],ticketMessages:[]};
}
// One-time reset guard: documents stored before the demo data was removed do
// not carry meta.cleanSlate. The first load that sees such a document must
// replace it wholesale with the clean seed and persist the replacement, so an
// already-seeded live database is wiped exactly once. Documents created after
// the reset carry the marker forward through every saveDB (the whole document
// is written each time), so later loads pass through untouched.
function applyCleanSlate(db:DB):{db:DB,reset:boolean}{
 if(db&&db.meta&&db.meta.cleanSlate===CLEAN_SLATE) return {db,reset:false};
 return {db:seed(),reset:true};
}
// Collections added after launch (support tickets) may be missing from an
// already-stored live document. Default them to [] on load and on save so
// existing data is untouched and the new collections are carried forward.
function normalize(db:DB):DB{
 if(!Array.isArray(db.tickets)) db.tickets=[];
 if(!Array.isArray(db.ticketMessages)) db.ticketMessages=[];
 return db;
}
// ---- File store (local dev fallback, used only when DATABASE_URL is unset) ----
function getFileDB():DB{
 if(!memoryOnly){
  const fresh=freshestFile();
  if(fresh&&(cache===null||fresh.path!==loadedFrom||fresh.mtimeMs!==loadedMtimeMs)){
   const disk=tryRead(fresh.path);
   if(disk){const r=applyCleanSlate(disk); cache=normalize(r.db); if(r.reset){saveFileDB(cache);}else{noteLoaded(fresh.path);} return cache;}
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
  const r=applyCleanSlate(rows[0].doc as DB); normalize(r.db);
  if(r.reset){ await saveDB(r.db); }
  return r.db;
 }
 return getFileDB();
}
export async function saveDB(db:DB):Promise<void>{
 normalize(db);
 if(DATABASE_URL){
  await ensurePg();
  await pg()`INSERT INTO app_state (id,doc,updated_at) VALUES (1,${JSON.stringify(db)}::jsonb,now()) ON CONFLICT (id) DO UPDATE SET doc=EXCLUDED.doc, updated_at=now()`;
  return;
 }
 saveFileDB(db);
}
export async function audit(actorId:string,action:string,detail:string){const db=await getDB(); db.auditLogs.push({id:uid('aud_'),actorId,action,detail,createdAt:new Date().toISOString()}); await saveDB(db);}
export {uid};
