import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../components/Avatar.jsx'
import { useTimer } from '../hooks/useTimer.js'
import { useSessionStore } from '../store/sessionStore.js'
import { useAuthStore } from '../store/authStore.js'
import styles from './SessionPage.module.css'

export default function SessionPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const { sessions, endSession } = useSessionStore()
  const { updatePoints } = useAuthStore()
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [reviewDone, setReviewDone] = useState(false)
  const [codeInput, setCodeInput] = useState('')
  const [sharedCode, setSharedCode] = useState('')

  const session = sessions.find((s) => s._id === sessionId)

  if (!session) {
    return (
      <div className={styles.missing}>
        <p>Session not found.</p>
        <button onClick={() => navigate('/feed')}>Back to Feed</button>
      </div>
    )
  }

  const { formatted, isExpired } = useTimer(session.startedAt, session.duration)

  const handleEnd = () => {
    endSession(sessionId)
    updatePoints(50)
    toast.success('+50 pts earned for completing the session!')
    navigate('/feed')
  }

  const handleReview = () => {
    if (rating === 0) return toast.error('Please select a star rating')
    if (rating === 5) updatePoints(15)
    setReviewDone(true)
    toast.success(rating === 5 ? '5-star review! +15 bonus pts 🎉' : 'Review submitted!')
  }

  const handleShareCode = () => {
    if (!codeInput.trim()) return
    setSharedCode(codeInput)
    setCodeInput('')
    toast.success('Code shared with the session room')
  }

  return (
    <div className={styles.page}>
      {/* TOPBAR */}
      <div className={styles.topbar}>
        <button className={styles.back} onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <div className={styles.sessionInfo}>
          <div className={styles.sessionTitle}>{session.skill}</div>
          <div className={styles.sessionWith}>
            <Avatar initials={session.mentor.avatar} color={session.mentor.avatarColor} size="xs" />
            with {session.mentor.name}
          </div>
        </div>
        <div className={styles.timerBlock}>
          <div className={`${styles.statusDot} ${isExpired ? styles.expired : ''}`} />
          <div className={styles.timerVal}>{isExpired ? '00:00' : formatted}</div>
          <div className={styles.timerLabel}>{isExpired ? 'Completed' : 'remaining'}</div>
        </div>
      </div>

      <div className={styles.layout}>
        {/* CODE PANEL */}
        <div className={styles.codePanel}>
          <div className={styles.codePanelHead}>
            Shared Code Workspace
            <span className={styles.codeLive}>● Live</span>
          </div>
          {sharedCode ? (
            <pre className={styles.codeDisplay}>{sharedCode}</pre>
          ) : (
            <div className={styles.codePlaceholder}>
              Paste code below and share it with your session partner
            </div>
          )}
          <div className={styles.codeInputRow}>
            <textarea
              className={styles.codeTextarea}
              rows={4}
              placeholder="Paste your code here..."
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />
            <button className={styles.shareBtn} onClick={handleShareCode}>
              <Send size={14} /> Share
            </button>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className={styles.rightPanel}>
          {/* Session Card */}
          <div className={styles.sessionCard}>
            <div className={styles.sessionCardTitle}>Session Details</div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Skill</span>
              <span className={styles.detailVal}>{session.skill}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Duration</span>
              <span className={styles.detailVal}>{session.duration} min</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Status</span>
              <span className={`${styles.detailVal} ${styles.statusBadge}`}>
                {isExpired ? 'Completed' : 'In Progress'}
              </span>
            </div>
          </div>

          {/* Review */}
          {!reviewDone ? (
            <div className={styles.reviewCard}>
              <div className={styles.reviewTitle}>Rate this session</div>
              <div className={styles.stars}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={28}
                    fill={(hovered || rating) >= n ? 'var(--gold)' : 'none'}
                    color={(hovered || rating) >= n ? 'var(--gold)' : 'var(--muted)'}
                    className={styles.star}
                    onMouseEnter={() => setHovered(n)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setRating(n)}
                  />
                ))}
              </div>
              <button className={styles.reviewBtn} onClick={handleReview} disabled={rating === 0}>
                Submit Review
              </button>
            </div>
          ) : (
            <div className={styles.reviewCard} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32 }}>🎉</div>
              <div className={styles.reviewTitle}>Review submitted!</div>
              {rating === 5 && <div style={{ fontSize: 12, color: 'var(--green)' }}>+15 bonus pts for 5-star rating</div>}
            </div>
          )}

          {/* End session */}
          <button className={styles.endBtn} onClick={handleEnd}>
            End Session & Earn +50 pts
          </button>
        </div>
      </div>
    </div>
  )
}
