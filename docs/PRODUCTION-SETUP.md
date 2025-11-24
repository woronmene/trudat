# TruDat Production Setup

## Purpose

Single source of truth for going to production on AWS with DynamoDB, Redis, Stripe, Google, and other third‑party services. This replaces and consolidates: `01-PRODUCTION-DEPLOYMENT-GUIDE.md`, `ENVIRONMENT_SETUP.md`, CloudFront and infra sections from `04-PLATFORM-ARCHITECTURE.md`, and relevant performance notes from `PRODUCTION_PERFORMANCE_ANALYSIS.md`.

## Executive Checklist

- AWS org/account ready and IAM roles created (least privilege)
- VPC, subnets, security groups provisioned
- CloudFront + Route 53 + ACM TLS certs
- Compute/runtime deployed (containers/EC2/Lambda)
- Data layer: DynamoDB tables created; Redis (ElastiCache) provisioned
- Object storage: S3 buckets for assets/uploads/backups
- Secrets set in parameter store/secret manager; app env vars configured
- Third‑party integrations: Stripe, Google (Maps), Email (SMTP/SES), Twilio
- Monitoring/alerting: CloudWatch, alarms, dashboards, error tracking
- Backups & DR: table PITR, S3 lifecycles, restore runbook

---

## Architecture Overview (Production)

- CDN: CloudFront in front of web/admin apps, static assets, and APIs as needed
- DNS: Route 53; apex + subdomains (app, admin, api)
- Compute: per app target (Fargate/EC2/Vercel/Amplify) – choose one per app
- Data: DynamoDB primary (production), S3 for objects, ElastiCache Redis for caching/queues
- Observability: CloudWatch metrics/logs, alarms, dashboards; optional Sentry/New Relic

Note: Development used MongoDB; production uses DynamoDB. See “MongoDB → DynamoDB” section.

---

## Environment Variables (Production)

Set via your host’s secret manager (never commit). Minimum:

```env
# App
NODE_ENV=production

# Authentication / Sessions
JWT_SECRET=your-256-bit-secret
SESSION_SECRET=your-session-secret

# AWS
AWS_REGION=us-east-1
S3_BUCKET_NAME=trudat-prod-assets

# DynamoDB
DYNAMODB_TABLE_PREFIX=trudat_
DYNAMODB_POLL_TABLE=trudat_polls
DYNAMODB_VOTE_TABLE=trudat_votes
DYNAMODB_USER_TABLE=trudat_users
DYNAMODB_GSI_1=GSI1

# Redis (ElastiCache)
REDIS_URL=redis://trudat-redis.primary.xxxxxx.use1.cache.amazonaws.com:6379

# Stripe (Live)
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Google
GOOGLE_MAPS_API_KEY=...

# Email
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...

# Admin ↔ Web contracts
NEXT_PUBLIC_ADMIN_APP_URL=https://admin.trudat.com
NEXT_PUBLIC_API_URL=https://api.trudat.com
```

Webhook endpoint:

```
POST https://<your-web-domain>/api/payment/webhook
```

---

## AWS Infrastructure

### Certificates & DNS

1) Request ACM cert in us‑east‑1 for CloudFront:

```bash
aws acm request-certificate \
  --domain-name "trudat.com" \
  --subject-alternative-names "*.trudat.com" \
  --validation-method DNS \
  --region us-east-1
```

2) Route 53: create hosted zone and records for `trudat.com`, `www`, `app`, `admin`, `api`.

### CloudFront

- Default root object: `index.html`
- Viewer protocol policy: redirect to HTTPS
- Cache behaviors: `/_next/static/*` long‑cache, `/api/*` no‑store, HTML 24h with revalidate
- Logs to S3; alarms for 4xx/5xx and latency p95

Invalidate on deploy:

```bash
aws cloudfront create-invalidation --distribution-id <ID> --paths "/*"
```

### Networking & Compute

- VPC with public/private subnets, NAT, security groups
- Choose runtime per app:
  - Containers on ECS/Fargate behind ALB
  - Serverless (Lambda + API Gateway) for APIs
  - Managed hosting (e.g., Vercel) for Next.js web/admin with CloudFront in front

### Data & Caching

- DynamoDB tables with GSIs for access patterns
- Enable Point‑In‑Time Recovery (PITR)
- ElastiCache Redis cluster for sessions, rate limits, ephemeral caches
- S3 buckets: `trudat-app-assets`, `trudat-user-uploads`, `trudat-backups` with lifecycle policies

## Scheduler (Cron) in Production

- Store scheduler state and run history in DynamoDB (recommended):
  - Table: `trudat_scheduler_state` (PK: `JOB#<jobName>`). Attributes: `status`, `nextRunAt`, `lastRunAt`, `lastError`, `version`.
  - Table: `trudat_scheduler_runs` (PK: `JOB#<jobName>`, SK: `RUN#<ISO>`). Attributes: `durationMs`, `outcome`, `error`, `metadata`, with TTL for expiry.
- Indexing:
  - Optional GSI for state queries by `status` (errors/missed) to power dashboards.
  - Optional GSI for runs by date range if you need reporting.
- IAM least privilege for admin-app to read state and recent runs only; writer permissions belong to the scheduler worker.
- App configuration:
  - `SCHEDULER_STORE=dynamo` in production; `mongo` for development.
  - Admin cron status API is pluggable and works across environments.

Note: If using EventBridge Scheduler/Lambda for execution, still persist state/runs in DynamoDB for observability and admin UI.

### Dev/Prod Toggle and Migration

- Default (dev): `SCHEDULER_STORE=mongo` (stores state in `AdminSetting`).
- Prod: set `SCHEDULER_STORE=dynamo` and AWS creds/region for the admin app runtime.
- Optional: enable a “dual-write” feature flag (future) to write both stores during cutover; reads remain from configured store.

### Example AWS Setup

Create tables (example):

```bash
aws dynamodb create-table \
  --table-name trudat_scheduler_state \
  --attribute-definitions AttributeName=pk,AttributeType=S \
  --key-schema AttributeName=pk,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --tags Key=App,Value=TruDat Key=Env,Value=prod

aws dynamodb create-table \
  --table-name trudat_scheduler_runs \
  --attribute-definitions AttributeName=pk,AttributeType=S AttributeName=sk,AttributeType=S \
  --key-schema AttributeName=pk,KeyType=HASH AttributeName=sk,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --tags Key=App,Value=TruDat Key=Env,Value=prod

# (optional) enable TTL on runs (expiresAt is a Unix epoch in seconds)
aws dynamodb update-time-to-live \
  --table-name trudat_scheduler_runs \
  --time-to-live-specification Enabled=true,AttributeName=expiresAt
```

Admin-app IAM (read-only example):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem","dynamodb:Query","dynamodb:Scan"],
      "Resource": [
        "arn:aws:dynamodb:REGION:ACCOUNT:table/trudat_scheduler_state",
        "arn:aws:dynamodb:REGION:ACCOUNT:table/trudat_scheduler_runs",
        "arn:aws:dynamodb:REGION:ACCOUNT:table/trudat_scheduler_runs/index/*"
      ]
    }
  ]
}
```

Scheduler worker IAM (write): allow `PutItem`, `UpdateItem`, and `BatchWriteItem` on both tables.

---

## MongoDB → DynamoDB Migration Notes

Production storage is DynamoDB. Key guidance when porting data models and queries:

- Model access patterns first; design PK/SK and GSIs accordingly
- Avoid ad‑hoc filtering; shape items to query by partition
- Use time‑ordered SKs for feeds/history; store denormalized aggregates where needed
- Transactions are limited; use idempotency keys and compensating logic

Example logical mappings (illustrative):

```text
User → PK: USER#<userId>, SK: PROFILE
Poll → PK: POLL#<pollNumber>, SK: META
PollOption → PK: POLL#<pollNumber>, SK: OPTION#<optionId>
Vote → PK: POLL#<pollNumber>, SK: VOTE#<timestamp>#<userId>
UserVotes GSI → GSI1PK: USER#<userId>, GSI1SK: VOTE#<timestamp>
```

Operational invariants from platform rules:

- Web‑app must not allow voting; voting only on mobile with GPS coordinates
- Anonymous poll creator username must never be associated to the poll (front or back)
- Votes are never deleted; sequential votes allowed only if option changes; every vote unique via timestamp
- Only Admins can delete polls

---

## Third‑Party Integrations

### Stripe

- Live keys and webhook secret configured
- Idempotency on payment handlers; log webhook events (redact sensitive)
- Monitor webhook deliveries in dashboard

### Google (Maps/Geocoding)

- Enable billing and quota; restrict API key to necessary origins
- Used for location filtering and GPS validation on mobile votes

### Redis

- Sessions, rate limiting, short‑lived caches for analytics and feature flags

### Email/SMS

- SMTP/SES for email; Twilio for SMS (phone verification on mobile)

---

## Performance & Caching

- CloudFront caching per endpoint class (static, HTML, API)
- Server responses set explicit `Cache-Control`
- Redis caching for hot analytics and read‑heavy endpoints
- Use ETags for marketplace list endpoints; paginate all list endpoints

Targets (p95): <200ms API, error rate <0.1%, cache hit >80%

---

## Monitoring & Alerting

- CloudWatch dashboards for API latency, 4xx/5xx, DynamoDB RCUs/WCUs, Redis stats
- Alarms: latency >500ms, error rate >1%, throttling, memory pressure
- Error tracking (Sentry/New Relic) with release tags

---

## Backups & Disaster Recovery

- DynamoDB PITR enabled; periodic export to S3 (backup region optional)
- S3 lifecycle to Glacier; documented restore drills and RTO/RPO
- Infra as code or scripted re‑provisioning; runbooks for failover

---

## Production Runbook (Abbreviated)

1) Validate secrets/env vars present
2) Deploy infra and runtime
3) Create DynamoDB tables + GSIs; enable PITR
4) Provision Redis and S3 buckets; apply policies
5) Configure CloudFront and Route 53
6) Configure Stripe & webhook; Google Maps API; email provider; Twilio
7) Smoke tests; enable monitoring and alarms
8) Flip traffic; watch metrics; create invalidation

---

## Quick Commands

```bash
# CloudFront invalidate
aws cloudfront create-invalidation --distribution-id <ID> --paths "/*"

# Enable DynamoDB PITR
aws dynamodb update-continuous-backups \
  --table-name trudat_polls \
  --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true
```

---

## References

- Security hardening: see `SECURITY-GUIDE.md` (consolidated in Platform Guide)
- API surface and contracts: see `API-REFERENCE.md`
- Troubleshooting and playbooks: see `SUPPORT-OPERATIONS.md`

