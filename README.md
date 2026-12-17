# Savor & Seat — upgraded restaurant reservation app

This is an upgraded copy of the uploaded React + Express + MongoDB project. The original uploaded archive is not modified.

## Setup on Windows / VS Code

### 1. Backend
Open Terminal 1:

```powershell
cd backend
copy .env.example .env
```

Edit `backend/.env` and set:
- `MONGO_URI` to your local MongoDB URI or MongoDB Atlas connection string.
- `JWT_SECRET` to a new random secret with at least 32 characters.
- `MANAGER_EMAIL` and `MANAGER_PASSWORD` to credentials you choose. Manager password must be at least 12 characters.

Then run:

```powershell
npm install
npm run create-manager
npm run dev
```

Keep this terminal open. The API should listen on port 5000.

### 2. Frontend
Open Terminal 2:

```powershell
cd frontend
npm install
npm start
```

Open http://localhost:3000.

### 3. Test
- Register a normal customer account.
- Sign in as the customer and create a reservation.
- Sign out.
- Sign in with the manager credentials from `backend/.env`.
- The manager dashboard refreshes every five seconds and can confirm/cancel requests.

## What changed
- Replaced the old static welcome page with a responsive restaurant landing page.
- Added layered CSS 3D perspective, floating/orbit effects, card depth, and motion transitions.
- Connected the frontend to a configurable API base URL.
- Added consistent ESM backend modules and loaded environment configuration at startup.
- Added registration/login with hashed passwords and signed JWTs.
- Added customer-owned reservations and manager-only reservation administration while retaining the original string userId storage format.
- Added restaurant listing and time-slot availability checks.
- Added automatic refresh for customer and manager reservation lists.

## Important production limitations
- The dashboard uses 5-second polling, not WebSocket push.
- Availability checks are based on overlapping reservations per restaurant, not an inventory of individually assigned tables. High-concurrency production booking needs an atomic slot-locking/transaction design and explicit table/capacity management.
- Email/SMS notifications, payment processing, rate limiting, audit logging, deployment configuration, monitoring, backups and production security review are not included.
- Restaurant data is currently a small sample list; replace it with verified restaurant records before public launch.

## Security
Never commit `.env` files or share their values. The uploaded archive contained a backend `.env`; this upgraded archive deliberately excludes it. Rotate the MongoDB credentials and JWT secret from the original `.env` before using the project further. `.env.example` contains placeholders only.
