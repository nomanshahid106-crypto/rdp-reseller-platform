
import crypto from 'crypto';
function key():Buffer{const k=process.env.ENCRYPTION_KEY||''; if(/^[0-9a-fA-F]{64}$/.test(k)) return Buffer.from(k,'hex'); if(k){try{const b=Buffer.from(k,'base64'); if(b.length===32) return b;}catch{}} return crypto.createHash('sha256').update('dev-fallback-encryption-key-change-in-production').digest();}
export function encryptText(plain:string):string{const iv=crypto.randomBytes(12);const c=crypto.createCipheriv('aes-256-gcm',key(),iv);const enc=Buffer.concat([c.update(plain,'utf8'),c.final()]);const tag=c.getAuthTag();return [iv.toString('base64'),tag.toString('base64'),enc.toString('base64')].join(':');}
export function decryptText(data:string):string{try{const [iv,tag,enc]=data.split(':');const d=crypto.createDecipheriv('aes-256-gcm',key(),Buffer.from(iv,'base64'));d.setAuthTag(Buffer.from(tag,'base64'));return Buffer.concat([d.update(Buffer.from(enc,'base64')),d.final()]).toString('utf8');}catch{return '';}}
export function uid(p=''){return p+ crypto.randomBytes(8).toString('hex');}
export function token(){return crypto.randomBytes(32).toString('hex');}
