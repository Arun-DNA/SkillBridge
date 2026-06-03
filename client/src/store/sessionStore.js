import { create } from 'zustand'
import api from '../utils/api.js'

const MOCK_SESSIONS = [
  {
    _id: 'sess1',
    skill: 'React Context API',
    status: 'active',
    mentor: { name: 'Sana K.', avatar: 'SK', avatarColor: 'teal', _id: 'u_sana' },
    learner: { name: 'Arjun K.', avatar: 'AK', avatarColor: 'purple', _id: 'u_arjun' },
    duration: 60,
    startedAt: Date.now() - 1453 * 1000,
    scheduledAt: Date.now() - 1453 * 1000,
    roomId: 'room_sess1',
    skillId: 's1',
  },
]

const MOCK_NOTIFICATIONS = [
  { _id: 'n1', type: 'session_accepted', icon: 'arrows-exchange', iconColor: 'purple', text: 'Sana K. accepted your session request for **React Hooks**', time: '2 min ago', read: false },
  { _id: 'n2', type: 'points_earned', icon: 'coin', iconColor: 'gold', text: 'You earned **+50 pts** for your Python session with Ravi M.', time: '1 hr ago', read: false },
  { _id: 'n3', type: 'badge_awarded', icon: 'circle-check', iconColor: 'teal', text: 'Your **Python ML** skill is now verified ✓', time: '3 hr ago', read: true },
]

export const useSessionStore = create((set, get) => ({
  sessions: MOCK_SESSIONS,
  notifications: MOCK_NOTIFICATIONS,
  activeSession: MOCK_SESSIONS.find((s) => s.status === 'active') || null,

  fetchSessions: async () => {
    try {
      const { data } = await api.get('/sessions/mine')
      const sessions = data.data || []
      const mapped = sessions.map((s) => ({
        ...s,
        mentor: s.mentorId || s.mentor,
        learner: s.learnerId || s.learner,
      }))
      if (mapped.length > 0) {
        set({
          sessions: mapped,
          activeSession: mapped.find((s) => s.status === 'active') || null,
        })
      }
    } catch {
      // Keep mock data
    }
  },

  fetchNotifications: async () => {
    try {
      const { data } = await api.get('/notifications')
      if (data.data?.length > 0) set({ notifications: data.data })
    } catch {}
  },

  // Add a new session (called when user requests a session from SkillCard)
  addSession: (session) =>
    set((state) => ({
      sessions: [session, ...state.sessions],
      activeSession: session.status === 'active' ? session : state.activeSession,
    })),

  endSession: (sessionId) =>
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s._id === sessionId ? { ...s, status: 'completed' } : s
      ),
      activeSession: state.activeSession?._id === sessionId ? null : state.activeSession,
    })),

  markAllRead: async () => {
    try { await api.patch('/notifications/read-all') } catch {}
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }))
  },

  addNotification: (notif) =>
    set((state) => ({ notifications: [notif, ...state.notifications] })),

  unreadCount: () => get().notifications.filter((n) => !n.read).length,
}))
