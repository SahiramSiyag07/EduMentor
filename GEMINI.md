# Student Mentorship System (EduMentor) - Gemini Context

This document provides essential context and instructions for AI agents (Gemini) working on the Student Mentorship System (EduMentor).

## Project Overview

EduMentor is a comprehensive MERN-stack platform connecting students with qualified teachers for online learning. It features real-time communication, booking management, and a high-security administrative backend.

### Core Technologies
- **Frontend:** React 18 (CRA), Tailwind CSS, Framer Motion, Recharts, Socket.io-client.
- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.io, JWT.
- **Real-time:** Socket.io for chat and signaling; WebRTC (simple-peer) for video conferencing.
- **DevOps:** Docker & Docker Compose, GitHub Actions (CI/CD).
- **Security:** Helmet, Express Rate Limit, custom Admin Security middleware with activity logging.

### Architecture
- **Client (`/client`):** A React Single Page Application (SPA).
    - `src/components/ui`: Atomic UI components.
    - `src/pages`: Feature-specific route components.
    - `src/contexts`: Global state management (Auth, Socket, Theme).
    - `src/services`: Centralized API communication layer using Axios.
- **Server (`/server`):** An Express API server.
    - `models/`: Mongoose schemas for Users, Admins, Bookings, Meetings, Messages.
    - `routes/`: API endpoints grouped by feature.
    - `middleware/`: Authentication and security logic.
    - `index.js`: Entry point, Socket.io initialization, and static file serving.

## Building and Running

### Prerequisites
- Node.js v18+
- MongoDB instance (local or Atlas)

### Commands
- **Install All Dependencies:** `npm run install-all` (Installs root and client node_modules).
- **Development Mode:** `npm run dev` (Runs server and client concurrently).
- **Start Server Only:** `npm run server` or `npm start`.
- **Start Client Only:** `npm run client`.
- **Build Frontend:** `npm run build` (Builds React app into `client/build`).
- **Run Tests:** `cd client && npm test`.
- **Linting:** `npm run lint` or `npm run lint:fix`.

### Docker
- **Full Stack:** `docker-compose up --build`.

## Development Conventions

### General
- **Functional Components:** Prefer functional components with React Hooks.
- **State Management:** Use Context API for global state (Auth, Theme, Sockets).
- **API Calls:** Always use the centralized `api.js` service in the client for consistency and error handling.
- **Styling:** Use Tailwind CSS utility classes. Avoid custom CSS unless necessary.

### Backend
- **Security First:** All admin routes MUST use `adminAuth` and `checkPermission` middleware.
- **Logging:** Use `logAdminActivity` for any sensitive administrative actions.
- **Validation:** Use `express-validator` for incoming request payloads.
- **Controller Logic:** Keep routes lean; move complex logic to controllers (though many routes currently have logic inline).

### Frontend
- **Lazy Loading:** Routes should be lazy-loaded using `React.lazy` and `Suspense` for performance.
- **Responsiveness:** Ensure all UI components are mobile-friendly via Tailwind's responsive prefixes.
- **Feedback:** Use `react-toastify` for user notifications on API success/failure.

### Testing
- **Unit/Integration:** Found in `client/src/__tests__`. Add new tests for any UI components or critical logic.

## Key Files
- `server/index.js`: Main server & Socket.io logic.
- `client/src/App.js`: Frontend routing.
- `client/src/services/api.js`: All API request definitions.
- `server/middleware/adminSecurity.js`: Critical security logic.
- `.env`: (Local only) Environment configurations. Refer to `.env.example`.
