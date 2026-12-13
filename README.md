![CI](https://github.com/abhiram-s24/opspulse/actions/workflows/ci.yml/badge.svg)

# OpsPulse

A service uptime and incident tracker. Register the URLs you care about, and OpsPulse checks them automatically, records response times, and opens an incident when a service keeps failing.

## The problem it solves

Small teams often don't know a service is down until a user complains, and they have no record of what happened. OpsPulse monitors services, keeps a history, and tracks incidents with severity and notes.

## Features

- **Auth:** register and log in with JWT. Each user only sees their own data.
- **Services:** create, edit and delete monitored URLs (name, URL, check interval, expected status code).
- **Automated health checks:** a cron job runs every minute, checks services that are due, and stores status and response time.
- **Incidents:** opens automatically after 3 consecutive failures and closes when the service recovers. Users can change severity and add notes.
- **Dashboard:** up/down cards, response-time chart (Recharts), paginated check history.
- **Filters and pagination** on checks and incidents.
- **Security:** bcrypt password hashing, helmet, rate limiting, CORS allowlist, zod validation, and an SSRF guard that rejects localhost and private IP addresses.

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas, Mongoose |
| Backend | Node.js, Express 5, node-cron, axios, zod, jsonwebtoken, bcryptjs |
| Frontend | React (Vite), React Router, Axios, Recharts |
| Testing | Jest, Supertest |
| CI | GitHub Actions |

## Architecture

```
opspulse/
├── client/                 React app (Vite)
│   └── src/
│       ├── api/            axios instance and API calls
│       ├── context/        AuthContext
│       ├── components/     StatusCard, ServiceForm, ResponseChart, ProtectedRoute
│       └── pages/          Login, Register, Dashboard, ServiceDetail, Incidents
├── server/
│   └── src/
│       ├── config/         env and database connection
│       ├── models/         User, Service, CheckResult, Incident
│       ├── routes/         URL to controller mapping
│       ├── controllers/    HTTP layer
│       ├── services/       health check and incident logic
│       ├── jobs/           node-cron scheduler
│       ├── middleware/     auth, validate, errorHandler
│       ├── validators/     zod schemas
│       ├── utils/          ApiError, asyncHandler, urlGuard
│       └── tests/          Jest and Supertest
├── docs/                   Code0 log
└── .github/workflows/      CI
```

**Request flow:** React → Express route → `protect` middleware (JWT) → `validate` middleware (zod) → controller → Mongoose.

**Check flow:** cron (every minute) → find due services → `checkUrl` (axios) → save `CheckResult` → `applyCheckResult` updates the failure counter and opens or closes an incident.

**Data model**

- `User`: name, email (unique), hashed password
- `Service`: owner, name, url, intervalMin, expectedStatus, isActive, lastCheckedAt, consecutiveFailures
- `CheckResult`: service, status, statusCode, responseMs, error, checkedAt. Has a compound index `{ service, checkedAt }` and a TTL index that deletes records after 30 days.
- `Incident`: service, owner, startedAt, resolvedAt, severity, notes

## API

All error responses use `{ success, message, errors }`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user (auth) |
| GET, POST | `/api/services` | List or create services |
| GET, PUT, DELETE | `/api/services/:id` | One service |
| GET | `/api/services/:id/checks?page=&limit=&from=&to=` | Paginated check history |
| GET | `/api/incidents?status=&sever
