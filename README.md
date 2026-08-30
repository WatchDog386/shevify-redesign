# Shevify Redesign

Frontend + backend architecture for a role-based video workflow platform.

## Architecture

- Frontend (this root folder): React + Vite + Tailwind
- Backend: `backend/` folder (Express + TypeScript)
- Auth and database: Supabase
- Roles:
1. Client dashboard
2. Reviewer dashboard (admin allocator)
3. Editor dashboard

## Frontend Setup

1. Install dependencies

```bash
npm install
```

2. Create frontend env file

Copy `.env.example` to `.env` and set values:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_BACKEND_URL=http://localhost:4000
VITE_PAYSTACK_PUBLIC_KEY=pk_test_YOUR_TEST_KEY_HERE
VITE_PAYSTACK_CURRENCY=USD
```
Remember to never commit real live keys to version control; use your hosting platform’s environment variables for production.

3. Start frontend

```bash
npm run dev
```

## Backend Setup

1. Move into backend folder

```bash
cd backend
```

2. Install backend dependencies

```bash
npm install
```

3. Create backend env file

Copy `backend/.env.example` to `backend/.env` and set values.

4. Start backend

```bash
npm run dev
```

## Run Frontend + Backend With One Command

From the project root:

```bash
npm run dev:full
```

This starts Vite (frontend) and the Express backend together in one terminal session.

## Supabase SQL

Run `backend/supabase/schema.sql` in Supabase SQL editor to create tables and RLS policies.

## Main Routes

- Frontend
1. `/login`
2. `/dashboard/client`
3. `/dashboard/reviewer`
4. `/dashboard/editor`

- Backend
1. `GET /api/health`
2. `GET /api/auth/me`
3. `GET /api/dashboard/client`
4. `GET /api/dashboard/reviewer`
5. `GET /api/dashboard/editor`
6. `POST /api/requests`
7. `PATCH /api/requests/:requestId/assign`
8. `PATCH /api/requests/:requestId/status`
9. `POST /api/requests/:requestId/comments`
