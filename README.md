
# RDP Reseller Platform
Production-ready (local JSON data layer) Next.js 15 / React 19 / TypeScript / Tailwind v4 app.
Business flow: customer buys package -> sandbox payment verified server-side -> admin manually buys RDP from supplier -> admin enters credentials -> credentials encrypted (AES-256-GCM) -> customer views in dashboard -> delivery email (never contains password).
## Setup
npm install
cp .env.example .env.local  (set JWT_SECRET and a 64-char hex ENCRYPTION_KEY)
npm run dev   -> http://localhost:3000
npm run build
## Demo logins
Admin: admin@rdp.local / Admin@12345
Customer: demo@rdp.local / Demo@12345
## Sandbox payments
Gateway: SANDBOX only by default. Success card: 4242 4242 4242 4242. Decline: 4000 0000 0000 0002. Card numbers never stored. Fee assumption: 3% + $0.30 (configurable GATEWAY_FEE_PERCENT / GATEWAY_FEE_FIXED) — this is an assumption, NOT a confirmed Safepay or Opayo tariff.
Profit example: $11.99 - $7.20 supplier - $0.66 fee = $4.13 (seeded delivered order ORD-DEMO-001).
## Payment gateways — IMPORTANT
Safepay / SagePay (Opayo) eligibility for a Pakistan-based merchant and for RDP/VPS resale is NOT confirmed. Do not enable live payments until the owner provides approved merchant credentials and confirms eligibility. Stripe/Safepay/Opayo adapters in lib/payments/stubs.ts throw "not configured" — no fake live success.
## Email
SMTP via SMTP_* env (nodemailer). Without SMTP, emails are logged to the emailLogs collection in data/db.json and console.
## Database / Production migration
Dev/demo runtime uses lib/db.ts — a JSON file store at data/db.json (auto-created + seeded, gitignored). The full PostgreSQL schema is in prisma/schema.prisma with docker-compose.yml for local Postgres. To migrate: run Postgres, set DATABASE_URL, `npx prisma migrate dev`, and replace lib/db.ts functions with Prisma queries (same typed collections).
## Architecture
app/ public + dashboard + admin + api routes; lib/db.ts, lib/auth.ts (jose JWT httpOnly cookie, bcryptjs), lib/crypto.ts (AES-256-GCM), lib/email.ts (10 templates), lib/payments/ (PaymentGateway-style: SandboxGateway + stubs), components/ reusable UI.
Security: zod validation, ownership checks, role checks, in-memory auth rate limiting, audit logs, passwords hashed, RDP passwords encrypted and never logged/emailed. Admin MFA: not built-in — add via IdP/reverse-proxy/TOTP before production (documented limitation).
## Deployment (Vercel)
Push to Git, import in Vercel, set env vars from .env.example, use Postgres (above) + persistent storage — the JSON file store is NOT suitable for serverless production persistence.
## Unfinished / stubbed
Live gateways (Stripe/Safepay/Opayo), real SMTP (needs credentials), built-in admin MFA/TOTP, Prisma runtime (schema only).
