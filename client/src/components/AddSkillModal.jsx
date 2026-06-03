import React, { useState } from 'react'
import { X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useSkillStore } from '../store/skillStore.js'
import { useAuthStore } from '../store/authStore.js'
import styles from './AddSkillModal.module.css'

const schema = z.object({
  skill: z.string().min(3, 'Skill name must be at least 3 characters'),
  category: z.string().min(2, 'Category is required'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  tags: z.string().min(1, 'Add at least one tag'),
})

const ICON_OPTIONS = [
  { value: 'code', label: '💻 Code' },
  { value: 'database', label: '🗄️ Database' },
  { value: 'zap', label: '⚡ Algorithm' },
  { value: 'box', label: '📦 DevOps' },
  { value: 'file-code', label: '📄 Script' },
  { value: 'brain', label: '🧠 AI / ML' },
]

const COLOR_OPTIONS = ['purple', 'teal', 'coral', 'gold', 'pink', 'green']

export default function AddSkillModal({ onClose }) {
  const { addSkill } = useSkillStore()
  const { user, updatePoints } = useAuthStore()
  const [icon, setIcon] = useState('code')
  const [iconColor, setIconColor] = useState('purple')

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { level: 'Intermediate' },
  })

  const onSubmit = (data) => {
    const newSkill = {
      _id: `s_${Date.now()}`,
      skill: data.skill,
      category: data.category,
      level: data.level,
      description: data.description,
      tags: data.tags.split(',').map((t) => t.trim()).filter(Boolean),
      verified: false,
      cost: 30,
      icon,
      iconColor,
      teacher: {
        _id: user._id,
        name: user.name,
        handle: user.handle,
        avatar: user.avatar,
        avatarColor: user.avatarColor,
        avgRating: user.avgRating,
        reviews: user.sessionsGiven,
      },
    }
    addSkill(newSkill)
    updatePoints(20)
    toast.success('Skill posted! +20 pts earned')
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.title}>Post a Skill to Teach</div>
          <button className={styles.close} onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <div className={styles.field}>
            <label>Skill Name</label>
            <input {...register('skill')} placeholder="e.g. React Hooks, DSA, Docker..." />
            {errors.skill && <span className={styles.error}>{errors.skill.message}</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Category</label>
              <input {...register('category')} placeholder="e.g. Frontend Development" />
              {errors.category && <span className={styles.error}>{errors.category.message}</span>}
            </div>
            <div className={styles.field}>
              <label>Level</label>
              <select {...register('level')}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label>Description</label>
            <textarea {...register('description')} rows={3} placeholder="What will you teach? What will the learner gain?" />
            {errors.description && <span className={styles.error}>{errors.description.message}</span>}
          </div>

          <div className={styles.field}>
            <label>Tags (comma separated)</label>
            <input {...register('tags')} placeholder="React, Hooks, State Management" />
            {errors.tags && <span className={styles.error}>{errors.tags.message}</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Icon</label>
              <select value={icon} onChange={(e) => setIcon(e.target.value)}>
                {ICON_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label>Card Color</label>
              <div className={styles.colorRow}>
                {COLOR_OPTIONS.map((c) => (
                  <div
                    key={c}
                    className={`${styles.colorDot} ${styles[c]} ${iconColor === c ? styles.selected : ''}`}
                    onClick={() => setIconColor(c)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className={styles.footer}>
            <div className={styles.reward}>+20 pts for posting</div>
            <button type="submit" className={styles.submitBtn}>Post Skill</button>
          </div>
        </form>
      </div>
    </div>
  )
}
