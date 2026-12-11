import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDB, saveDB, audit } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { sendEmail } from '@/lib/email';
import { TICKET_PRIORITIES, TICKET_STATUSES, publicTicket, ticketMessages } from '@/lib/tickets';

// Ticket detail. Owner customer or admin only — anyone else gets 404 so
// ticket existence is not leaked. Viewing marks the ticket read for the viewer.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const db = await getDB();
  const t = db.tickets.find(x => x.id === id);
  if (!t || (u.role !== 'admin' && t.customerId !== u.id)) {
    return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
  }
  const wasUnread = u.role === 'admin' ? t.adminUnread : t.customerUnread;
  if (u.role === 'admin') t.adminUnread = false; else t.customerUnread = false;
  if (wasUnread) await saveDB(db);
  const order = t.relatedOrderId ? db.orders.find(o => o.id === t.relatedOrderId) : null;
  return NextResponse.json({
    ticket: publicTicket(db, t, u),
    messages: ticketMessages(db, t.id),
    relatedOrder: order
      ? { id: order.id, amountUSD: order.amountUSD, paymentStatus: order.paymentStatus, fulfilmentStatus: order.fulfilmentStatus, createdAt: order.createdAt }
      : null,
  });
}

const Patch = z.object({
  status: z.enum(TICKET_STATUSES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
}).refine(d => d.status || d.priority, { message: 'Nothing to update' });

// Admin-only: change status and/or priority.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (u.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const b = Patch.safeParse(await req.json().catch(() => null));
  if (!b.success) return NextResponse.json({ error: 'Invalid status or priority' }, { status: 400 });
  const db = await getDB();
  const t = db.tickets.find(x => x.id === id);
  if (!t) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
  const changes: string[] = [];
  if (b.data.status && b.data.status !== t.status) { changes.push(`status ${t.status} -> ${b.data.status}`); t.status = b.data.status; }
  if (b.data.priority && b.data.priority !== t.priority) { changes.push(`priority ${t.priority} -> ${b.data.priority}`); t.priority = b.data.priority; }
  if (changes.length === 0) return NextResponse.json({ ticket: publicTicket(db, t, u) });
  t.updatedAt = new Date().toISOString();
  t.customerUnread = true;
  await saveDB(db);
  const customer = db.users.find(x => x.id === t.customerId);
  if (customer && b.data.status && (b.data.status === 'Resolved' || b.data.status === 'Closed')) {
    await sendEmail('ticketStatus', customer.email, { name: customer.name, ticketId: t.id, subject: t.subject, status: t.status });
  }
  await audit(u.id, 'ticket_updated', `${t.id}: ${changes.join(', ')}`);
  return NextResponse.json({ ticket: publicTicket(db, t, u) });
}
