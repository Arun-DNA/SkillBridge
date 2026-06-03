import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, Trophy, MessageCircle, UserCircle,
  ArrowLeftRight, CircleDollarSign, LogOut, Plus, Bell
} from 'lucide-react'
import { useAuthStore } from '../store/authStore.js'
import { useSessionStore } from '../store/sessionStore.js'
import Avatar from './Avatar.jsx'
import AddSkillModal from './AddSkillModal.jsx'
import NotificationsPanel from './NotificationsPanel.jsx'
import styles from './Layout.module.css'

const NAV_ITEMS = [
  { label: 'Skill Feed', icon: LayoutGrid, path: '/feed', section: 'Discover' },
  { label: 'Leaderboard', icon: Trophy, path: '/leaderboard', badge: 'Live', badgeGold: true },
  { label: 'Messages', icon: MessageCircle, path: '/chat', section: 'Sessions', badgeCount: true },
  { label: 'My Profile', icon: UserCircle, path: '/profile' },
]

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { notifications, unreadCount } = useSessionStore()
  const [showAddSkill, setShowAddSkill] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)

  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className={styles.app}>
      {/* SIDEBAR */}
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <ArrowLeftRight size={16} />
          </div>
          <span className={styles.logoText}>
            Skill<span>Bridge</span>
          </span>
        </div>

        <nav className={styles.nav}>
          {NAV_ITEMS.map((item, i) => {
            const Icon = item.icon
            const isActive = pathname.startsWith(item.path)
            return (
              <React.Fragment key={item.path}>
                {item.section && (
                  <div className={styles.navSection}>{item.section}</div>
                )}
                <button
                  className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                  onClick={() => navigate(item.path)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`${styles.badge} ${item.badgeGold ? styles.badgeGold : ''}`}>
                      {item.badge}
                    </span>
                  )}
                  {item.badgeCount && unread > 0 && (
                    <span className={styles.badge}>{unread}</span>
                  )}
                </button>
              </React.Fragment>
            )
          })}
        </nav>

        <div className={styles.userCard} onClick={() => navigate('/profile')}>
          <Avatar initials={user?.avatar} color={user?.avatarColor} size="md" />
          <div className={styles.userInfo}>
            <div className={styles.userName}>{user?.name?.split(' ')[0]} {user?.name?.split(' ')[1]?.[0]}.</div>
            <div className={styles.userPts}>
              <CircleDollarSign size={11} />
              {user?.points} pts
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className={styles.main}>
        {/* TOP BAR */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            {NAV_ITEMS.find((n) => pathname.startsWith(n.path))?.label || 'SkillBridge'}
          </div>
          <div className={styles.topbarRight}>
            <button className={styles.iconBtn} onClick={() => setShowNotifs(!showNotifs)} title="Notifications">
              <Bell size={16} />
              {unread > 0 && <span className={styles.notifDot} />}
            </button>
            <button className={styles.iconBtn} onClick={() => setShowAddSkill(true)} title="Add skill">
              <Plus size={16} />
            </button>
            <button className={styles.iconBtn} onClick={logout} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* NOTIFICATIONS DROPDOWN */}
        {showNotifs && (
          <NotificationsPanel onClose={() => setShowNotifs(false)} />
        )}

        {/* PAGE CONTENT */}
        <main className={styles.content}>
          {children}
        </main>
      </div>

      {/* ADD SKILL MODAL */}
      {showAddSkill && <AddSkillModal onClose={() => setShowAddSkill(false)} />}
    </div>
  )
}
