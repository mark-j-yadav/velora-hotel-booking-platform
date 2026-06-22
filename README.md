# Velora Hotel Booking Platform

Production-oriented Next.js 15 / TypeScript foundation for a premium hotel marketplace. The repository includes an editorial customer experience, traveler dashboard, operations dashboard, normalized MySQL/Prisma schema, validation, JWT helpers, and transactional booking API.

## Quick start

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open `/` for discovery, `/login` for authentication, `/dashboard` for the traveler workspace, and `/admin` for operations analytics.

## Local database (already configured on this Windows workspace)

The portable MySQL 8.0 runtime lives under `.mysql/`; persistent InnoDB data is stored in `%LOCALAPPDATA%\VeloraMysqlData` because the workspace drive does not support the file operations InnoDB requires.

```powershell
npm run db:start     # start MySQL
npm run db:status    # verify it is alive
npm run db:push      # sync the Prisma schema
npm run db:seed      # add demo users, hotels and rooms
npx prisma studio    # inspect/edit data visually
npm run db:stop      # stop MySQL
```

Demo accounts use the local-only password `VeloraDemo_2026!`: `admin@velora.local`, `owner@velora.local`, and `guest@velora.local`. Replace all local credentials before any deployment.

## Google and Microsoft login

OAuth handlers and automatic MySQL user/provider creation are implemented. Create provider applications and add these exact local callback URLs:

- Google: `http://localhost:3000/api/auth/callback/google`
- Microsoft Entra ID: `http://localhost:3000/api/auth/callback/microsoft-entra-id`

Then populate `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_MICROSOFT_ENTRA_ID_ID`, `AUTH_MICROSOFT_ENTRA_ID_SECRET`, and (optionally) `AUTH_MICROSOFT_ENTRA_ID_TENANT_ID` in `.env`, and restart `npm run dev`. For production, register the same callback paths on the HTTPS production domain.

## Architecture

- **Web:** Next.js App Router with server-first routing and focused client components
- **Data:** MySQL + Prisma; indexed search/ownership/status relations and decimal money fields
- **Auth:** short-lived JWT access token plus opaque, hashed, rotating 30-day refresh token in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie
- **Realtime:** Socket.IO gateway with authenticated hotel chat rooms and booking-status channels; messages persist before broadcast
- **Validation:** Zod at every API boundary; Prisma parameterization prevents SQL injection
- **Authorization:** role guards for `USER`, `HOTEL_OWNER`, and `ADMIN`; ownership checks remain mandatory below the route guard

## Implementation roadmap

1. **Environment and identity** — provision MySQL/Redis, add Google/Microsoft OAuth credentials, email/SMS providers, verification challenge table, CSRF protection, refresh-token rotation/reuse detection, and per-IP/account Redis rate limits.
2. **Inventory** — hotel-owner CRUD, image object storage, room inventory calendar, offer/service models, geospatial search, and search-index synchronization.
3. **Booking** — wrap availability check and booking creation in a serializable transaction, add inventory holds, idempotency keys, payment authorization/webhooks, cancellation policy snapshots, and email/push events.
4. **Realtime** — deploy Socket.IO on a long-running Node service (not a serverless function), use the Redis adapter for horizontal scaling, authenticate handshakes, persist messages, and publish booking updates through an outbox worker.
5. **Personalization** — collect consented view/search events; begin with weighted content scoring (location 30%, favorites 20%, bookings 20%, ratings 15%, browsing 15%), filter dislikes, then graduate to embeddings/collaborative ranking with an exploration bucket.
6. **Operations** — complete moderation queues, audit logs, review/report handling, CSV exports, materialized daily metrics, owner payout workflows, and admin step-up authentication.
7. **Hardening** — CSP/security headers, secrets manager, malware-scanned uploads, account deletion grace period, field encryption, backups/PITR, structured logs/tracing, alerting, SAST/dependency scans, and abuse tests.

## Critical production rules

- Never store raw refresh tokens or OTPs; hash them and rotate after each use.
- Booking approval and payment webhooks must be idempotent and recorded in `AdminAction`/an outbox.
- Account deletion requires recent authentication plus a second-factor challenge and delayed background erasure.
- Analytics events must exclude sensitive chat/payment content and honor consent/deletion.
- Monetary calculations should stay in decimal/minor units; never rely on floating-point values in settlement code.

## API conventions

- `/api/auth/register` validates and hashes passwords (email verification should be queued by the production worker).
- `/api/bookings` lists the current user's bookings and creates `PENDING` bookings after overlap checks.
- Admin and owner mutation routes should call `requireRole`, verify ownership, transact the mutation with its audit record, and publish from the transactional outbox.

The checked-in pages use remote editorial photographs for the prototype. Move these to your licensed object-storage/CDN account before launch.
