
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
Safepay / SagePay (Opayo) eligibility for a Pakistan-based merchant and for RDP/VPS resale is NOT confirmed. Do not enable live payments until the owner provides approved merchant credentials and confirms eligibility. Stripe/Safepay/Opayo adapters in lib/payments/stubs.ts throw "not configured" — no fake live success.
## Email
SMTP via SMTP_* env (nodemailer). Without SMTP, emails are logged to the emailLogs collection in data/db.json and console.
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
app/ public + dashboard + admin + api routes; lib/db.ts, lib/auth.ts (jose JWT httpOnly cookie, bcryptjs), lib/crypto.ts (AES-256-GCM), lib/email.ts (10 templates), lib/payments/ (PaymentGateway-style: SandboxGateway + stubs), components/ reusable UI.
Security: zod validation, ownership checks, role checks, in-memory auth rate limiting, audit logs, passwords hashed, RDP passwords encrypted and never logged/emailed. Admin MFA: not built-in — add via IdP/reverse-proxy/TOTP before production (documented limitation).
## Deployment (Vercel)
Push to Git, import in Vercel, set env vars from .env.example — including `DATABASE_URL` (Neon, see "Neon setup" above). Without DATABASE_URL the app falls back to the JSON file store, which is NOT suitable for serverless production persistence.
## Unfinished / stubbed
Live gateways (Stripe/Safepay/Opayo), real SMTP (needs credentials), built-in admin MFA/TOTP, Prisma runtime (schema only — the runtime data layer is the Neon document store in lib/db.ts).
