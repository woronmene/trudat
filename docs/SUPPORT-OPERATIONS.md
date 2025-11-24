# TruDat Support Operations

## Purpose

Consolidated runbooks for L1/L2/L3 support, troubleshooting, and incident response. Replaces `06-OPERATIONS-TROUBLESHOOTING.md` plus relevant sections from API/Security docs. Content updated to remove obsolete features (FindMe removed).

---

## Incident Response (Fast Path)

1) Acknowledge alert and gather context (CloudWatch, logs, dashboards)
2) Identify scope (single endpoint vs systemic)
3) Mitigate quickly (scale out, disable feature flag, rollback)
4) Communicate status; create ticket with timestamps
5) Root cause analysis post‑incident; action items with owners

---

## Common Issues

### App won’t start
- Verify required env vars
- Clear caches, reinstall dependencies, free ports

### Database errors (DynamoDB prod)
- Check throttling (RCU/WCU), hot partitions, missing GSIs
- Validate PK/SK patterns match access pattern

### Legacy DateTime conversion (Mongo dev)
- If running old migration scripts locally, ensure true Date objects and not strings

### Auth/session problems
- Secrets present; clear cookies; ensure user/account validity

### Stripe integration
- Missing key: set `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
- Webhook: ensure endpoint reachable and secret matches dashboard/CLI
- Use idempotency keys; redact sensitive logs

### Feature flags (server‑side)
- Verify flag exists in DB and admin API
- SSR fetch path correct; no client abort controllers

---

## Diagnostics Checklist

- Health: `/health` endpoints (if exposed) and CloudWatch alarms
- Logs: error spikes, stack traces, rate limit hits
- DB: DynamoDB metrics and capacity; Redis stats
- Cache: hit rate; ETag behavior on marketplace endpoints
- Network: CDN errors, TLS, DNS propagation

---

## Playbooks

### Crash recovery
- Inspect logs → restart process → check resources → confirm recovery

### Performance degradation
 - Inspect latency p95/p99, DB throughput, cache hit rate
 - Enable temporary higher capacity (autoscaling or WCU/RCU)
 - Reduce payloads and increase pagination if needed
 - Validate DynamoDB access patterns and GSIs; watch hot partitions
 - Confirm Redis health (evictions, memory, replication)

### Stripe webhooks failing
- Recreate webhook; rotate `STRIPE_WEBHOOK_SECRET`; replay events

### Translation gaps
- Add missing keys to shared packs; verify 15‑language coverage; publish

---

## DynamoDB & Redis Specifics

### DynamoDB
- Enable PITR; periodic export to S3
- Monitor RCUs/WCUs, ThrottledRequests, HotPartitions
- Keys: partition by access pattern; use GSIs for secondary lookups
- Idempotency: use request IDs for write flows

### Redis (ElastiCache)
- Monitor CPU/memory, connections, evictions
- Rate limit storage prefixes and TTLs
- Session store health; fail closed for auth anomalies

---

## Contact & Escalation

- L1: Support engineers (during business hours)
- L2: On‑call developer (escalation from L1)
- L3: Platform/infra owner (DynamoDB/Redis, CloudFront)

---

## References

- Production: `PRODUCTION-SETUP.md`
- Daily Admin: `DAILY-ADMIN-OPERATIONS.md`
- Platform: `PLATFORM-GUIDE.md`

