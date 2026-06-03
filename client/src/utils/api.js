import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 12000,
})

// Attach JWT to every request
api.interceptors.request.use((config) => {
  // Lazy import to avoid circular dependency
  const raw = localStorage.getItem('skillbridge-auth')
  if (raw) {
    try {
      const { state } = JSON.parse(raw)
      if (state?.token && state.token !== 'demo_token') {
        config.headers.Authorization = `Bearer ${state.token}`
      }
    } catch {}
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('skillbridge-auth')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Named API helpers ─────────────────────────────────────────────────────────

export const skillsAPI = {
  getAll: (params) => api.get('/skills', { params }),
  getById: (id) => api.get(`/skills/${id}`),
  create: (data) => api.post('/skills', data),
  update: (id, data) => api.patch(`/skills/${id}`, data),
  delete: (id) => api.delete(`/skills/${id}`),
  getMine: () => api.get('/skills/mine'),
}

export const sessionsAPI = {
  request: (data) => api.post('/sessions/request', data),
  accept: (id) => api.patch(`/sessions/${id}/accept`),
  start: (id) => api.patch(`/sessions/${id}/start`),
  end: (id) => api.patch(`/sessions/${id}/end`),
  cancel: (id) => api.patch(`/sessions/${id}/cancel`),
  getMine: (params) => api.get('/sessions/mine', { params }),
  getById: (id) => api.get(`/sessions/${id}`),
}

export const reviewsAPI = {
  create: (data) => api.post('/reviews', data),
  forUser: (userId) => api.get(`/reviews/user/${userId}`),
}

export const leaderboardAPI = {
  get: (limit) => api.get('/leaderboard', { params: { limit } }),
  myRank: () => api.get('/leaderboard/rank'),
}

export const verifyAPI = {
  generateQuiz: (skill) => api.post('/verify/quiz', { skill }),
  submitQuiz: (data) => api.post('/verify/submit', data),
}

export const chatAPI = {
  getRooms: () => api.get('/chat/rooms'),
  getHistory: (roomId, page = 1) => api.get(`/chat/rooms/${roomId}`, { params: { page } }),
}

export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markAllRead: () => api.patch('/notifications/read-all'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
}

export const pointsAPI = {
  getHistory: () => api.get('/points/history'),
}

export default api
