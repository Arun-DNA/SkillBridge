# SkillBridge — Student Skill Exchange Platform

A full-stack MERN application where students **teach skills**, **request mentorship**, **chat in real-time**, and **earn points** in a self-sustaining skill economy.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, Zustand, React Query, Socket.IO client, Tailwind CSS |
| Backend | Node.js + Express (ESM), Socket.IO server |
| Database | MongoDB Atlas + Mongoose |
| Cache / Real-time | Redis (leaderboard sorted sets, session tracking, JWT blocklist) |
| Background Jobs | BullMQ workers (email + notifications) |
| Media | Cloudinary (avatar uploads) |
| Email | Nodemailer (SMTP / Mailtrap) |
| Auth | JWT with revocation via Redis blocklist |
| DevOps | Docker Compose, GitHub Actions CI |

---

## Quick Start (Local, no Docker)

### Prerequisites
- Node.js 20+
- MongoDB running locally or Atlas URI
- Redis running locally or Upstash URL

### 1. Clone and install
```bash
git clone <your-repo>
cd skillbridge

# Install all dependencies
npm run install:all
```

### 2. Configure server environment
```bash
cd server
cp .env.example .env
# Edit .env — set MONGODB_URI, REDIS_URL, JWT_SECRET
```

### 3. Run dev servers (both simultaneously)
```bash
cd ..   # back to root
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/health

> **Demo mode**: The frontend works without a running backend — it uses mock data. Any email + password will log you in. Connect the backend for full functionality.

---

## Quick Start (Docker Compose)

```bash
cd skillbridge
cp server/.env.example server/.env
# Edit server/.env

docker compose up --build
```

This starts: MongoDB, Redis, Express server, Vite dev server — all wired together.

---

## Project Structure

```
skillbridge/
├── client/                          # React + Vite frontend
│   ├── src/
│   │   ├── components/              # Layout, SkillCard, Avatar, Modals, etc.
│   │   ├── pages/                   # Feed, Leaderboard, Chat, Profile, Session
│   │   ├── store/                   # Zustand stores (auth, skill, session, chat)
│   │   ├── hooks/                   # useSocket, useTimer
│   │   └── utils/api.js             # Axios instance + named API helpers
│   ├── vite.config.js               # Proxy to backend
│   └── package.json
│
├── server/                          # Express + Node.js backend
│   └── src/
│       ├── server.js                # Entry point
│       ├── controllers/             # auth, skills, sessions, chat, leaderboard…
│       ├── models/                  # User, SkillPost, Session, Message, Review…
│       ├── routes/                  # Express routers with Zod validation
│       ├── services/                # points.service, match.service, quiz.service
│       ├── sockets/index.js         # Socket.IO event handlers
│       ├── jobs/                    # BullMQ queues + workers
│       ├── middleware/              # auth (JWT), errorHandler, rateLimiter
│       └── utils/                   # db, redis, jwt, mailer, cloudinary
│
├── docker-compose.yml               # Full stack orchestration
└── package.json                     # Root dev scripts
```

---

## API Reference

### Auth
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | — | Register + get JWT |
| POST | /api/auth/login | — | Login + get JWT |
| POST | /api/auth/logout | ✓ | Revoke token (Redis blocklist) |
| GET | /api/auth/me | ✓ | Get current user |
| PATCH | /api/auth/me | ✓ | Update profile |

### Skills
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /api/skills | — | Feed (text search, level filter, sort) |
| POST | /api/skills | ✓ | Create skill post (+20 pts) |
| GET | /api/skills/mine | ✓ | My skill posts |
| PATCH | /api/skills/:id | ✓ | Update |
| DELETE | /api/skills/:id | ✓ | Soft-delete |

### Sessions (Mentorship)
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/sessions/request | ✓ | Request session (charges points) |
| PATCH | /api/sessions/:id/accept | ✓ | Accept (creates Socket room) |
| PATCH | /api/sessions/:id/start | ✓ | Mark active |
| PATCH | /api/sessions/:id/end | ✓ | Mark complete (+50 pts to mentor) |
| PATCH | /api/sessions/:id/cancel | ✓ | Cancel (refunds learner) |
| GET | /api/sessions/mine | ✓ | My sessions (filter by role/status) |

### Other
| Method | Route | Description |
|---|---|---|
| GET | /api/leaderboard | Top earners (Redis sorted set) |
| GET | /api/leaderboard/rank | My rank |
| POST | /api/reviews | Submit review (5★ gives +15 pts) |
| POST | /api/verify/quiz | Get skill verification quiz |
| POST | /api/verify/submit | Submit answers + earn badge |
| GET | /api/chat/rooms | My chat rooms |
| GET | /api/chat/rooms/:roomId | Message history |
| GET | /api/notifications | In-app notifications |

---

## Points Economy

| Action | Points |
|---|---|
| Register | +50 (starting balance) |
| Publish a skill post | +20 |
| Complete a teaching session | +50 |
| Receive a 5-star review | +15 bonus |
| Verify a skill (quiz) | +20 |
| Request mentorship | −30 |
| No-show as mentor | −40 |

---

## Socket.IO Events

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `join_room` | `{ roomId }` | Join a session chat room |
| `send_msg` | `{ roomId, content, type }` | Send message |
| `session_end` | `{ sessionId }` | End session |
| `typing_start` | `{ roomId }` | Start typing indicator |
| `typing_stop` | `{ roomId }` | Stop typing indicator |

### Server → Client
| Event | Payload | Description |
|---|---|---|
| `room_history` | `Message[]` | Chat history on join |
| `receive_message` | `{ roomId, message }` | New message |
| `notification` | `Notification` | In-app notification |
| `session_started` | `{ sessionId, startedAt }` | Session went live |
| `session_ended` | `{ sessionId, endedBy }` | Session completed |
| `peer_joined` | `{ userId, name }` | Peer entered room |
| `peer_left` | `{ userId }` | Peer left room |
| `peer_typing` | `{ userId, name }` | Peer is typing |

---

## Environment Variables

```env
# server/.env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/skillbridge
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Cloudinary (free tier — cloudinary.com)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Email (use Mailtrap for dev — mailtrap.io)
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=
SMTP_PASS=

# Optional: AI quiz generation
OPENAI_API_KEY=
```

---

## Deploying to Production

- **Backend**: Deploy to [Render](https://render.com) (free tier works)
- **Frontend**: Deploy to [Vercel](https://vercel.com) — set `VITE_API_URL` and `VITE_SOCKET_URL` env vars
- **MongoDB**: [MongoDB Atlas](https://www.mongodb.com/atlas) free tier
- **Redis**: [Upstash](https://upstash.com) free tier (REST-compatible)
