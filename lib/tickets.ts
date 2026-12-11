import type { DB, Ticket, TicketMessage, User } from './types';
import { sendEmail } from './email';

export const TICKET_CATEGORIES = ['RDP Not Working', 'Payment Issue', 'Billing', 'Account', 'Other'] as const;
export const TICKET_PRIORITIES = ['Low', 'Normal', 'High'] as const;
export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'] as const;

// Human-readable ticket id, e.g. TKT-MXIL6INM (same style as ORD- ids).
export function newTicketId(db: DB): string {
  let id = '';
  do {
    id = 'TKT-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
  } while (db.tickets.some(t => t.id === id));
  return id;
}

// Shape sent to the client: ticket + customer identity + per-viewer unread.
export function publicTicket(db: DB, t: Ticket, viewer: User) {
  const customer = db.users.find(u => u.id === t.customerId);
  return {
    ...t,
    customerName: customer?.name || 'Unknown customer',
    customerEmail: customer?.email || '',
    messageCount: db.ticketMessages.filter(m => m.ticketId === t.id).length,
    unread: viewer.role === 'admin' ? t.adminUnread : t.customerUnread,
    needsReply: t.lastReplyBy === 'customer' && t.status !== 'Closed' && t.status !== 'Resolved',
  };
}

export function ticketMessages(db: DB, ticketId: string): TicketMessage[] {
  return db.ticketMessages
    .filter(m => m.ticketId === ticketId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

// Where admin ticket notifications go: ADMIN_EMAIL env if set, otherwise the
// (first) admin account's email. Without SMTP the email system logs instead
// of sending, same as every other template.
export function adminNotifyEmail(db: DB): string | null {
  if (process.env.ADMIN_EMAIL) return process.env.ADMIN_EMAIL;
  return db.users.find(u => u.role === 'admin')?.email || null;
}

export async function notifyAdmin(db: DB, template: string, data: any) {
  const to = adminNotifyEmail(db);
  if (!to) { console.log('[email] no admin email configured, skipped', template, data?.ticketId); return; }
  await sendEmail(template, to, data);
}
