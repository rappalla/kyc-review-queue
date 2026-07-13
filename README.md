# KYC Review Queue

A minimal internal **KYC (Know Your Customer) review tool** for a fintech
compliance team. Reviewers work a queue of customer onboarding cases, open a
case, and **Approve / Reject / Escalate** it. Every action — including simply
viewing a case — is written to an **append-only audit log**. Admins can decide
cases that reviewers have escalated.

This is a **prototype**: everything external is mocked, but the core workflow
(queue → decision → audit trail, with role enforcement) actually works.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **SQLite** via **Prisma**
- **Tailwind CSS**
- Zero external services.

## Run it

```bash
npm install
npm run setup   # creates the SQLite DB, applies the schema, seeds mock data
npm run dev     # http://localhost:3000
```

`npm run setup` runs `prisma generate`, `prisma db push --force-reset` (creates
`prisma/dev.db`), and seeds ~25 mock KYC cases plus 3 users. Re-run it any time
to get a clean slate.

## Pages

| Route         | What it does                                                                 |
| ------------- | --------------------------------------------------------------------------- |
| `/queue`      | Case table (name, country, doc type, color-coded risk score, status, age). Filter by status. Click a row to open the case. No actions here. |
| `/case/[id]`  | Case detail with **Approve / Reject / Escalate**. Reject & Escalate require a reason. Opening the page logs a `viewed` event. Case audit history shown at the bottom. |
| `/audit`      | Global audit log, newest first, read-only.                                  |

Use the **user-switcher** dropdown in the header to act as a different seeded
user (there is no real login).

## Roles (enforced in API routes — `403` on violation)

| Role       | Can do                                                                        |
| ---------- | ---------------------------------------------------------------------------- |
| `reviewer` | Approve / Reject / Escalate **pending** cases only.                          |
| `admin`    | Everything a reviewer can do, **plus** decide **escalated** cases. An admin's decision on an escalated case is recorded with the action `overridden`. |

Already-decided cases (`approved` / `rejected`) are terminal — any further
action returns `403`. Authorization lives in one place:
[`src/lib/kyc.ts`](src/lib/kyc.ts) (`authorizeDecision`), used by the API route
[`src/app/api/cases/[id]/action/route.ts`](src/app/api/cases/[id]/action/route.ts).

## Data model

See [`prisma/schema.prisma`](prisma/schema.prisma).

- **User** — `name`, `role` (`reviewer` | `admin`). Seeded: 2 reviewers + 1 admin.
- **Case** — `customerName`, `country`, `documentType`, `riskScore` (0–100),
  `status` (`pending` | `approved` | `rejected` | `escalated`), `decisionReason`,
  `createdAt`.
- **AuditEvent** — `caseId`, `actorName`, `actorRole`, `action`
  (`viewed` | `approved` | `rejected` | `escalated` | `overridden`), `reason`,
  `timestamp`. **Append-only**: the code only ever creates AuditEvents — there
  is no update or delete path anywhere.

## What's mocked

- **No authentication.** The "current user" is chosen via the header dropdown
  and stored in a cookie (`kyc_active_user`). API routes read it to determine
  the actor and enforce roles. There are no passwords, sessions, or tokens.
- **No external KYC / sanctions / document-verification services.** Risk scores,
  decision reasons, and case data are static seed data (`prisma/seed.ts`).
- **Local SQLite file** (`prisma/dev.db`) instead of a hosted database. The
  `.env` `DATABASE_URL` points at it and contains no secrets.

## Project layout

```
prisma/
  schema.prisma        # data model
  seed.ts              # ~25 mock cases + 3 users
src/
  app/
    queue/             # /queue
    case/[id]/         # /case/[id]
    audit/             # /audit
    api/
      session/         # POST: switch active (mock) user
      cases/[id]/view  # POST: log a "viewed" event
      cases/[id]/action# POST: approve/reject/escalate/override (role-enforced)
  components/          # UserSwitcher, QueueTable, CaseActions, ViewLogger
  lib/
    prisma.ts          # Prisma client singleton
    session.ts         # mock active-user resolution
    kyc.ts             # authorization + presentation helpers
```
