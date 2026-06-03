import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../utils/api.js'

// Demo user — used when backend is not reachable
const DEMO_USER = {
  _id: 'u_arjun',
  name: 'Arjun Kumar',
  handle: 'arjunk',
  college: 'SRM Institute',
  year: '3rd Year',
  branch: 'CSE',
  points: 320,
  avgRating: 4.8,
  sessionsGiven: 6,
  sessionsReceived: 4,
  badges: ['Top Teacher', 'Verified Expert'],
  avatar: '',
  avatarInitials: 'AK',
  avatarColor: 'purple',
  skills: [
    { name: 'Python & ML', level: 'Advanced', verified: true, proficiency: 85, sessions: 3 },
    { name: 'Data Science', level: 'Intermediate', verified: true, proficiency: 65, sessions: 2 },
    { name: 'Django REST API', level: 'Intermediate', verified: false, proficiency: 55, sessions: 1 },
    { name: 'SQL & PostgreSQL', level: 'Beginner', verified: false, proficiency: 35, sessions: 0 },
  ],
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      // ── Real API login ──────────────────────────────────────────────────────
      login: async (credentials) => {
        try {
          const { data } = await api.post('/auth/login', credentials)
          set({ user: data.user, token: data.token })
          return { success: true }
        } catch (err) {
          // Demo fallback — works without a running backend
          if (credentials.email && credentials.password) {
            set({ user: DEMO_USER, token: 'demo_token' })
            return { success: true, demo: true }
          }
          return { success: false, error: err.response?.data?.message || 'Login failed' }
        }
      },

      // ── Real API register ──────────────────────────────────────────────────
      register: async (data) => {
        try {
          const res = await api.post('/auth/register', data)
          set({ user: res.data.user, token: res.data.token })
          return { success: true }
        } catch (err) {
          // Demo fallback
          const newUser = { ...DEMO_USER, name: data.name, handle: data.handle, points: 50 }
          set({ user: newUser, token: 'demo_token' })
          return { success: true, demo: true }
        }
      },

      // ── Fetch current user from backend ────────────────────────────────────
      fetchMe: async () => {
        try {
          const { data } = await api.get('/auth/me')
          set({ user: data.user })
        } catch {
          // Keep existing user if token is still valid locally
        }
      },

      logout: () => set({ user: null, token: null }),

      // ── Local state helpers (used by demo mode) ───────────────────────────
      updatePoints: (delta) => {
        const { user } = get()
        if (!user) return
        set({ user: { ...user, points: Math.max(0, user.points + delta) } })
      },

      addSkill: (skill) => {
        const { user } = get()
        if (!user) return
        set({ user: { ...user, skills: [...user.skills, skill] } })
      },

      verifySkill: (skillName) => {
        const { user } = get()
        if (!user) return
        set({
          user: {
            ...user,
            skills: user.skills.map((s) =>
              s.name === skillName ? { ...s, verified: true } : s
            ),
            points: user.points + 20,
          },
        })
      },

      updateUser: (updates) =>
        set((s) => ({ user: { ...s.user, ...updates } })),
    }),
    { name: 'skillbridge-auth' }
  )
)
