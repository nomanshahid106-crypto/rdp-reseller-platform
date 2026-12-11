
# RDP Reseller Platform
Next.js 15 / React 19 / TypeScript / Tailwind v4 app. Data layer: Neon Postgres when DATABASE_URL is set, JSON file store for local dev.
Business flow: customer buys package -> sandbox payment verified server-side -> admin manually buys RDP from supplier -> admin enters credentials -> credentials encrypted (AES-256-GCM) -> customer views in dashboard -> delivery email (never contains password).
## Setup
npm install
cp .env.example .env.local  (set JWT_SECRET and a 64-char hex ENCRYPTION_KEY)
npm run dev   -> http://localhost:3000
npm run build
## Login
Admin: admin@rdp.local / Admin@12345
The database starts empty otherwise: no demo customers, packages, suppliers or orders are seeded. Customers create their own accounts via Register; packages and suppliers are added from the admin panel.
## Sandbox payments
Gateway: SANDBOX only by default. Success card: 4242 4242 4242 4242. Decline: 4000 0000 0000 0002. Card numbers never stored. Fee assumption: 3% + $0.30 (configurable GATEWAY_FEE_PERCENT / GATEWAY_FEE_FIXED) — this is an assumption, NOT a confirmed Safepay or Opayo tariff.
## Payment gateways — IMPORTANT
Safepay Express Checkout is implemented (lib/payments/safepay.ts) and activates with PAYMENT_GATEWAY=safepay + keys (see "Safepay setup" below). Sandbox testing needs only a Safepay sandbox account. Going live additionally needs an approved live merchant account: eligibility for a Pakistan-based merchant and for RDP/VPS resale must be confirmed with Safepay first — do not switch SAFEPAY_ENV=production until then. Stripe/Opayo adapters in lib/payments/stubs.ts still throw "not configured" — no fake live success. Missing Safepay keys also error clearly instead of faking success.
## Safepay setup
Flow (Express Checkout): server creates a payment tracker (POST /order/payments/v3/, amount in USD cents) + auth token (POST /client/passport/v1/token), customer pays on Safepay's hosted page (card details never touch this site), and the order is marked Paid + Processing only after server-side confirmation — the signed payment.succeeded webhook and/or a tracker status fetch (GET /reporter/api/v1/payments/{tracker}, state TRACKER_ENDED). The browser redirect alone never marks an order paid. Duplicate webhooks are idempotent; amount/currency mismatches are rejected and audit-logged.
1. Create a sandbox account at https://getsafepay.com (test account), then open the Sandbox Dashboard.
2. Developers -> API keys: copy the public API key -> SAFEPAY_API_KEY, and the secret key -> SAFEPAY_SECRET_KEY.
3. Developers -> Endpoints -> + Add an endpoint: URL https://<your-domain>/api/payments/webhook/safepay, then open its Details, subscribe to the 2.0.0 events payment.succeeded and payment.failed, and copy the endpoint shared secret (View shared secret) -> SAFEPAY_WEBHOOK_SECRET.
4. Set env vars (local .env.local and Vercel): PAYMENT_GATEWAY=safepay, SAFEPAY_API_KEY, SAFEPAY_SECRET_KEY, SAFEPAY_WEBHOOK_SECRET, SAFEPAY_ENV=sandbox, NEXT_PUBLIC_APP_URL=https://<your-domain>. Redeploy/restart.
5. Test: buy a package as a customer, pay on the Safepay hosted page with a test card — success (frictionless): 4456 5300 0000 1005; success (3DS step-up): 4000 0000 0000 2503; failure: 4456 5300 0000 1013. Any future expiry/CVC per Safepay test-card docs. The order should flip to Paid + Processing within seconds (webhook) and appear under Payments > Payments 2.0 in the Safepay dashboard.
Going live later = same steps on the Live Dashboard with live keys + live endpoint secret, and SAFEPAY_ENV=production. No code change.
## Email
SMTP via SMTP_* env (nodemailer). Without SMTP, emails are logged to the emailLogs collection in data/db.json and console.
## Support tickets (complaints)
Customers file complaints from Dashboard -> Support -> New Complaint (subject, category: RDP Not Working / Payment Issue / Billing / Account / Other, priority Low/Normal/High, optional related order, message) and follow the conversation under My Tickets. Admin deals with them under Admin -> Support Tickets (open-count badge in the sidebar): filter by status or "Needs Reply", search by ticket ID / subject / customer, open a ticket to reply, change status or priority, and jump to the related order. Statuses: Open -> In Progress -> Resolved -> Closed. An admin reply moves Open to In Progress; a customer reply on a Resolved ticket reopens it to In Progress; Closed tickets accept no replies (customer opens a new ticket). Customers can only see/reply to their own tickets. Email notifications (log fallback without SMTP): admin is notified on a new ticket and on customer replies (ADMIN_EMAIL env, else the admin account's email); the customer is notified on admin replies and when the ticket is Resolved/Closed. Ticket emails never include the message text. Ticket creation/replies are rate-limited and audit-logged (event only, never the message body).
## Database — Neon setup
The runtime data layer is lib/db.ts. When `DATABASE_URL` is set it stores all data in **Neon Postgres**; when it is unset (local dev) it falls back to a JSON file store at data/db.json (auto-created + seeded, gitignored).

In Postgres mode the whole DB document lives in a single table `app_state` (id=1, doc jsonb) via the `@neondatabase/serverless` driver. Every read fetches the current row and every write is one atomic upsert, so all serverless instances share the same state — packages/orders created in admin are immediately visible on the public site. The full relational schema in prisma/schema.prisma is kept for a future full relational migration; the runtime does not use Prisma.

To set up Neon:
1. Create a project at https://console.neon.tech (free tier is fine).
2. In the project dashboard, copy the **pooled** connection string (the host contains `-pooler`).
3. Set it as `DATABASE_URL` in `.env.local` (local) and in the Vercel project's Environment Variables (production).
4. Redeploy. On the first request the app auto-creates the `app_state` table and seeds the database (admin account only — everything else starts empty) — no manual migration step.

docker-compose.yml still provides a plain local Postgres for anyone who wants to run the SQL locally.
## Architecture
app/ public + dashboard + admin + api routes; lib/db.ts, lib/auth.ts (jose JWT httpOnly cookie, bcryptjs), lib/crypto.ts (AES-256-GCM), lib/email.ts (10 templates), lib/payments/ (SandboxGateway, SafepayGateway + confirm.ts idempotent confirmation, Stripe/Opayo stubs), components/ reusable UI.
Security: zod validation, ownership checks, role checks, in-memory auth rate limiting, audit logs, passwords hashed, RDP passwords encrypted and never logged/emailed. Admin MFA: not built-in — add via IdP/reverse-proxy/TOTP before production (documented limitation).
## Deployment (Vercel)
Push to Git, import in Vercel, set env vars from .env.example — including `DATABASE_URL` (Neon, see "Neon setup" above). Without DATABASE_URL the app falls back to the JSON file store, which is NOT suitable for serverless production persistence.
## Unfinished / stubbed
Live Safepay merchant approval (sandbox integration done — see "Safepay setup"), Stripe/Opayo gateways, real SMTP (needs credentials), built-in admin MFA/TOTP, Prisma runtime (schema only — the runtime data layer is the Neon document store in lib/db.ts).
