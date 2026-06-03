import { create } from 'zustand'
import api from '../utils/api.js'

const MOCK_ROOMS = [
  {
    _id: 'room_sess1', sessionId: 'sess1', skill: 'React Context API', status: 'live',
    peer: { name: 'Sana K.', avatar: 'SK', avatarColor: 'teal', _id: 'u_sana' },
    lastMessage: 'useEffect cleanup functions...', lastTime: '2m', unread: 2,
  },
  {
    _id: 'room_sess2', sessionId: 'sess2', skill: 'DSA — Arrays & Trees', status: 'completed',
    peer: { name: 'Vijay K.', avatar: 'VK', avatarColor: 'pink', _id: 'u_vijay' },
    lastMessage: 'Great session! Review done ✓', lastTime: '1h', unread: 0,
  },
]

const MOCK_MESSAGES = {
  room_sess1: [
    { _id: 'm1', senderId: 'u_sana', content: 'Hey! Ready to start the React Context session?', type: 'text', createdAt: new Date(Date.now() - 20 * 60000).toISOString() },
    { _id: 'm2', senderId: 'u_arjun', content: "Yes! I've been struggling with prop drilling.", type: 'text', createdAt: new Date(Date.now() - 19 * 60000).toISOString() },
    { _id: 'm3', senderId: 'u_sana', content: "Let's start with a simple example:", type: 'text', createdAt: new Date(Date.now() - 18 * 60000).toISOString() },
    { _id: 'm4', senderId: 'u_sana', content: `const ThemeContext = createContext();\n\nfunction App() {\n  return (\n    <ThemeContext.Provider value="dark">\n      <Child />\n    </ThemeContext.Provider>\n  );\n}`, type: 'code', createdAt: new Date(Date.now() - 17 * 60000).toISOString() },
    { _id: 'm5', senderId: 'u_arjun', content: 'Oh that makes way more sense! The Provider wraps everything that needs access?', type: 'text', createdAt: new Date(Date.now() - 16 * 60000).toISOString() },
  ],
  room_sess2: [
    { _id: 'm7', senderId: 'u_vijay', content: 'Great session! You solved that tree problem really fast.', type: 'text', createdAt: new Date(Date.now() - 60 * 60000).toISOString() },
    { _id: 'm8', senderId: 'u_arjun', content: 'Thanks! The BFS pattern you showed clicked. Review done ✓', type: 'text', createdAt: new Date(Date.now() - 58 * 60000).toISOString() },
  ],
}

export const useChatStore = create((set, get) => ({
  rooms: MOCK_ROOMS,
  messages: MOCK_MESSAGES,
  activeRoomId: 'room_sess1',

  // Fetch real rooms from backend
  fetchRooms: async () => {
    try {
      const { data } = await api.get('/chat/rooms')
      if (data.data?.length > 0) set({ rooms: data.data })
    } catch {}
  },

  // Fetch message history for a room
  fetchMessages: async (roomId) => {
    try {
      const { data } = await api.get(`/chat/rooms/${roomId}`)
      const msgs = data.data || []
      if (msgs.length > 0) {
        set((state) => ({
          messages: { ...state.messages, [roomId]: msgs },
        }))
      }
    } catch {}
  },

  setActiveRoom: (roomId) =>
    set((state) => ({
      activeRoomId: roomId,
      rooms: state.rooms.map((r) => (r._id === roomId ? { ...r, unread: 0 } : r)),
    })),

  sendMessage: (roomId, content, senderId, type = 'text') => {
    const msg = { _id: `m_${Date.now()}`, senderId, content, type, createdAt: new Date().toISOString() }
    set((state) => ({
      messages: { ...state.messages, [roomId]: [...(state.messages[roomId] || []), msg] },
      rooms: state.rooms.map((r) =>
        r._id === roomId ? { ...r, lastMessage: content.slice(0, 40), lastTime: 'now' } : r
      ),
    }))
  },

  // Called by socket when a real message arrives
  receiveMessage: (roomId, message) => {
    set((state) => ({
      messages: { ...state.messages, [roomId]: [...(state.messages[roomId] || []), message] },
      rooms: state.rooms.map((r) =>
        r._id === roomId
          ? { ...r, lastMessage: message.content?.slice(0, 40), lastTime: 'now' }
          : r
      ),
    }))
  },

  getMessages: (roomId) => get().messages[roomId] || [],
  getRoom: (roomId) => get().rooms.find((r) => r._id === roomId),
}))
