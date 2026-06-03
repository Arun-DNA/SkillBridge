import React, { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Send, Video, Code2 } from 'lucide-react'
import { format } from 'date-fns'
import Avatar from '../components/Avatar.jsx'
import { useChatStore } from '../store/chatStore.js'
import { useAuthStore } from '../store/authStore.js'
import styles from './ChatPage.module.css'

export default function ChatPage() {
  const { roomId: paramRoomId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { rooms, activeRoomId, setActiveRoom, sendMessage, getMessages, getRoom } = useChatStore()

  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  const currentRoomId = paramRoomId || activeRoomId
  const currentRoom = getRoom(currentRoomId)
  const messages = getMessages(currentRoomId)

  useEffect(() => {
    if (currentRoomId) setActiveRoom(currentRoomId)
  }, [currentRoomId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    const text = input.trim()
    if (!text || !currentRoomId) return
    sendMessage(currentRoomId, text, user._id, 'text')
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const formatTime = (iso) => {
    try { return format(new Date(iso), 'h:mm a') } catch { return '' }
  }

  return (
    <div className={styles.page}>
      {/* ROOM LIST */}
      <div className={styles.sidebar}>
        <div className={styles.sideHead}>Session Rooms</div>
        {rooms.map((room) => (
          <div
            key={room._id}
            className={`${styles.roomRow} ${room._id === currentRoomId ? styles.active : ''}`}
            onClick={() => { setActiveRoom(room._id); navigate(`/chat/${room._id}`) }}
          >
            <Avatar initials={room.peer.avatar} color={room.peer.avatarColor} size="sm" />
            <div className={styles.roomInfo}>
              <div className={styles.roomName}>{room.peer.name}</div>
              <div className={styles.roomPreview}>{room.lastMessage}</div>
            </div>
            <div className={styles.roomMeta}>
              <div className={styles.roomTime}>{room.lastTime}</div>
              {room.unread > 0 && <div className={styles.unreadBadge}>{room.unread}</div>}
              {room.status === 'live' && <div className={styles.liveDot} />}
            </div>
          </div>
        ))}
      </div>

      {/* CHAT AREA */}
      {currentRoom ? (
        <div className={styles.chatArea}>
          {/* Chat topbar */}
          <div className={styles.chatTopbar}>
            <Avatar initials={currentRoom.peer.avatar} color={currentRoom.peer.avatarColor} size="sm" />
            <div className={styles.chatPeerInfo}>
              <div className={styles.chatPeerName}>{currentRoom.peer.name}</div>
              <div className={styles.chatSkill}>
                {currentRoom.skill}
                {currentRoom.status === 'live' && <span className={styles.liveTag}>● Live</span>}
              </div>
            </div>
            <div className={styles.chatActions}>
              <button className={styles.actionBtn} title="Join video room">
                <Video size={15} />
              </button>
              <button className={styles.actionBtn} title="Paste code snippet">
                <Code2 size={15} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className={styles.messages}>
            {messages.map((msg) => {
              const isMe = msg.senderId === user._id
              return (
                <div key={msg._id} className={`${styles.msg} ${isMe ? styles.me : styles.them}`}>
                  {msg.type === 'code' ? (
                    <pre className={styles.codeBlock}>{msg.content}</pre>
                  ) : (
                    <div className={styles.bubble}>{msg.content}</div>
                  )}
                  <div className={styles.msgTime}>{formatTime(msg.createdAt)}</div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className={styles.inputRow}>
            <textarea
              className={styles.input}
              rows={1}
              placeholder="Type a message or paste code..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className={styles.sendBtn} onClick={handleSend}>
              <Send size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.empty}>Select a room to start messaging</div>
      )}
    </div>
  )
}
