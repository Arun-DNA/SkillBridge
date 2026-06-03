import { Router } from 'express'
import { z } from 'zod'
import {
  getSkills, getSkillById, createSkill, updateSkill, deleteSkill, getMySkills,
} from '../controllers/skills.controller.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'

const router = Router()

const createSchema = z.object({
  body: z.object({
    skill: z.string().min(3),
    category: z.string().min(2),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    description: z.string().min(20),
    tags: z.array(z.string()).optional(),
    icon: z.string().optional(),
    iconColor: z.string().optional(),
  }),
})

router.get('/', getSkills)
router.get('/mine', protect, getMySkills)
router.get('/:id', getSkillById)
router.post('/', protect, validate(createSchema), createSkill)
router.patch('/:id', protect, updateSkill)
router.delete('/:id', protect, deleteSkill)

export default router
