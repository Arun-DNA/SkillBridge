import React from 'react'
import { Code2, Database, Zap, Box, FileCode, Lightbulb, CheckCircle, CircleDollarSign, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import { useAuthStore } from '../store/authStore.js'
import { useSessionStore } from '../store/sessionStore.js'
import styles from './SkillCard.module.css'

const ICONS = { code: Code2, database: Database, zap: Zap, box: Box, 'file-code': FileCode, brain: Lightbulb }

const LEVEL_STYLE = {
  Beginner: styles.levelBeginner,
  Intermediate: styles.levelIntermediate,
  Advanced: styles.levelAdvanced,
}

export default function SkillCard({ skill }) {
  const { user, updatePoints } = useAuthStore()
  const { addSession } = useSessionStore()
  const navigate = useNavigate()
  const Icon = ICONS[skill.icon] || Code2
  const isOwnSkill = skill.teacher._id === user?._id

  const handleRequest = () => {
    if (isOwnSkill) return toast.error("You can't request your own skill!")
    if (user.points < skill.cost) return toast.error(`Not enough points! Need ${skill.cost} pts.`)

    updatePoints(-skill.cost)

    const newSession = {
      _id: `sess_${Date.now()}`,
      skill: skill.skill,
      skillId: skill._id,
      status: 'active',
      mentor: skill.teacher,
      learner: {
        name: user.name,
        avatar: user.avatar || user.avatarInitials,
        avatarColor: user.avatarColor,
        _id: user._id,
      },
      duration: 60,
      startedAt: Date.now(),
      scheduledAt: Date.now(),
      roomId: `room_${Date.now()}`,
    }

    addSession(newSession)
    toast.success(`Session started with ${skill.teacher.name}! −${skill.cost} pts`)
    navigate(`/session/${newSession._id}`)
  }

  return (
    <div className={`${styles.card} animate-fadeInUp`}>
      <div className={styles.header}>
        <div className={`${styles.iconWrap} ${styles[skill.iconColor]}`}>
          <Icon size={20} />
        </div>
        <div className={styles.meta}>
          <div className={styles.skillName}>
            {skill.skill}
            {skill.verified && (
              <span className={styles.verifiedBadge}>
                <CheckCircle size={11} /> Verified
              </span>
            )}
            <span className={`${styles.levelPill} ${LEVEL_STYLE[skill.level]}`}>
              {skill.level}
            </span>
          </div>
          <div className={styles.category}>{skill.category}</div>
        </div>
        <div className={styles.cost}>
          <span className={styles.costPill}>
            <CircleDollarSign size={11} /> {skill.cost} pts
          </span>
        </div>
      </div>

      <p className={styles.desc}>{skill.description}</p>

      <div className={styles.tags}>
        {skill.tags.map((tag) => (
          <span key={tag} className={styles.tag}>{tag}</span>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.mentorRow}>
          <Avatar initials={skill.teacher.avatar} color={skill.teacher.avatarColor} size="xs" />
          <span className={styles.mentorName}>{skill.teacher.name}</span>
          <span className={styles.stars}>
            {'★'.repeat(Math.round(skill.teacher.avgRating))}
            {'☆'.repeat(5 - Math.round(skill.teacher.avgRating))}
          </span>
          <span className={styles.rating}>{skill.teacher.avgRating.toFixed(1)}</span>
        </div>
        <button
          className={styles.reqBtn}
          onClick={handleRequest}
          disabled={isOwnSkill}
        >
          {isOwnSkill ? 'Your Skill' : 'Request Session'}
        </button>
      </div>
    </div>
  )
}
