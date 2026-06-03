import React from 'react'
import { Video, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Avatar from './Avatar.jsx'
import { useTimer } from '../hooks/useTimer.js'
import { useSessionStore } from '../store/sessionStore.js'
import styles from './SessionTimer.module.css'

export default function SessionTimer({ session }) {
  const navigate = useNavigate()
  const { endSession } = useSessionStore()
  const { formatted, isExpired } = useTimer(session.startedAt, session.duration)

  const handleEnd = () => {
    endSession(session._id)
    toast.success('Session ended! Please leave a review.')
  }

  return (
    <div className={styles.card}>
      <div className={styles.status}>
        <div className={styles.pulse} />
        {isExpired ? 'Session Complete' : 'Session Live'}
      </div>

      <div className={styles.skillName}>{session.skill}</div>
      <div className={styles.withRow}>
        <Avatar initials={session.mentor.avatar} color={session.mentor.avatarColor} size="xs" />
        <span>with {session.mentor.name}</span>
      </div>

      <div className={styles.timer}>
        {isExpired ? '00:00' : formatted}
        <span> remaining</span>
      </div>

      <div className={styles.actions}>
        <button
          className={styles.joinBtn}
          onClick={() => navigate(`/session/${session._id}`)}
        >
          <Video size={14} /> Join Room
        </button>
        <button className={styles.endBtn} onClick={handleEnd}>
          End
        </button>
      </div>
    </div>
  )
}
