import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuthStore } from '../store/authStore.js'
import { useChatStore } from '../store/chatStore.js'
import { useSessionStore } from '../store/sessionStore.js'
import toast from 'react-hot-toast'

let socketInstance = null

export function useSocket() {
  const { user, token } = useAuthStore()
  const { receiveMessage } = useChatStore()
  const { addNotification } = useSessionStore()
  const socketRef = useRef(null)

  useEffect(() => {
    if (!user || !token || token === 'demo_token') return

    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

    if (!socketInstance) {
      socketInstance = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket'],
      })
    }

    socketRef.current = socketInstance

    socketInstance.on('connect', () => {
      console.log('🔌 Socket connected')
    })

    // Real-time chat message
    socketInstance.on('receive_message', ({ roomId, message }) => {
      receiveMessage(roomId, {
        _id: message._id,
        senderId: message.senderId,
        content: message.content,
        type: message.type,
        createdAt: message.createdAt,
      })
    })

    // In-app notification
    socketInstance.on('notification', (notif) => {
      addNotification({ ...notif, text: notif.body, time: 'just now' })
      toast(notif.title, { icon: '🔔' })
    })

    // Session events
    socketInstance.on('session_started', ({ sessionId, startedAt }) => {
      toast.success('Session started!')
    })

    socketInstance.on('session_ended', ({ sessionId }) => {
      toast('Session ended. Please leave a review.', { icon: '✅' })
    })

    return () => {
      socketInstance?.off('receive_message')
      socketInstance?.off('notification')
      socketInstance?.off('session_started')
      socketInstance?.off('session_ended')
    }
  }, [user, token])

  const joinRoom = (roomId) => socketRef.current?.emit('join_room', { roomId })
  const emitMessage = (roomId, content, type = 'text') => socketRef.current?.emit('send_msg', { roomId, content, type })
  const endSession = (sessionId) => socketRef.current?.emit('session_end', { sessionId })
  const startTyping = (roomId) => socketRef.current?.emit('typing_start', { roomId })
  const stopTyping = (roomId) => socketRef.current?.emit('typing_stop', { roomId })

  return { joinRoom, emitMessage, endSession, startTyping, stopTyping, socket: socketRef.current }
}

export const getSocket = () => socketInstance
