import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'
import styles from './LoginPage.module.css'

function BridgeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/>
    </svg>
  )
}

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'Full name required'),
  handle: z.string().min(2, 'Handle required').regex(/^[a-z0-9_]+$/, 'Lowercase letters, numbers, underscore only'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
})

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const { login, register: registerUser } = useAuthStore()
  const navigate = useNavigate()

  const loginForm = useForm({ resolver: zodResolver(loginSchema) })
  const registerForm = useForm({ resolver: zodResolver(registerSchema) })

  const onLogin = async (data) => {
    setLoading(true)
    try {
      const result = await login(data)
      if (result?.success) {
        toast.success('Welcome back!')
        navigate('/feed')
      } else {
        toast.error(result?.error || 'Invalid credentials')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const onRegister = async (data) => {
    setLoading(true)
    try {
      const result = await registerUser(data)
      if (result?.success) {
        toast.success('Account created! Welcome to SkillBridge 🎉')
        navigate('/feed')
      } else {
        toast.error(result?.error || 'Registration failed')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}><BridgeIcon /></div>
          <span className={styles.brandName}>Skill<span>Bridge</span></span>
        </div>
        <div className={styles.heroText}>
          <h1>Skills are the currency.</h1>
          <p>Teach what you know. Learn what you don't. Earn points, get verified, and grow with a community of students.</p>
        </div>
        <div className={styles.features}>
          {[
            { icon: '🎯', text: 'Smart mentor matching algorithm' },
            { icon: '⚡', text: 'Live co-working session rooms' },
            { icon: '✅', text: 'AI-powered skill verification quizzes' },
            { icon: '🏆', text: 'Real-time points leaderboard' },
          ].map((f) => (
            <div key={f.text} className={styles.feature}>
              <span>{f.icon}</span>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.card}>
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${isLogin ? styles.active : ''}`} onClick={() => setIsLogin(true)}>Sign In</button>
            <button className={`${styles.tab} ${!isLogin ? styles.active : ''}`} onClick={() => setIsLogin(false)}>Sign Up</button>
          </div>

          {isLogin ? (
            <form onSubmit={loginForm.handleSubmit(onLogin)} className={styles.form}>
              <div className={styles.field}>
                <label>Email</label>
                <input {...loginForm.register('email')} placeholder="you@college.edu" type="email" />
                {loginForm.formState.errors.email && <span className={styles.err}>{loginForm.formState.errors.email.message}</span>}
              </div>
              <div className={styles.field}>
                <label>Password</label>
                <input {...loginForm.register('password')} placeholder="••••••••" type="password" />
                {loginForm.formState.errors.password && <span className={styles.err}>{loginForm.formState.errors.password.message}</span>}
              </div>
              <div className={styles.hint}>Demo: any email + any password</div>
              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(onRegister)} className={styles.form}>
              <div className={styles.field}>
                <label>Full Name</label>
                <input {...registerForm.register('name')} placeholder="Arjun Kumar" />
                {registerForm.formState.errors.name && <span className={styles.err}>{registerForm.formState.errors.name.message}</span>}
              </div>
              <div className={styles.field}>
                <label>Handle</label>
                <input {...registerForm.register('handle')} placeholder="arjunk" />
                {registerForm.formState.errors.handle && <span className={styles.err}>{registerForm.formState.errors.handle.message}</span>}
              </div>
              <div className={styles.field}>
                <label>Email</label>
                <input {...registerForm.register('email')} placeholder="you@college.edu" type="email" />
                {registerForm.formState.errors.email && <span className={styles.err}>{registerForm.formState.errors.email.message}</span>}
              </div>
              <div className={styles.field}>
                <label>Password</label>
                <input {...registerForm.register('password')} placeholder="••••••••" type="password" />
                {registerForm.formState.errors.password && <span className={styles.err}>{registerForm.formState.errors.password.message}</span>}
              </div>
              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? 'Creating...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
