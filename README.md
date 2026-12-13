![CI](https://github.com/abhiram-s24/opspulse/actions/workflows/ci.yml/badge.svg)

# OpsPulse

A service uptime and incident tracker. Register the URLs you care about, and OpsPulse checks them automatically, records response times, and opens an incident when a service keeps failing.

## Features

- **Auth:** register and log in with JWT. Each user only sees their own data.
- **Services:** create, edit and delete monitored URLs (name, URL, check interval, expected status code).
- **Automated health checks:** a cron job runs every minute, checks services that are due, and stores status and response time.
- **Incidents:** opens automatically after 3 consecutive failures and closes when the service recovers. Severity and notes can be edited.
- **Dashboard:** up/down cards, response-time chart (Recharts), paginated check history.
- **Security:** bcrypt, helmet, rate limiting, CORS allowlist, zod validation, and an SSRF guard that rejects localhost and private IPs.

## Tech stack

MongoDB Atlas + Mongoose, Node.js + Express 5, React (Vite) + Recharts, node-cron, zod, JWT, Jest + Supertest, GitHub Actions.

## Architecture

- `client/`: React app (api, context, components, pages)
- `server/src/`: config, models, routes, controllers, services (health check and incident logic), jobs (cron), middleware, validators, utils, tests
- `docs/`: Code0 log
- `.github/workflows/`: CI

Check flow: cron (every minute) finds due services, `checkUrl` pings them, a `CheckResult` is saved, and `applyCheckResult` updates the failure counter and opens or closes an incident. `CheckResult` has a compound index and a 30-day TTL index.

## Setup and run

Requirements: Node.js 22+, a MongoDB Atlas cluster.

```bash
git clone https://github.com/abhiram-s24/opspulse.git
cd opspulse/server && npm install && cp .env.example .env
cd ../client && npm install
```

Fill `server/.env` (PORT=5001, MONGO_URI, JWT_SECRET, CLIENT_URL=http://localhost:5173) and `client/.env` (VITE_API_URL=http://localhost:5001/api). Port 5001 is used because macOS AirPlay occupies 5000.

```bash
cd server && npm run dev     # terminal 1
cd client && npm run dev     # terminal 2
```

Open http://localhost:5173, register, and add a service such as https://example.com.

## Testing

```bash
cd server && npm test
```

14 tests (incident state machine, auth, services, SSRF rejection, cross-user access) pass locally and in CI. API tests use a dedicated `opspulse_test` database and need a `TEST_MONGO_URI` secret in CI.

## AI development experience (Code0)

Code0 initially showed "Not logged in"; I fixed it with CodeZero: Connect OpenRouter and free models, and never pasted secrets into prompts. Log: `docs/code0-log.md`.

- **Activity 1, project structure:** Code0 proposed a layered structure. I rejected TypeScript, alert rules, Socket.io, Redis, a public status page and per-monitor cron jobs as out of scope, and used one cron job.
- **Activities 2, 3, 5:** not completed with Code0 in the time available. I verified indexes in Compass and wrote and ran the tests myself.
- **Activity 4, debugging (real bugs fixed):** AirPlay holding port 5000; circular require hiding `checkUrl`; duplicate server processes creating duplicate checks; cron timing skipping a 1-minute service; CORS origin misconfigured; in-memory MongoDB failing in Jest; CI secret missing.

## Known limitations

- JWT stored in localStorage (XSS exposure).
- SSRF guard checks hostnames only (DNS rebinding not covered).
- Cron assumes a single server instance.
- Not deployed; no screenshots included.
- Atlas allows 0.0.0.0/0 so CI can connect; protected by the database password.
- No email or Slack alerts.

## Author

Abhiram Sikakolli
