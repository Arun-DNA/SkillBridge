import React, { useState } from 'react'
import { CheckCircle, CircleDollarSign, Star, Award } from 'lucide-react'
import Avatar from '../components/Avatar.jsx'
import QuizModal from '../components/QuizModal.jsx'
import { useAuthStore } from '../store/authStore.js'
import styles from './ProfilePage.module.css'

export default function ProfilePage() {
  const { user } = useAuthStore()
  const [quizSkill, setQuizSkill] = useState(null)

  if (!user) return null

  return (
    <div className={styles.page}>
      {/* HERO */}
      <div className={styles.hero}>
        <Avatar initials={user.avatar} color={user.avatarColor} size="xl" style={{ border: '3px solid rgba(108,99,255,0.3)' }} />
        <div className={styles.heroInfo}>
          <div className={styles.name}>{user.name}</div>
          <div className={styles.handle}>@{user.handle} · {user.branch}, {user.year} · {user.college}</div>
          <div className={styles.badges}>
            <span className={styles.badge} style={{ background: 'rgba(245,197,66,0.12)', color: 'var(--gold)', border: '1px solid rgba(245,197,66,0.2)' }}>
              <CircleDollarSign size={11} /> {user.points} pts
            </span>
            <span className={styles.badge} style={{ background: 'rgba(45,212,176,0.1)', color: 'var(--teal)', border: '1px solid rgba(45,212,176,0.2)' }}>
              <CheckCircle size={11} /> {user.skills.filter(s => s.verified).length} Verified Skills
            </span>
            <span className={styles.badge} style={{ background: 'rgba(108,99,255,0.12)', color: 'var(--accent2)', border: '1px solid rgba(108,99,255,0.2)' }}>
              <Star size={11} /> {user.avgRating} Avg Rating
            </span>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className={styles.stats}>
        {[
          { val: user.sessionsGiven, label: 'Sessions Taught' },
          { val: user.sessionsReceived, label: 'Sessions Learned' },
          { val: user.avgRating, label: 'Avg. Rating' },
          { val: user.points, label: 'Total Points', gold: true },
        ].map((s) => (
          <div key={s.label} className={styles.stat}>
            <div className={styles.statVal} style={s.gold ? { color: 'var(--gold)' } : {}}>{s.val}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* SKILLS */}
      <div className={styles.sectionLabel}>Skills I Teach</div>
      <div className={styles.skillsGrid}>
        {user.skills.map((skill) => (
          <div key={skill.name} className={styles.skillCard}>
            <div className={styles.skillHead}>
              <div className={styles.skillName}>{skill.name}</div>
              {skill.verified && (
                <span className={styles.verifiedPill}><CheckCircle size={10} /> Verified</span>
              )}
            </div>
            <div className={styles.skillMeta}>{skill.level} · {skill.sessions} session{skill.sessions !== 1 ? 's' : ''}</div>
            <div className={styles.barWrap}>
              <div className={styles.bar} style={{ width: `${skill.proficiency}%` }} />
            </div>
            {!skill.verified && (
              <button className={styles.verifyBtn} onClick={() => setQuizSkill(skill.name)}>
                <Award size={11} /> Get Verified +20 pts
              </button>
            )}
          </div>
        ))}
      </div>

      {/* QUIZ MODAL */}
      {quizSkill && (
        <QuizModal skillName={quizSkill} onClose={() => setQuizSkill(null)} />
      )}
    </div>
  )
}
