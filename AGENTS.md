# AGENTS.md - Student Mentorship System

## Commands

```bash
npm run dev      # Server (5000) + Client (3000)
npm run server  # Server only
npm run client  # Client only
npm run build   # Client production build
npm run install-all
cd client && npm test  # Jest tests
```

## Architecture

- **Backend**: Express.js + MongoDB + Socket.io
- **Frontend**: React (port 3000) → proxies API to 5000
- **Server**: Also serves React build + SPA fallback (* route)

## Key Files

- `.env`: Required (MongoDB, JWT, email config)
- `server/index.js`: Entry point, routes, Socket.io
- `server/middleware/adminSecurity.js`: Security headers, IP blocking

## API Routes

`/api/auth`, `/api/users`, `/api/teachers`, `/api/bookings`, `/api/chat`, `/api/meetings`, `/api/admin`

## Setup

1. MongoDB must be running before `npm run server`
2. Client uses Tailwind CSS (configured in `client/tailwind.config.js`)

## Default Admin

- Email: `admin@system.com`
- Password: `admin123`

## Testing

Client: `cd client && npm test` (Jest with react-scripts)