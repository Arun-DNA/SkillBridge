import { create } from 'zustand'
import api from '../utils/api.js'

const MOCK_SKILLS = [
  {
    _id: 's1', skill: 'React + Hooks', category: 'Frontend Development', level: 'Intermediate',
    description: "I'll walk you through useState, useEffect, useContext, and custom hooks with real project examples. We'll build a mini app together from scratch.",
    tags: ['React', 'Hooks', 'Components', 'State Management'],
    verified: true, cost: 30, icon: 'code', iconColor: 'purple',
    teacher: { _id: 'u_sana', name: 'Sana K.', handle: 'sanak', avatar: 'SK', avatarColor: 'teal', avgRating: 4.9, reviews: 18 },
  },
  {
    _id: 's2', skill: 'MongoDB & Mongoose', category: 'Backend / Database', level: 'Beginner',
    description: 'Learn schema design, indexing, aggregation pipelines and relationships in MongoDB. Perfect for MERN beginners.',
    tags: ['MongoDB', 'NoSQL', 'MERN', 'Aggregation'],
    verified: false, cost: 30, icon: 'database', iconColor: 'teal',
    teacher: { _id: 'u_priya', name: 'Priya R.', handle: 'priyar', avatar: 'PR', avatarColor: 'coral', avgRating: 4.6, reviews: 12 },
  },
  {
    _id: 's3', skill: 'DSA — Arrays & Trees', category: 'Computer Science', level: 'Advanced',
    description: "Competitive programming coaching: arrays, trees, BFS/DFS, dynamic programming. We'll solve 5 LeetCode problems together.",
    tags: ['DSA', 'LeetCode', 'Trees', 'DP'],
    verified: true, cost: 30, icon: 'zap', iconColor: 'gold',
    teacher: { _id: 'u_vijay', name: 'Vijay K.', handle: 'vijayk', avatar: 'VK', avatarColor: 'pink', avgRating: 5.0, reviews: 24 },
  },
  {
    _id: 's4', skill: 'Docker & DevOps', category: 'Infrastructure', level: 'Intermediate',
    description: 'Container fundamentals, Docker Compose, GitHub Actions CI/CD, and deploying to cloud providers.',
    tags: ['Docker', 'CI/CD', 'DevOps', 'Linux'],
    verified: true, cost: 30, icon: 'box', iconColor: 'green',
    teacher: { _id: 'u_ravi', name: 'Ravi M.', handle: 'ravim', avatar: 'RM', avatarColor: 'green', avgRating: 4.7, reviews: 9 },
  },
  {
    _id: 's5', skill: 'TypeScript Fundamentals', category: 'Frontend Development', level: 'Beginner',
    description: 'Types, interfaces, generics, and migrating a JS codebase to TS.',
    tags: ['TypeScript', 'JavaScript', 'Types', 'Generics'],
    verified: false, cost: 30, icon: 'file-code', iconColor: 'purple',
    teacher: { _id: 'u_ananya', name: 'Ananya S.', handle: 'ananya', avatar: 'AS', avatarColor: 'pink', avgRating: 4.5, reviews: 7 },
  },
  {
    _id: 's6', skill: 'Machine Learning Basics', category: 'Data Science / AI', level: 'Beginner',
    description: 'Linear regression, classification, clustering with scikit-learn. From raw data to trained model.',
    tags: ['ML', 'Python', 'scikit-learn', 'Pandas'],
    verified: true, cost: 30, icon: 'brain', iconColor: 'gold',
    teacher: { _id: 'u_arjun', name: 'Arjun K.', handle: 'arjunk', avatar: 'AK', avatarColor: 'purple', avgRating: 4.8, reviews: 6 },
  },
]

export const useSkillStore = create((set, get) => ({
  skills: MOCK_SKILLS,
  loading: false,
  filter: 'all',
  levelFilter: 'all',
  searchQuery: '',

  setFilter: (filter) => set({ filter }),
  setLevelFilter: (levelFilter) => set({ levelFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  // Fetch from real backend, fall back to mock
  fetchSkills: async (params = {}) => {
    set({ loading: true })
    try {
      const { data } = await api.get('/skills', { params })
      // Map backend field names (teacherId) to frontend expected (teacher)
      const mapped = (data.data || []).map((p) => ({
        ...p,
        teacher: p.teacherId || p.teacher,
      }))
      if (mapped.length > 0) set({ skills: mapped })
    } catch {
      // Keep mock data if backend is unavailable
    } finally {
      set({ loading: false })
    }
  },

  addSkill: (skill) => set((state) => ({ skills: [skill, ...state.skills] })),

  getFilteredSkills: () => {
    const { skills, filter, levelFilter, searchQuery } = get()
    return skills.filter((s) => {
      if (filter === 'verified' && !s.verified) return false
      if (levelFilter !== 'all' && s.level !== levelFilter) return false
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        return (
          s.skill.toLowerCase().includes(q) ||
          s.category?.toLowerCase().includes(q) ||
          s.tags?.some((t) => t.toLowerCase().includes(q))
        )
      }
      return true
    })
  },
}))
