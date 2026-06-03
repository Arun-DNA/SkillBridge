# SkillBridge — Backend API

Node.js + Express + MongoDB + Redis + Socket.IO backend for the SkillBridge platform.

---

## Quick Start (local, no Docker)

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill in your environment variables
cp .env.example .env

# 3. Start MongoDB and Redis locally (or use Atlas + Upstash)

# 4. Run the API server
npm run dev

# 5. (Optional) Run the BullMQ background worker in a second terminal
npm run worker
```

Server starts on **http://localhost:5000**

---

## Quick Start (Docker — recommended)

```bash
cp .env.example .env   # fill in Cloudinary / SMTP / JWT secret
docker compose up --build
```

This spins up MongoDB, Redis, the API server, and the BullMQ worker together.

---

## Project Structure

```
src/
├── server.js              # Entry point: Express + Socket.IO
├── models/
│   ├── User.js            # Mongoose schema with bcrypt, rating helpers
│   ├── SkillPost.js       # Skill listing (full-text indexed)
│   ├── Session.js         # Session lifecycle (pending→active→completed)
│   ├── Message.js         # Chat messages per room
│   ├── Review.js          # Post-session reviews
│   ├── PointTransaction.js # Immutable points ledger
│   └── Notification.js    # In-app notifications
├── controllers/
│   ├── auth.controller.js
│   ├── skills.controller.js
│   ├── sessions.controller.js
│   ├── reviews.controller.js
│   ├── chat.controller.js
│   ├── leaderboard.controller.js
│   ├── verify.controller.js
│   ├── points.controller.js
│   └── upload.controller.js
├── routes/                # Express routers (one per resource)
├── services/
│   ├── points.service.js  # Central point mutation + Redis sync
│   ├── match.service.js   # Mentor scoring algorithm
│   ├── notification.service.js
│   └── quiz.service.js    # Quiz bank + optional OpenAI generation
├── sockets/
│   └── index.js           # Socket.IO: join_room, send_msg, session_end, typing
├── jobs/
│   ├── queues.js          # BullMQ queue definitions
│   └── worker.js          # BullMQ workers (email + notifications)
├── middleware/
│   ├── auth.js            # JWT protect + role guard
│   ├── errorHandler.js    # Global error handler
│   ├── rateLimiter.js     # express-rate-limit
│   └── validate.js        # Zod schema validator
└── utils/
    ├── db.js              # MongoDB connect
    ├── redis.js           # Redis + leaderboard helpers
    ├── jwt.js             # Sign / verify / revoke tokens
    ├── mailer.js          # Nodemailer + templates
    ├── cloudinary.js      # Image upload/delete
    └── apiError.js        # Custom operational error class
```

---

## API Reference

### Auth
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login → JWT |
| POST | `/api/auth/logout` | ✅ | Revoke token (Redis blocklist) |
| GET | `/api/auth/me` | ✅ | Get current user |
| PATCH | `/api/auth/me` | ✅ | Update profile |
| PATCH | `/api/auth/change-password` | ✅ | Change password |

### Skills
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/skills` | — | Feed (search, filter, paginate) |
| POST | `/api/skills` | ✅ | Post a skill (+20 pts) |
| GET | `/api/skills/mine` | ✅ | My skill posts |
| GET | `/api/skills/:id` | — | Single skill detail |
| PATCH | `/api/skills/:id` | ✅ | Edit skill |
| DELETE | `/api/skills/:id` | ✅ | Soft-delete skill |

### Sessions
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/sessions/request` | ✅ | Request a session (−30 pts) |
| GET | `/api/sessions/mine` | ✅ | My sessions |
| GET | `/api/sessions/:id` | ✅ | Session detail |
| PATCH | `/api/sessions/:id/accept` | ✅ | Mentor accepts → room created |
| PATCH | `/api/sessions/:id/start` | ✅ | Mark session active |
| PATCH | `/api/sessions/:id/end` | ✅ | End session (+50 pts to mentor) |
| PATCH | `/api/sessions/:id/cancel` | ✅ | Cancel + refund |

### Reviews
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/reviews` | ✅ | Submit review (5★ = +15 pts) |
| GET | `/api/reviews/user/:userId` | — | Get user's reviews |

### Chat
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/chat/rooms` | ✅ | List my rooms |
| GET | `/api/chat/rooms/:roomId` | ✅ | Paginated message history |

### Leaderboard
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/leaderboard` | — | Top N users (Redis → MongoDB fallback) |
| GET | `/api/leaderboard/rank` | ✅ | My current rank |

### Verify
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/verify/quiz` | ✅ | Generate 5 quiz questions |
| POST | `/api/verify/submit` | ✅ | Grade answers → badge + pts |

### Points
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/points/history` | ✅ | Paginated transaction log |

### Upload
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/upload/avatar` | ✅ | Upload avatar → Cloudinary |

---

## Socket.IO Events

**Client → Server**
| Event | Payload | Description |
|-------|---------|-------------|
| `join_room` | `{ roomId }` | Join session room |
| `send_msg` | `{ roomId, content, type }` | Send message |
| `session_end` | `{ sessionId }` | End the session |
| `typing_start` | `{ roomId }` | Broadcast typing indicator |
| `typing_stop` | `{ roomId }` | Stop typing indicator |

**Server → Client**
| Event | Payload | Description |
|-------|---------|-------------|
| `room_history` | `messages[]` | Last 50 messages on join |
| `receive_message` | `{ roomId, message }` | New message |
| `session_started` | `{ sessionId, startedAt }` | Session is now active |
| `session_ended` | `{ sessionId, endedBy }` | Session ended |
| `notification` | `{ type, title, body, ... }` | Real-time notification |
| `peer_joined` | `{ userId, name }` | Other user joined room |
| `peer_left` | `{ userId, name }` | Other user left room |
| `peer_typing` | `{ userId, name }` | Typing indicator |
| `peer_stopped_typing` | `{ userId }` | Stopped typing |

---

## Points Economy

| Action | Delta |
|--------|-------|
| Publish a skill post | +20 |
| Complete a teaching session | +50 |
| Receive a 5-star review | +15 |
| Request mentorship | −30 |
| Verify a skill (quiz) | +20 |
| No-show as mentor | −40 |

---

## Environment Variables

See `.env.example` for all variables. Minimum required to run:
- `MONGODB_URI`
- `JWT_SECRET`
- `REDIS_URL`

Optional (graceful fallback if missing):
- `CLOUDINARY_*` — avatar uploads disabled
- `SMTP_*` — emails skipped (logged to console)
- `OPENAI_API_KEY` — quiz falls back to local question bank
