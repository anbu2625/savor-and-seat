# Savor & Seat — Restaurant Reservation

## Requirements
- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Backend setup
1. Copy `.env.example` to `.env`.
2. Set `MONGO_URI` and a random `JWT_SECRET` (at least 32 characters).
3. Set `CLIENT_ORIGIN=http://localhost:3000`.
4. In this folder run `npm install`, then `npm run dev`.

Create or reset the manager account using the `MANAGER_NAME`, `MANAGER_EMAIL`, and `MANAGER_PASSWORD` values in `.env`:
`npm run create-manager`

## Frontend setup
In a second terminal:
`cd ../frontend`
`npm install`
`npm start`

Open http://localhost:3000.

## API notes
- `GET /api/health` — API and database status
- `GET /api/hotels` — restaurant list
- `POST /api/auth/register` and `POST /api/auth/login`
- `GET /api/reservations/availability` — current time-slot check
- Authenticated customer routes: `POST /api/reservations`, `GET /api/reservations/my`, `DELETE /api/reservations/:id`
- Manager-only routes: `GET /api/reservations`, `PUT /api/reservations/:id/status`

The reservation model keeps the original string userId format to reduce disruption to existing records. The customer reservation list refreshes every 10 seconds and the manager queue refreshes every 5 seconds. This is near-real-time polling, not a WebSocket push connection.

## Important limitations before public launch
This starter app checks overlapping reservations at the same restaurant and time. It does not yet model individual table inventory, seating capacity, payments, email/SMS notifications, rate limiting, audit logs, or production monitoring. Add these before treating it as a high-volume commercial booking service. Deploy the API and database with HTTPS and set `REACT_APP_API_URL` to the deployed API base URL.
