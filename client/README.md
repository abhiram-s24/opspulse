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
| GET | `/api/incidents?status=&severity=&page=` | List incidents |
| PATCH | `/api/incidents/:id` | Change severity |
| POST | `/api/incidents/:id/notes` | Add a note |

## Setup

**Requirements:** Node.js 22 or later, and a MongoDB Atlas cluster (free tier is fine).

```bash
git clone https://github.com/abhiram-s24/opspulse.git
cd opspulse

cd server && npm install
cp .env.example .env        # then fill in your values
cd ../client && npm install
```

**`server/.env`**

```
PORT=5001
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/opspulse?retryWrites=true&w=majority
JWT_SECRET=generate_with_node_crypto_randomBytes_32_hex
CLIENT_URL=http://localhost:5173
```

Generate a secret with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**`client/.env`**

```
VITE_API_URL=http://localhost:5001/api
```

Port 5001 is used because macOS AirPlay Receiver occupies port 5000. In Atlas, add your IP to Network Access.

## Run

Use two terminals:

```bash
# Terminal 1: API
cd server && npm run dev

# Terminal 2: client
cd client && npm run dev
```

Open http://localhost:5173, register, and add a service such as `https://example.com`. The first check runs within a minute.

## Testing

```bash
cd server && npm test
```

- Unit tests for the incident state machine (opens at 3 failures, no duplicates, closes on recovery).
- API tests for auth and services (validation, duplicate email, wrong password, missing token, SSRF rejection, cross-user access returns 404).
- API tests run against a dedicated `opspulse_test` database on the same cluster. The test setup refuses to run against any other database name.
- 14 tests pass locally and in GitHub Actions. CI needs a `TEST_MONGO_URI` repository secret.

## AI development experience (Code0)

I used the Code0 VS Code extension during development. Setup note: Code0 initially showed "Not logged in" and `/login` was unavailable. I fixed it with the **CodeZero: Connect OpenRouter** command and free models. Because prompts go to OpenRouter and its model providers, I never pasted `.env` contents or secrets into Code0.

The log is in [`docs/code0-log.md`](docs/code0-log.md).

### Activity 1: Project structure
- **Task:** decide the folder structure for the MERN app.
- **How Code0 helped:** it proposed a layered structure (routes, controllers, services, models), separate app and server entry files, and a client API layer.
- **What I verified independently:** I compared it with my own plan and checked each suggestion against the 72-hour scope and my JavaScript and Vite setup.
- **What I changed or rejected:** it suggested TypeScript, alert rules, Socket.io, Redis, a public status page and one cron job per monitor. I rejected these as out of scope and used a single cron job that finds due services. I also used Bearer-token JWT instead of HttpOnly cookies.
- **Outcome:** a smaller JavaScript structure that I can fully explain.

### Activities 2, 3 and 5: not completed with Code0
I did not get to run Code0 for the auth security review, the index review or test generation within the time limit. I did these myself:
- Verified the compound and TTL indexes on `CheckResult` in MongoDB Compass.
- Tested auth failure cases (400, 401, 409) with curl and automated tests.
- Wrote 14 tests covering auth, services, SSRF rejection, ownership and the incident logic.

### Activity 4: Debugging
Real bugs I diagnosed and fixed:
- Empty `curl` responses on port 5000. The response header showed `Server: AirTunes`, so macOS AirPlay owns that port. I moved the API to 5001.
- No checks were saved. A circular-dependency warning showed `checkUrl` was undefined because the wrong code was in the file, and `Promise.allSettled` hid the error. I fixed the file and added logging of rejected checks.
- Duplicate checks one second apart. `ps aux` showed several server processes, each with its own cron job.
- An incident never opened. A cron tick lands slightly before a full interval has passed, so a 1-minute service was skipped every other tick. I added a 5-second tolerance.
- Registration failed with only "Registration failed". The browser console showed the allowed origin was `localhost:5001`, because `CLIENT_URL` held the API port.
- The in-memory MongoDB failed with a driver handshake error inside Jest. I switched to a dedicated Atlas test database.
- CI failed with a missing and then an invalid `MONGO_URI`. I added the `TEST_MONGO_URI` secret and corrected its value.

## Known limitations

- The JWT is stored in `localStorage`, which is exposed to XSS. HttpOnly cookies would be safer.
- The SSRF guard checks the hostname text only. A public domain that resolves to a private IP (DNS rebinding) would pass.
- The cron job assumes a single server instance. Multiple instances would create duplicate checks.
- Checks only run while the server process is running (free hosting tiers sleep).
- No email or Slack alerts, no teams or roles.
- Atlas allows connections from `0.0.0.0/0` so CI and hosting can connect. Access relies on a strong database password.
- Tests need a MongoDB connection string and write to an `opspulse_test` database.
- The app is not deployed. It runs locally with the steps above.
- Screenshots are not included in this version.
- Dev tooling reports moderate npm audit findings. They were not force-fixed.

## Author

Abhiram Sikakolli