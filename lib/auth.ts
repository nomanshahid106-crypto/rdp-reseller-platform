
import {SignJWT,jwtVerify} from 'jose'; import {cookies} from 'next/headers'; import {getDB} from './db'; import type {User} from './types';
const secret=new TextEncoder().encode(process.env.JWT_SECRET||'dev-jwt-secret-change-in-production-32chars');
export async function createSession(u:User){const t=await new SignJWT({sub:u.id,role:u.role,email:u.email}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('7d').sign(secret); const c=await cookies(); c.set('session',t,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:60*60*24*7});}
export async function clearSession(){const c=await cookies(); c.delete('session');}
export async function getCurrentUser():Promise<User|null>{try{const c=await cookies(); const t=c.get('session')?.value; if(!t) return null; const {payload}=await jwtVerify(t,secret); const u=(await getDB()).users.find(x=>x.id===payload.sub); return u&&u.status==='active'?u:null;}catch{return null;}}
export async function requireAdmin(){const u=await getCurrentUser(); return u&&u.role==='admin'?u:null;}
const hits=new Map<string,number[]>();
export function rateLimit(key:string,limit=20,win=60000){const now=Date.now(); const arr=(hits.get(key)||[]).filter(t=>now-t<win); arr.push(now); hits.set(key,arr); return arr.length<=limit;}
