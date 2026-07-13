# Architecture

One-page overview of the KYC Review Queue prototype: what was built, how it fits
together, and the tradeoffs behind the key decisions.

## System overview

```mermaid
flowchart TD
    U[Reviewer / Admin<br/>browser] --> P[Next.js pages<br/>/queue · /case/id · /audit]
    P --> A[API route handlers<br/>role enforcement — 403 on violation]
    A --> PR[Prisma ORM]
    PR --> DB[(SQLite<br/>Case · AuditEvent · User)]
    A -. every mutation + case view .-> AE[AuditEvent<br/>append-only, create-only]
    AE --> DB
    S[Seed script<br/>25 mock cases, 3 users] --> DB
```

A single Next.js application: server-rendered pages for the three views, API
route handlers for all state changes, Prisma over a file-based SQLite database.
Every decision action and every case *view* writes an AuditEvent. There is no
update or delete path for audit records anywhere in the codebase.

## Key decisions and tradeoffs

**1. Mock identity, real enforcement.** Authentication is a user-switcher
dropdown (no SSO), but authorization is enforced server-side in the API routes:
a reviewer calling an admin action gets a 403 regardless of what the UI shows.
Tradeoff: an honest middle for a prototype. Faking SSO would add hours and prove
nothing; UI-only role checks would demo identically but be security theater. This
split demonstrates the control logic while leaving the identity work (real auth,
SSO, per-user sessions) clearly scoped as the remaining production step.

**2. Append-only audit as a structural guarantee, not a policy.** The AuditEvent
model has create-only access — immutability is enforced by the absence of code
paths, not by convention. Tradeoff: production would need tamper-evidence,
retention, and SIEM export, but the core property regulators care about — that
decisions cannot be silently rewritten — holds even in the prototype.

**3. SQLite over Postgres.** A file-based database means a fresh clone runs with
three commands and zero external services. Tradeoff: not production-grade, but
Prisma makes the swap to Postgres a config change, so nothing about the
prototype's shape is throwaway.

**4. Decisions only from case detail, never the queue.** The queue is read-only
by design; acting on a case requires opening it (which itself is audit-logged).
Tradeoff: one extra click per decision, in exchange for a review discipline
compliance teams expect — no drive-by approvals.

**5. One app, not three.** The brief covers three Retool apps; this prototype
builds only the KYC queue. The refunds dashboard is the same architectural shape
(queue → review → gated action → audit), so one implementation demonstrates both.
The feature-flag panel is deliberately excluded: it is a solved problem (e.g.,
open-source flag managers) and custom-building it would be poor judgment
regardless of tooling.

## How it was built

Spec-driven: a one-page markdown spec (data model, pages, role rules, definition
of done) handed to Devin, which planned, built, self-verified role enforcement
via API-level tests, and delivered via pull request. Build time: ~15 minutes of
agent time for coding; human involvement was writing the spec and reviewing the
diff.

## Map to the code

| Concern | Where |
| --- | --- |
| Pages (`/queue`, `/case/[id]`, `/audit`) | `src/app/queue`, `src/app/case/[id]`, `src/app/audit` |
| Role enforcement (403 on violation) | `authorizeDecision` in `src/lib/kyc.ts`, applied in `src/app/api/cases/[id]/action/route.ts` |
| Append-only audit writes | `src/app/api/cases/[id]/action/route.ts` (decisions) and `src/app/api/cases/[id]/view/route.ts` (views) — create-only |
| Mock identity (user switcher) | `src/components/UserSwitcher.tsx` + `src/app/api/session/route.ts` (cookie) |
| Data model | `prisma/schema.prisma` (`Case`, `AuditEvent`, `User`) |
| Seed (25 cases, 3 users) | `prisma/seed.ts` |
