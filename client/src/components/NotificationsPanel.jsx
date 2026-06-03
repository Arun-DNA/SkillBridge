import React, { useEffect, useRef } from 'react'
import { ArrowLeftRight, CircleDollarSign, CheckCircle } from 'lucide-react'
import { useSessionStore } from '../store/sessionStore.js'
import styles from './NotificationsPanel.module.css'

const ICON_MAP = {
  'arrows-exchange': ArrowLeftRight,
  coin: CircleDollarSign,
  'circle-check': CheckCircle,
}

const COLOR_CLASS = {
  purple: styles.purple,
  gold: styles.gold,
  teal: styles.teal,
}

export default function NotificationsPanel({ onClose }) {
  const { notifications, markAllRead } = useSessionStore()
  const ref = useRef()

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div className={styles.panel} ref={ref}>
      <div className={styles.head}>
        <span className={styles.title}>Notifications</span>
        <button className={styles.markBtn} onClick={markAllRead}>Mark all read</button>
      </div>
      {notifications.map((n) => {
        const Icon = ICON_MAP[n.icon] || CircleDollarSign
        return (
          <div key={n._id} className={`${styles.item} ${!n.read ? styles.unread : ''}`}>
            <div className={`${styles.iconWrap} ${COLOR_CLASS[n.iconColor] || styles.purple}`}>
              <Icon size={14} />
            </div>
            <div className={styles.body}>
              <div
                className={styles.text}
                dangerouslySetInnerHTML={{ __html: n.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
              />
              <div className={styles.time}>{n.time}</div>
            </div>
            {!n.read && <div className={styles.dot} />}
          </div>
        )
      })}
    </div>
  )
}
