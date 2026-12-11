import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDB, saveDB, audit } from '@/lib/db';
import { uid } from '@/lib/crypto';
import { getCurrentUser, rateLimit } from '@/lib/auth';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, newTicketId, publicTicket, notifyAdmin } from '@/lib/tickets';

// List tickets: customers see only their own, admin sees all.
// Newest activity first.
export async function GET() {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = await getDB();
  const visible = u.role === 'admin' ? db.tickets : db.tickets.filter(t => t.customerId === u.id);
  const tickets = [...visible]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(t => publicTicket(db, t, u));
  return NextResponse.json({
    tickets,
    openCount: db.tickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length,
    unreadCount: tickets.filter(t => t.unread).length,
  });
}

const Create = z.object({
  subject: z.string().trim().min(3).max(150),
  category: z.enum(TICKET_CATEGORIES),
  priority: z.enum(TICKET_PRIORITIES).default('Normal'),
  relatedOrderId: z.string().trim().max(64).optional().nullable(),
  message: z.string().trim().min(5).max(5000),
});

// Customers file complaints. Admins manage them from the admin panel.
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (u.role !== 'customer') return NextResponse.json({ error: 'Only customers can open tickets' }, { status: 403 });
  if (!rateLimit('ticket-create:' + u.id, 10, 60000)) return NextResponse.json({ error: 'Too many tickets, please wait a minute' }, { status: 429 });
  const b = Create.safeParse(await req.json().catch(() => null));
  if (!b.success) return NextResponse.json({ error: 'Please fill in the subject, category and a message (at least 5 characters).' }, { status: 400 });
  const db = await getDB();
  // Related order must be the customer's own order.
  let relatedOrderId: string | null = null;
  if (b.data.relatedOrderId) {
    const order = db.orders.find(o => o.id === b.data.relatedOrderId && o.userId === u.id);
    if (!order) return NextResponse.json({ error: 'Related order not found' }, { status: 400 });
    relatedOrderId = order.id;
  }
  const now = new Date().toISOString();
  const ticket = {
    id: newTicketId(db),
    customerId: u.id,
    subject: b.data.subject,
    category: b.data.category,
    priority: b.data.priority,
    relatedOrderId,
    status: 'Open' as const,
    lastReplyBy: 'customer' as const,
    customerUnread: false,
    adminUnread: true,
    createdAt: now,
    updatedAt: now,
  };
  db.tickets.push(ticket);
  db.ticketMessages.push({ id: uid('tmsg_'), ticketId: ticket.id, authorId: u.id, authorRole: 'customer', body: b.data.message, createdAt: now });
  await saveDB(db);
  await notifyAdmin(db, 'ticketCreated', {
    ticketId: ticket.id, subject: ticket.subject, category: ticket.category,
    priority: ticket.priority, customerName: u.name, customerEmail: u.email,
  });
  await audit(u.id, 'ticket_created', `${ticket.id} (${ticket.category}, ${ticket.priority})`);
  return NextResponse.json({ ticket: publicTicket(db, ticket, u) }, { status: 201 });
}
