
import nodemailer from 'nodemailer'; import {getDB,saveDB} from './db'; import {uid} from './crypto';
const templates:Record<string,(d:any)=>{subject:string;body:string}>={
 registration:d=>({subject:'Welcome — account created',body:`Hello ${d.name}, your account has been created.`}),
 verification:d=>({subject:'Verify your email',body:`Hello ${d.name}, verify your email with token: ${d.token} (dev: also logged).`}),
 passwordReset:d=>({subject:'Password reset',body:`Reset your password: ${process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000'}/reset-password?token=${d.token}`}),
 paymentConfirmation:d=>({subject:'Payment confirmed',body:`Payment confirmed for order ${d.orderId}. Amount $${d.amount}.`}),
 orderProcessing:d=>({subject:'Your RDP is being prepared',body:`Your payment has been confirmed. We are preparing your RDP. Estimated delivery time: 30 minutes to 1 hour. Order ${d.orderId}.`}),
 delayed:d=>({subject:'Your RDP order is delayed',body:`Your RDP is taking longer than expected. Our team is working on your order. Thank you for your patience. Order ${d.orderId}.`}),
 delivery:d=>({subject:'Your RDP has been delivered',body:`Your RDP order has been delivered successfully. Please log in to your account to view your RDP connection details. Order ${d.orderId}.`}),
 failure:d=>({subject:'Order update — action needed',body:`Your order ${d.orderId} could not be completed. Please contact support.`}),
 refund:d=>({subject:'Refund confirmation',body:`A refund of $${d.amount} for order ${d.orderId} has been recorded. Reason: ${d.reason||''}`}),
 expiryReminder:d=>({subject:'RDP expiry reminder',body:`Your RDP for order ${d.orderId} expires on ${d.expiryDate}.`}),
 // Support tickets — bodies deliberately carry no message text (a customer
 // might paste credentials into a complaint); they link to the ticket instead.
 ticketCreated:d=>({subject:`New support ticket ${d.ticketId}: ${d.subject}`,body:`A new ${d.priority} priority ticket (${d.category}) was opened by ${d.customerName} (${d.customerEmail}). Ticket ${d.ticketId}: "${d.subject}". Open it in the admin panel: ${process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000'}/admin/support/${d.ticketId}`}),
 ticketCustomerReply:d=>({subject:`Customer replied on ticket ${d.ticketId}`,body:`${d.customerName} (${d.customerEmail}) replied on ticket ${d.ticketId}: "${d.subject}". Open it in the admin panel: ${process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000'}/admin/support/${d.ticketId}`}),
 ticketAdminReply:d=>({subject:`Support replied to your ticket ${d.ticketId}`,body:`Hello ${d.name}, our support team replied to your ticket ${d.ticketId}: "${d.subject}". Please log in to your account to read the reply: ${process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000'}/dashboard/support/${d.ticketId}`}),
 ticketStatus:d=>({subject:`Your ticket ${d.ticketId} is ${d.status}`,body:`Hello ${d.name}, your support ticket ${d.ticketId}: "${d.subject}" has been marked ${d.status}. Please log in to your account to view it: ${process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000'}/dashboard/support/${d.ticketId}`}),
};
export async function sendEmail(template:string,to:string,data:any={}){const fn=templates[template]||templates.registration; const {subject,body}=fn(data); const db=await getDB(); db.emailLogs.push({id:uid('em_'),to,subject,template,body,createdAt:new Date().toISOString()}); await saveDB(db); console.log('[email]',template,to,subject);
 if(process.env.SMTP_HOST){try{const tr=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined}); await tr.sendMail({from:process.env.SMTP_FROM||'noreply@example.com',to,subject,text:body});}catch(e){console.error('SMTP failed',e);}}
 return true;}
export const templateNames=Object.keys(templates);
