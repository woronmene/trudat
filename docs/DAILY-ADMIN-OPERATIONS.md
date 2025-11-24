# TruDat Daily Admin Operations

## Purpose

Daily and recurring administrative procedures for running TruDat in production. This doc consolidates relevant guidance from `07-ADMIN-ROLES-GUIDE.md`, `08-ANALYTICS-METRICS.md`, and portions of `04-PLATFORM-ARCHITECTURE.md` relating to admin features. Obsolete features are excluded (e.g., FindMe is no longer on the platform).

---

## Admin Access Matrix (Comprehensive)

| Function | OwnerAdmin | SuperAdmin | ContentAdmin | LegalAdmin | FinanceAdmin | SystemAdmin | AnalyticsAdmin | SubscriptionAdmin |
|----------|------------|------------|--------------|------------|--------------|-------------|----------------|-------------------|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| User Management | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Poll Management | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Vote Management | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| User Tracking | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Legal Content | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Subscription Benefits | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Subscription Management | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| About Us | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| System Settings | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Maintenance Mode | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Admin Management | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Payment Management | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Security Settings | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Analytics | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |

### Role Responsibilities

- OwnerAdmin: full authority, creates all roles
- SuperAdmin: day‑to‑day admin, creates specialized roles
- ContentAdmin: homepage, i18n, subscription benefits, content moderation
- LegalAdmin: legal pages/policies, compliance, legal moderation
- FinanceAdmin: subscriptions, transactions, fee splits, payouts, holds/reversals
- SystemAdmin: security settings, maintenance mode, GPS/user tracking, integrations, monitoring
- AnalyticsAdmin: reporting, performance, user behavior analytics
- SubscriptionAdmin: assign/manage subscriptions, non‑expiring/time‑limited grants

## Admin Role Overview

- Roles: `OwnerAdmin`, `SuperAdmin`, `ContentAdmin`, `LegalAdmin`, `FinanceAdmin`, `SystemAdmin`, `AnalyticsAdmin`, `SubscriptionAdmin`
- Principle of Least Privilege: grant only what is needed
- All admin actions are audited; sessions follow strict security settings

Key constraints (platform rules):

- Users cannot vote on web; voting occurs only on mobile with GPS coordinates
- Anonymous poll creator identity must never be revealed anywhere (frontend, logs, DB views)
- Votes are never deleted; sequential votes allowed only when option changes; every vote is unique with timestamp
- Only admins can delete polls

---

## Daily Checklist

1) Review dashboards
- CloudWatch: API latency p95, 4xx/5xx, DynamoDB RCUs/WCUs, Redis metrics
- Business KPIs: listings, bids, conversions, revenue, payouts

2) Incidents/alerts triage
- Look for throttling, elevated errors, or cache misses
- Escalate to engineering when thresholds breached

3) Content and i18n updates
- Verify legal content changes (multi‑language) and publish windows
- Review homepage/admin content changes (ContentAdmin)

4) Payments and marketplace
- FinanceAdmin: review disputes, holds/reversals, payout approvals
- Verify revenue split policies and any overrides

5) Access reviews
- Confirm admin accounts are current and scoped correctly
- Disable unneeded access and rotate credentials on schedule

---

## Weekly/Monthly Tasks

- Access audit: validate admin roles and permissions
- Key/secret rotation (Stripe webhook secret, API keys as policy)
- DR drill review: confirm PITR on DynamoDB and recent export status
- Policy checks: WAF/rate limits, session rules

---

## Internationalization (15 Languages)

- Supported languages: 15 (includes Hebrew). All legal pages and core UX strings localized
- Translation workflow (updated):
  - English is the source of truth for keys
  - Translation packs are updated via a centralized process in shared libraries
  - Legal content is database‑driven and editable via admin; falls back to English if missing
  - RTL support for relevant languages (e.g., Hebrew, Arabic)

Admin actions:

- ContentAdmin ensures new/edited keys are present across required languages
- LegalAdmin verifies localized legal pages before publishing

---

## Marketplace & Subscriptions

- Tiers: Bronze/Silver/Gold/Platinum with configured limits
- Downgrade restrictions: only at end of period, with advance window
- Proration: upgrades prorated immediately; no mid‑cycle refunds for downgrades
- FinanceAdmin tools: holds, reversals, payout approvals, fee splits

---

## System Operations

- Maintenance mode (SystemAdmin): schedule windows with comms plan
- Rate limits: monitor for abuse; tune Redis‑backed limits when necessary
- Feature flags: toggle as needed after verifying server‑side enforcement

---

## Compliance & Privacy

- Mask PII in logs and exports
- Ensure data classification policies are followed
- Validate cookie/consent and legal page currency in all languages

---

## Quick SOPs

- Approve payout: verify transaction state, fee split, and seller details → approve
- Update legal page: draft in target language → review → publish → verify API `/api/legal`
- Add translation keys: update shared packs → run validations → deploy
- Revoke admin access: disable account/role → log reason → confirm audit entry

---

## References

- Platform Guide: `PLATFORM-GUIDE.md`
- Production: `PRODUCTION-SETUP.md`
- Support Ops: `SUPPORT-OPERATIONS.md`

