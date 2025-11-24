# TruDat Platform Guide

## Purpose

Single guide for architecture, security, API surface, i18n (15 languages), theming, and cross‑app contracts. Consolidates: `04-PLATFORM-ARCHITECTURE.md`, `03-SECURITY-GUIDE.md` highlights, and cross‑cutting topics from the API/Dev guides. Obsolete features removed (FindMe).

---

## Architecture Overview

- Apps: web‑app (Next.js), admin‑app (Next.js), mobile‑app (React Native)
- Data: DynamoDB (production primary), Redis (caching/sessions), S3 (uploads)
- Infra: CloudFront, Route 53, CI/CD, CloudWatch monitoring
- Feature Flags: server‑side enforcement with admin control

### Key Cross‑App Contracts
- Feature Flags API (admin → web)
- Public settings (homepage tagline/subtitle)
- Legal content service (DB‑driven, multi‑language)

---

## API Overview (Comprehensive)

### Base URLs

```
Production: https://api.trudat.com
Development: http://localhost:3000
```

### Authentication

Headers:

```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

JWT payload includes `userId`, `email`, `userLevel`, timestamps.

### Major Endpoint Groups

- Auth: `/api/auth/register`, `/api/auth/login`
- Users: `/api/user/profile` (get/update)
- Polls: `/api/polls/create`, `/api/polls/{pollNumber}`, `/api/polls/my-polls`
- Votes: `/api/votes/cast`, `/api/votes/history`
- Analytics: `/api/analytics/poll/{pollNumber}`, `/api/analytics/vdt`
- Forum & Comments: `/api/comments/*`
- Notifications: `/api/notifications/*`
- Marketplace: `/api/marketplace/listings`, `/api/marketplace/bids`, `/api/marketplace/purchase`
- Theme & Legal: `/api/theme/*`, `/api/legal`
- Location Filtering: `/api/tpv/locations/*`

All list endpoints are paginated; server sets explicit `Cache-Control`.

---

## Security Highlights

- Zero‑trust, least privilege, defense‑in‑depth
- JWT and session hardening; single concurrent session per platform
- Rate limiting backed by Redis; strict CORS
- Data classification and masking for PII; encryption at rest/in transit

---

## Security Details (Appendix)

### JWT Configuration

```javascript
const jwtConfig = {
  algorithm: 'HS256',
  expiresIn: '24h',
  issuer: 'trudat.com',
  audience: 'trudat-users',
  secret: process.env.JWT_SECRET
};
```

### Password Policy and Hashing

```javascript
const passwordRequirements = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: false,
  requireSpecialChars: true,
  preventSequential: true,
  preventCommonPasswords: true,
  preventUserInfo: true
};

const saltRounds = 12;
const hashedPassword = await bcrypt.hash(password, saltRounds);
```

### Sessions (Redis Store)

```javascript
const sessionConfig = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000
  },
  store: new RedisStore({ client: redisClient, prefix: 'sess:', ttl: 86400 })
};
```

### Rate Limiting and CORS

```javascript
const rateLimitConfig = { windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false };
const corsConfig = { origin: ['https://trudat.com','https://www.trudat.com','https://app.trudat.com'], methods: ['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization','X-Requested-With'], credentials: true, maxAge: 86400 };
```

### Input Validation Example

```javascript
const pollSchema = Joi.object({
  title: Joi.string().min(3).max(200).pattern(/^[a-zA-Z0-9\s\-_.,!?()]+$/).required(),
  description: Joi.string().max(1000).optional(),
  options: Joi.array().items(Joi.object({ text: Joi.string().min(1).max(100).required(), color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).required() })).min(2).max(10).required(),
  categories: Joi.array().items(Joi.string().min(2).max(50)).max(10).optional()
});
```

---

## Internationalization (15 Languages)

- Languages: English, Spanish, French, German, Italian, Portuguese, Russian, Japanese, Korean, Chinese, Arabic, Hindi, Pidgin, Swahili, Hebrew
- RTL support where applicable (Hebrew, Arabic)
- Translation process (updated):
  - English source keys maintained in shared library
  - Batch update translation packs per release
  - Validation ensures all critical keys exist before deploy
  - Legal content edited in admin, stored in DB, cached, with English fallback

---

## Visualization Appendix (Mobile Charts)

- Custom bar chart implementation replaces `react-native-chart-kit` with high‑performance RN views
- Scaling uses shared utility `calculateOptimalScale` to match web

```typescript
export const calculateOptimalScale = (maxValue: number): number => {
  const scaleValue = maxValue * 1.05;
  if (scaleValue < 100) return Math.ceil(scaleValue / 10) * 10;
  if (scaleValue < 9900) return Math.ceil(scaleValue / 100) * 100;
  if (scaleValue < 999000) return Math.ceil(scaleValue / 1000) * 1000;
  return Math.ceil(scaleValue / 10000) * 10000;
};
```

Notes: full translations for tooltips/labels; feature flag wrapper allows rollback.

---

## Voting & Platform Rules

- Web‑app: users cannot vote
- Mobile apps: voting requires both email and phone verified, with GPS coordinates attached
- Anonymous poll creators are protected; do not surface creator username anywhere
- Votes are immutable; sequential votes allowed only on option change; all votes have timestamps
- Only Admins can delete polls

---

## Theming

- ThemeContext: `dark`, `light`, `rainbow`
- Homepage title/tagline use contrast‑aware colors

---

## API Surface (Pointers)

- Authentication, Users, Polls, Voting, Analytics, Forum/Comments, Notifications, Marketplace, Theme, Legal, Location Filtering
- See `API-REFERENCE.md` for endpoints and schemas

---

## Observability

- CloudWatch dashboards and alarms; structured application logs
- Admin metrics (timers/counters) for key flows; aggregate daily for dashboards

---

## References

- Production: `PRODUCTION-SETUP.md`
- Daily Admin: `DAILY-ADMIN-OPERATIONS.md`
- Support: `SUPPORT-OPERATIONS.md`

---

## API Reference Appendix (Schemas)

### Authentication

POST `/api/auth/register`

Request:

```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "securepassword",
  "phoneNumber": "+1234567890"
}
```

Response:

```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "username": "username",
    "isVerified": false,
    "userLevel": "bronze",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "token": "jwt_token"
}
```

POST `/api/auth/login`

Request:

```json
{ "email": "user@example.com", "password": "securepassword" }
```

---

### User Profile

GET `/api/user/profile`

Response:

```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "username": "username",
    "userLevel": "gold",
    "isVerified": true,
    "emailVerified": "2024-01-01T00:00:00Z",
    "phoneVerified": "2024-01-01T00:00:00Z",
    "preferredCategories": ["technology", "sports"],
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

PUT `/api/user/profile`

Request:

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "preferredCategories": ["technology", "programming"]
}
```

---

### Polls

POST `/api/polls/create`

Request:

```json
{
  "title": "What's your favorite programming language?",
  "description": "Choose one",
  "options": [
    { "text": "JavaScript", "color": "#F7DF1E" },
    { "text": "Python", "color": "#3776AB" }
  ],
  "categories": ["technology"],
  "endDate": "2024-12-31T23:59:59Z",
  "isAnonymous": false,
  "visibility": "public",
  "allowComments": true,
  "allowMultipleVotes": false,
  "locationFilterType": "GLOBAL",
  "locationFilterLocations": []
}
```

GET `/api/polls/{pollNumber}`

Response:

```json
{
  "success": true,
  "poll": {
    "id": "poll_id",
    "pollNumber": "POLL123456",
    "title": "What's your favorite programming language?",
    "options": [
      { "id": "option_id", "text": "JavaScript", "color": "#F7DF1E", "voteCount": 150, "percentage": 45.5 }
    ],
    "status": "active",
    "createdAt": "2024-01-01T00:00:00Z",
    "endDate": "2024-12-31T23:59:59Z",
    "isAnonymous": false,
    "visibility": "public",
    "totalVotes": 330
  }
}
```

---

### Votes (Mobile Only)

POST `/api/votes/cast`

Request:

```json
{
  "pollNumber": "POLL123456",
  "optionId": "option_id",
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

Response:

```json
{
  "success": true,
  "vote": {
    "id": "vote_id",
    "pollNumber": "POLL123456",
    "optionId": "option_id",
    "timestamp": "2024-01-01T12:00:00Z",
    "location": { "latitude": 40.7128, "longitude": -74.0060, "city": "New York", "country": "United States" }
  }
}
```

GET `/api/votes/history` (paginated)

---

### Analytics

GET `/api/analytics/poll/{pollNumber}`

GET `/api/analytics/vdt`

Notes:
- VDT requires `createdAt` + `userId` for latest‑vote logic; no alteration of votes.

---

### Marketplace

GET `/api/marketplace/listings` (paginated)

GET `/api/marketplace/bids` (user scoped, paginated)

POST `/api/marketplace/purchase`

Responses include listing data, highest bid, and transaction status where applicable.

---

### Legal & Translation

GET `/api/legal?page=<page>&lang=<lang>&platform=<platform>`

Response:

```json
{
  "success": true,
  "content": {
    "page": "privacy-policy",
    "language": "he",
    "content": "<div class=\"space-y-8\">...</div>",
    "title": "Privacy Policy",
    "lastUpdated": "2024-01-01T12:00:00Z",
    "isActive": true
  }
}
```

Admin PUT `/api/legal` updates entries; English fallback on missing locales.

---

### Errors

Structure:

```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "..." }
}
```

Common codes: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `RATE_LIMIT_EXCEEDED`, `VALIDATION_ERROR`, `INTERNAL_ERROR`.

