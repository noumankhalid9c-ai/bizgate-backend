# BizGate Backend API

Separate Node.js + Express + MongoDB API.

## Setup

```bash
cd bizgate-backend
npm install
npm run seed
npm run dev
```

API: http://localhost:5000

## Auth endpoints

- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me` — Bearer token required
- `POST /api/auth/logout` — Bearer token required

Admin UI is in the frontend: `/admin/login`
