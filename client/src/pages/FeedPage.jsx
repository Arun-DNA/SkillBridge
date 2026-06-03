import React from 'react'
import { CircleDollarSign, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import SkillCard from '../components/SkillCard.jsx'
import SessionTimer from '../components/SessionTimer.jsx'
import Avatar from '../components/Avatar.jsx'
import { useSkillStore } from '../store/skillStore.js'
import { useAuthStore } from '../store/authStore.js'
import { useSessionStore } from '../store/sessionStore.js'
import styles from './FeedPage.module.css'

const TABS = ['All Skills', 'Teaching', 'Requesting', 'Verified']
const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced']

const LEADERBOARD = [
  { rank: 1, name: 'Vijay K.', avatar: 'VK', color: 'pink', skills: 'DSA · Algorithms', pts: 1240, emoji: '🥇' },
  { rank: 2, name: 'Sana K.', avatar: 'SK', color: 'teal', skills: 'React · Node', pts: 980, emoji: '🥈' },
  { rank: 3, name: 'Priya R.', avatar: 'PR', color: 'coral', skills: 'MongoDB · DB Design', pts: 755, emoji: '🥉' },
  { rank: 4, name: 'Arjun K. (you)', avatar: 'AK', color: 'purple', skills: 'Python · ML', pts: 320, isMe: true },
]

const POINTS_ECONOMY = [
  { val: '+50', label: 'Teach a session', earn: true },
  { val: '−30', label: 'Request session', earn: false },
  { val: '+15', label: '5-star review', earn: true },
  { val: '+20', label: 'Verify a skill', earn: true },
]

export default function FeedPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { filter, setFilter, levelFilter, setLevelFilter, searchQuery, setSearchQuery, getFilteredSkills } = useSkillStore()
  const { activeSession, notifications } = useSessionStore()

  const skills = getFilteredSkills()

  const activeTab = filter === 'all' ? 'All Skills' : filter === 'verified' ? 'Verified' : filter
  const setTab = (tab) => {
    if (tab === 'All Skills') setFilter('all')
    else if (tab === 'Verified') setFilter('verified')
    else setFilter(tab.toLowerCase())
  }

  const activeLevel = levelFilter === 'all' ? 'All Levels' : levelFilter
  const setLevel = (l) => setLevelFilter(l === 'All Levels' ? 'all' : l)

  return (
    <div className={styles.page}>
      {/* SEARCH BAR */}
      <div className={styles.searchRow}>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="Search skills, tags, categories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className={styles.layout}>
        {/* LEFT: FEED */}
        <div className={styles.feed}>
          {/* Tabs */}
          <div className={styles.tabs}>
            {TABS.map((t) => (
              <button
                key={t}
                className={`${styles.tab} ${activeTab === t ? styles.tabActive : ''}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Level filters */}
          <div className={styles.filters}>
            {LEVELS.map((l) => (
              <button
                key={l}
                className={`${styles.chip} ${activeLevel === l ? styles.chipActive : ''}`}
                onClick={() => setLevel(l)}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Cards */}
          {skills.length === 0 ? (
            <div className={styles.empty}>No skills found. Try a different filter or search.</div>
          ) : (
            <div className={`${styles.grid} stagger`}>
              {skills.map((s) => (
                <SkillCard key={s._id} skill={s} />
              ))}
            </div>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div className={styles.right}>
          {/* Active Session */}
          {activeSession && <SessionTimer session={activeSession} />}

          {/* Points Widget */}
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}><CircleDollarSign size={14} style={{ color: 'var(--gold)' }} /> My Points</div>
              <span className={styles.seeAll}>History →</span>
            </div>
            <div className={styles.ptsBody}>
              <div className={styles.ptsBig}>{user?.points}</div>
              <div className={styles.ptsSub}>Available skill points</div>
              <div className={styles.barWrap}>
                <div className={styles.bar} style={{ width: `${Math.min(100, (user?.points / 500) * 100)}%` }} />
              </div>
              <div className={styles.barHint}>
                <span>0</span><span>{user?.points} / 500</span><span>500</span>
              </div>
              <div className={styles.economy}>
                {POINTS_ECONOMY.map((p) => (
                  <div key={p.label} className={styles.econItem}>
                    <div className={`${styles.econVal} ${p.earn ? styles.earn : styles.spend}`}>{p.val}</div>
                    <div className={styles.econLabel}>{p.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Leaderboard Mini */}
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}><Trophy size={14} style={{ color: 'var(--gold)' }} /> Top Earners</div>
              <span className={styles.seeAll} onClick={() => navigate('/leaderboard')} style={{ cursor: 'pointer' }}>See all →</span>
            </div>
            {LEADERBOARD.map((entry) => (
              <div key={entry.rank} className={styles.lbRow}>
                <span className={styles.lbRank}>{entry.emoji || entry.rank}</span>
                <Avatar initials={entry.avatar} color={entry.color} size="xs" />
                <div className={styles.lbInfo}>
                  <div className={`${styles.lbName} ${entry.isMe ? styles.lbMe : ''}`}>{entry.name}</div>
                  <div className={styles.lbSkills}>{entry.skills}</div>
                </div>
                <div className={`${styles.lbPts} ${entry.isMe ? styles.lbMe : ''}`}>{entry.pts}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
