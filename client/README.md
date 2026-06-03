# SkillBridge — Student Skill Exchange Frontend

A production-grade React + Vite frontend for the SkillBridge platform where **skills are the currency**.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — log in with any email + password.

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| React Router v6 | Client-side routing |
| Zustand | Global state (auth, skills, sessions, chat) |
| React Hook Form + Zod | Form validation |
| Socket.IO client | Real-time (ready for backend) |
| React Hot Toast | Toast notifications |
| date-fns | Date formatting |
| Lucide React | Icon library |
| CSS Modules | Component-scoped styles |
| Vite | Build tool |

---

## Project Structure

```
src/
├── components/
│   ├── Avatar.jsx              # Reusable avatar with gradient colors
│   ├── Layout.jsx              # Sidebar + topbar shell
│   ├── SkillCard.jsx           # Skill post card with request button
│   ├── SessionTimer.jsx        # Live countdown timer widget
│   ├── QuizModal.jsx           # AI skill verification quiz
│   ├── AddSkillModal.jsx       # Post a new skill form
│   └── NotificationsPanel.jsx  # Dropdown notification list
├── pages/
│   ├── LoginPage.jsx           # Auth (login + register)
│   ├── FeedPage.jsx            # Main skill feed + right panel
│   ├── LeaderboardPage.jsx     # Podium + ranked table
│   ├── ChatPage.jsx            # Session messaging rooms
│   ├── ProfilePage.jsx         # My profile + skill bars + quiz launch
│   └── SessionPage.jsx         # Live session room with code workspace
├── store/
│   ├── authStore.js            # Zustand: user, points, login/logout
│   ├── skillStore.js           # Zustand: skill posts, filters
│   ├── sessionStore.js         # Zustand: sessions, notifications
│   └── chatStore.js            # Zustand: rooms, messages
├── hooks/
│   ├── useSocket.js            # Socket.IO hook (connect to backend)
│   └── useTimer.js             # Countdown timer hook
└── utils/
    └── api.js                  # Axios instance + API endpoints
```

---

## Connecting the Backend

1. **Auth**: Replace `useAuthStore.login()` mock with real `POST /api/auth/login` call in `src/store/authStore.js`

2. **Skills Feed**: In `src/store/skillStore.js`, replace `MOCK_SKILLS` with `GET /api/skills`

3. **Socket.IO**: In `src/hooks/useSocket.js`, remove `autoConnect: false` and set `VITE_SOCKET_URL` in `.env`

4. **Leaderboard**: Replace hardcoded data in `LeaderboardPage.jsx` with `GET /api/leaderboard`

---

## Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Points Economy (Frontend)

| Action | Delta |
|--------|-------|
| Publish a skill | +20 pts |
| Complete teaching session | +50 pts |
| Receive 5-star review | +15 pts |
| Verify a skill (quiz) | +20 pts |
| Request mentorship | −30 pts |

All point mutations go through `useAuthStore.updatePoints(delta)` — wire this to `POST /api/points` in production.

---

## Features Implemented

- ✅ Login / Register with form validation (Zod)
- ✅ Skill feed with search, tab filters, level filters
- ✅ Skill cards with verified badges, level pills, request button
- ✅ Post a new skill modal with icon/color picker
- ✅ Live session countdown timer
- ✅ Leaderboard with podium + ranked table
- ✅ Session chat rooms with code block rendering
- ✅ Profile page with skill proficiency bars
- ✅ Skill verification quiz (5 questions, correct/wrong reveal)
- ✅ Points widget with economy breakdown
- ✅ Notifications panel
- ✅ Socket.IO hook ready for backend connection
- ✅ Axios API utility with JWT interceptor
- ✅ Zustand persist for auth (survives page refresh)
