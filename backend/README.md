# Shevify Backend

Express + TypeScript backend for role-based video workflow management with Supabase authentication and database access.

## Quick Start

1. Install dependencies

```bash
cd backend
npm install
```

2. Add environment variables

Copy `.env.example` to `.env` and fill values.

`FRONTEND_ORIGIN` accepts a comma-separated list of exact origins and wildcard patterns (for example `http://localhost:8080,https://shevify-redesign.vercel.app,https://shevify-redesign-*.vercel.app`).

3. Start development server

```bash
npm run dev
```

Server starts on `http://localhost:4000` by default.

## API Overview

- `GET /api/health`
- `GET /api/auth/me` (authenticated)
- `GET /api/dashboard/client` (client)
- `GET /api/dashboard/reviewer` (reviewer)
- `GET /api/dashboard/editor` (editor)
- `POST /api/requests` (client)
- `PATCH /api/requests/:id/assign` (reviewer)
- `PATCH /api/requests/:id/status` (reviewer or editor)
- `POST /api/requests/:id/comments` (all authenticated roles)

## Supabase Setup

Run SQL in `backend/supabase/schema.sql` to create tables and RLS policies.

## Frontend Integration

In the frontend root `.env`:

```env
VITE_BACKEND_URL=http://localhost:4000
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```
