import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDB, saveDB, audit } from '@/lib/db';
import { uid } from '@/lib/crypto';
import { getCurrentUser, rateLimit } from '@/lib/auth';
import { sendEmail } from '@/lib/email';
import { publicTicket, ticketMessages, notifyAdmin } from '@/lib/tickets';

const Reply = z.object({ body: z.string().trim().min(1).max(5000) });

// Reply on a ticket. Owner customer or admin only (404 otherwise).
// Closed tickets accept no replies — the customer opens a new ticket, and
// admin reopens via the status changer first if needed.
// Flow helpers: an admin reply moves Open -> In Progress; a customer reply
// on a Resolved ticket reopens it to In Progress ("still not fixed").
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!rateLimit('ticket-reply:' + u.id, 30, 60000)) return NextResponse.json({ error: 'Too many replies, please wait a minute' }, { status: 429 });
  const { id } = await params;
  const b = Reply.safeParse(await req.json().catch(() => null));
  if (!b.success) return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 });
  const db = await getDB();
  const t = db.tickets.find(x => x.id === id);
  if (!t || (u.role !== 'admin' && t.customerId !== u.id)) {
    return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
  }
  if (t.status === 'Closed') {
    return NextResponse.json({ error: 'This ticket is closed. Please open a new ticket if you still need help.' }, { status: 409 });
  }
  const now = new Date().toISOString();
  const msg = {
    id: uid('tmsg_'), ticketId: t.id, authorId: u.id,
    authorRole: u.role === 'admin' ? 'admin' as const : 'customer' as const,
    body: b.data.body, createdAt: now,
  };
  db.ticketMessages.push(msg);
  t.lastReplyBy = msg.authorRole;
  t.updatedAt = now;
  if (msg.authorRole === 'admin') {
    t.customerUnread = true;
    t.adminUnread = false;
    if (t.status === 'Open') t.status = 'In Progress';
  } else {
    t.adminUnread = true;
    t.customerUnread = false;
    if (t.status === 'Resolved') t.status = 'In Progress';
  }
  await saveDB(db);
  const customer = db.users.find(x => x.id === t.customerId);
  if (msg.authorRole === 'admin') {
    if (customer) await sendEmail('ticketAdminReply', customer.email, { name: customer.name, ticketId: t.id, subject: t.subject });
  } else {
    await notifyAdmin(db, 'ticketCustomerReply', { ticketId: t.id, subject: t.subject, customerName: u.name, customerEmail: u.email });
  }
  // Audit records the event only, never the message body.
  await audit(u.id, 'ticket_reply', `${t.id} (${msg.authorRole})`);
  return NextResponse.json({ ticket: publicTicket(db, t, u), messages: ticketMessages(db, t.id) }, { status: 201 });
}
