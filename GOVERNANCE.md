# GOVERNANCE.md — What this prototype deliberately does not have

This prototype was built with Devin in ~15 minutes from a one-page spec.
It replicates the **app layer** of a Retool-based KYC review tool: the queue,
the decision workflow, role-gated actions, and an append-only audit trail.

What it does *not* replicate is the **governance layer** — and that layer,
not the app builder, is what an enterprise internal-tools license is
actually paying for. This file is the gap analysis.

| Capability | This prototype (15 min) | Production requires | Who owns the risk |
|---|---|---|---|
| **Identity** | User-switcher dropdown, mock users | SSO against the company IdP (Okta/SAML), MFA, SCIM auto-deprovisioning when employees leave | You |
| **Access control** | Role checks hardcoded in API routes (server-side, returns 403) | Centrally managed policy, quarterly access reviews, approval workflow for role changes | You |
| **Audit** | Append-only DB table with UI viewer | Tamper-evidence, retention policy, SIEM export, format a SOC 2 auditor will accept | You |
| **Environments** | One local SQLite database | Dev/staging/prod separation, migration discipline, secrets management | You |
| **Availability** | `npm run dev` on a laptop | Hosting, monitoring, on-call rotation, SLA, incident process | You |
| **— A platform like Retool —** | — | All of the above, built in and maintained | **Vendor** |

## The point

Every row above is *buildable* — including by Devin. The question was never
capability; it's **ownership**. Standing up the governance layer credibly is
an estimated 2–3 engineer-quarters up front plus a permanent maintenance
obligation, and it moves compliance risk in-house.

For a fintech, where these tools touch PII (KYC) and money (refunds), the
recommendation that follows from this table lives in the accompanying
analysis: buy the governance layer, stop paying platform prices for
