import React, { useState } from 'react'
import { X, Award } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore.js'
import styles from './QuizModal.module.css'

const QUIZ_DATA = {
  'Django REST API': [
    { q: "What does Django's ORM stand for?", opts: ["Object Request Manager","Object Relational Mapper","Open Resource Model","Oriented Relational Module"], correct: 1 },
    { q: "Which decorator registers a model in Django admin?", opts: ["@admin.register","@register.model","@site.register","@admin.model"], correct: 0 },
    { q: "What is the default database Django uses?", opts: ["PostgreSQL","MongoDB","SQLite","MySQL"], correct: 2 },
    { q: "Which command runs database migrations?", opts: ["python manage.py syncdb","python manage.py migrate","python manage.py makemigrations","python manage.py createtables"], correct: 1 },
    { q: "What does {% csrf_token %} do?", opts: ["Authenticates the user","Prevents Cross-Site Request Forgery","Compresses form data","Validates form inputs"], correct: 1 },
  ],
}

const DEFAULT_QUIZ = [
  { q: "What is a primary key in a database?", opts: ["A unique identifier for each row","A foreign reference","An index column","A constraint type"], correct: 0 },
  { q: "What does SQL stand for?", opts: ["Structured Query Language","Simple Query Logic","Sequential Query Layer","Standard Query List"], correct: 0 },
  { q: "Which SQL clause filters results?", opts: ["ORDER BY","GROUP BY","WHERE","HAVING"], correct: 2 },
  { q: "What is normalization in databases?", opts: ["Removing duplicate data","Sorting rows","Adding indexes","Encrypting data"], correct: 0 },
  { q: "Which JOIN returns all rows from both tables?", opts: ["INNER JOIN","LEFT JOIN","RIGHT JOIN","FULL OUTER JOIN"], correct: 3 },
]

export default function QuizModal({ skillName, onClose }) {
  const { verifySkill } = useAuthStore()
  const questions = QUIZ_DATA[skillName] || DEFAULT_QUIZ
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const q = questions[step]

  const handleSelect = (idx) => {
    if (revealed) return
    setSelected(idx)
    setRevealed(true)
    if (idx === q.correct) setScore((s) => s + 1)
  }

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1)
      setSelected(null)
      setRevealed(false)
    } else {
      setDone(true)
    }
  }

  const handleFinish = () => {
    if (score >= 3) {
      verifySkill(skillName)
      toast.success(`🎉 ${skillName} verified! +20 pts earned`)
    } else {
      toast.error(`Score ${score}/5 — need 3+ to verify. Try again!`)
    }
    onClose()
  }

  const optClass = (idx) => {
    if (!revealed) return selected === idx ? styles.selected : ''
    if (idx === q.correct) return styles.correct
    if (idx === selected && idx !== q.correct) return styles.wrong
    return ''
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <button className={styles.close} onClick={onClose}><X size={18} /></button>

        {done ? (
          <div className={styles.result}>
            <Award size={48} color={score >= 3 ? 'var(--gold)' : 'var(--muted)'} />
            <div className={styles.resultTitle}>
              {score >= 3 ? 'Skill Verified! 🎉' : 'Not quite...'}
            </div>
            <div className={styles.resultScore}>
              {score} / {questions.length} correct
            </div>
            <p className={styles.resultMsg}>
              {score >= 3
                ? `You earned a Verified badge for ${skillName} and +20 pts!`
                : `You need at least 3/5 to earn the badge. Keep practicing!`}
            </p>
            <button className={styles.actionBtn} onClick={handleFinish}>
              {score >= 3 ? 'Claim Badge & Points' : 'Try Again Later'}
            </button>
          </div>
        ) : (
          <>
            <div className={styles.title}>Skill Verification Quiz</div>
            <div className={styles.sub}>
              Answer 5 questions to earn your Verified badge on <strong>{skillName}</strong>
            </div>

            <div className={styles.progress}>
              {questions.map((_, i) => (
                <div key={i} className={`${styles.dot} ${i < step ? styles.dotDone : i === step ? styles.dotCurrent : ''}`} />
              ))}
            </div>

            <div className={styles.question}>Q{step + 1}: {q.q}</div>

            <div className={styles.options}>
              {q.opts.map((opt, idx) => (
                <button
                  key={idx}
                  className={`${styles.opt} ${optClass(idx)}`}
                  onClick={() => handleSelect(idx)}
                >
                  {opt}
                </button>
              ))}
            </div>

            <button
              className={styles.actionBtn}
              disabled={!revealed}
              onClick={handleNext}
            >
              {step < questions.length - 1 ? 'Next Question →' : 'See Results'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
