export type Role='customer'|'admin';
export interface User{id:string;name:string;email:string;passwordHash:string;role:Role;status:'active'|'suspended';emailVerified:boolean;createdAt:string;updatedAt:string}
export interface Pkg{id:string;name:string;description?:string;location:string;os:string;ram:string;cpu:string;storage:string;durationDays:number;priceUSD:number;isActive:boolean;isDemo:boolean;createdAt:string;updatedAt:string}
export type PayStatus='Awaiting Payment'|'Payment Verified'|'Failed'|'Refunded';
export type FulStatus='Processing'|'Delayed'|'Delivered'|'Failed'|'Refunded'|'Pending';
export interface Order{id:string;userId:string;packageId:string;amountUSD:number;paymentStatus:PayStatus;fulfilmentStatus:FulStatus;createdAt:string;updatedAt:string;expiryDate?:string|null}
export interface Payment{id:string;orderId:string;userId:string;provider:string;transactionId:string;amount:number;currency:string;status:string;gatewayFee:number;createdAt:string}
export interface Supplier{id:string;name:string;website:string;contact:string;notes:string;createdAt:string}
export interface Fulfilment{id:string;orderId:string;supplierId?:string|null;supplierName:string;supplierOrderRef:string;host:string;username:string;passwordEnc:string;port:number;location:string;os:string;supplierCostUSD:number;expiryDate:string;internalNotes:string;deliveredAt?:string|null;deliveredBy?:string|null;createdAt:string}
export interface Refund{id:string;orderId:string;amount:number;reason:string;createdAt:string;createdBy:string}
export interface EmailLog{id:string;to:string;subject:string;template:string;body:string;createdAt:string}
export interface AuditLog{id:string;actorId:string;action:string;detail:string;createdAt:string}
export interface SupportReq{id:string;userId?:string|null;name:string;email:string;subject:string;message:string;status:string;createdAt:string}
export interface ResetToken{id:string;userId:string;token:string;expiresAt:string;used:boolean;createdAt:string}
// Support tickets (complaints). Collections were added after launch, so a
// stored document may not have them yet — lib/db.ts normalises missing
// collections to [] on every load/save.
export type TicketStatus='Open'|'In Progress'|'Resolved'|'Closed';
export type TicketCategory='RDP Not Working'|'Payment Issue'|'Billing'|'Account'|'Other';
export type TicketPriority='Low'|'Normal'|'High';
export interface Ticket{id:string;customerId:string;subject:string;category:TicketCategory;priority:TicketPriority;relatedOrderId?:string|null;status:TicketStatus;lastReplyBy:'customer'|'admin';customerUnread:boolean;adminUnread:boolean;createdAt:string;updatedAt:string}
export interface TicketMessage{id:string;ticketId:string;authorId:string;authorRole:'customer'|'admin';body:string;createdAt:string}
export interface DB{meta?:{cleanSlate?:number};users:User[];packages:Pkg[];orders:Order[];payments:Payment[];suppliers:Supplier[];fulfilments:Fulfilment[];refunds:Refund[];emailLogs:EmailLog[];auditLogs:AuditLog[];supportRequests:SupportReq[];passwordResetTokens:ResetToken[];tickets:Ticket[];ticketMessages:TicketMessage[]}
