"use client";
import { useState } from 'react';

export const CATEGORIES = ['RDP Not Working', 'Payment Issue', 'Billing', 'Account', 'Other'];
export const PRIORITIES = ['Low', 'Normal', 'High'];
export const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

export function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) +
    ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function TicketStatusBadge({ s }: { s: string }) {
  const c = s === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : s === 'In Progress' ? 'bg-amber-50 text-amber-700 border-amber-200'
    : s === 'Closed' ? 'bg-slate-100 text-slate-500 border-slate-200'
    : 'bg-blue-50 text-brand border-blue-200';
  return <span className={`inline-block px-2.5 py-[3px] rounded-full border text-xs font-medium whitespace-nowrap ${c}`}>{s}</span>;
}

export function PriorityBadge({ p }: { p: string }) {
  const c = p === 'High' ? 'bg-red-50 text-red-600 border-red-200'
    : p === 'Low' ? 'bg-slate-100 text-slate-500 border-slate-200'
    : 'bg-blue-50 text-brand border-blue-200';
  return <span className={`inline-block px-2.5 py-[3px] rounded-full border text-xs font-medium whitespace-nowrap ${c}`}>{p}</span>;
}

export function NeedsReplyBadge() {
  return <span className="inline-block px-2.5 py-[3px] rounded-full border text-xs font-semibold bg-amber-100 text-amber-800 border-amber-300 whitespace-nowrap">Needs reply</span>;
}

export function UnreadDot() {
  return <span className="inline-block w-2.5 h-2.5 rounded-full bg-brand shrink-0" title="Unread" aria-label="Unread" />;
}

/* Conversation thread: support messages on the left (navy label),
   customer messages on the right (blue bubble) — same for both sides,
   so both parties read the identical conversation. */
export function TicketThread({ messages, customerName }: { messages: any[]; customerName: string }) {
  return (
    <div className="space-y-4">
      {messages.map(m => {
        const isAdmin = m.authorRole === 'admin';
        return (
          <div key={m.id} className={`flex ${isAdmin ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[92%] sm:max-w-[78%] rounded-xl px-4 py-3 ${isAdmin ? 'bg-white border border-line' : 'bg-[#e8f2fd] border border-blue-100'}`}>
              <p className="text-xs font-semibold text-ink">
                {isAdmin ? 'Support Team' : customerName}
                <span className="ml-2 font-normal text-slate-400">{fmtDateTime(m.createdAt)}</span>
              </p>
              <p className="text-[15px] text-slate-700 leading-relaxed mt-1.5 whitespace-pre-wrap break-words">{m.body}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ReplyBox({ ticketId, closed, onReplied }: {
  ticketId: string;
  closed: boolean;
  onReplied: (data: any) => void;
}) {
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (closed) {
    return (
      <div className="card px-5 py-4 text-[15px] text-slate-600">
        This ticket is <strong className="text-ink">Closed</strong>, so replies are disabled.
        If you still need help, please open a new complaint.
      </div>
    );
  }

  async function submit(e: any) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true); setError('');
    try {
      const r = await fetch(`/api/tickets/${ticketId}/messages`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error || 'Could not send reply'); return; }
      setBody('');
      onReplied(d);
    } catch {
      setError('Could not send reply. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card p-5">
      <label className="block text-sm font-medium text-ink mb-1.5" htmlFor="ticket-reply">Reply</label>
      <textarea
        id="ticket-reply" className="input" rows={4} value={body}
        onChange={e => setBody(e.target.value)}
        placeholder="Type your message…"
      />
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
      <div className="mt-3 flex justify-end">
        <button className="btn-primary" disabled={busy || !body.trim()}>{busy ? 'Sending…' : 'Send Reply'}</button>
      </div>
    </form>
  );
}
