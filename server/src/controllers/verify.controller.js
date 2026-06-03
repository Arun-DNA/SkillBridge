import { generateQuiz, gradeQuiz } from '../services/quiz.service.js'
import { awardPoints, POINT_RULES } from '../services/points.service.js'
import { notify } from '../services/notification.service.js'
import { enqueueEmail } from '../jobs/queues.js'
import User from '../models/User.js'
import { ApiError } from '../utils/apiError.js'

// POST /api/verify/quiz — generate quiz questions
export async function getQuiz(req, res) {
  const { skill } = req.body
  if (!skill) throw ApiError.badRequest('Skill name is required')

  // Check user has this skill
  const user = req.user
  const hasSkill = user.skills.some((s) => s.name.toLowerCase() === skill.toLowerCase())
  if (!hasSkill) throw ApiError.badRequest('You have not added this skill to your profile')

  // Check not already verified
  const existingSkill = user.skills.find((s) => s.name.toLowerCase() === skill.toLowerCase())
  if (existingSkill?.verified) throw ApiError.conflict('Skill is already verified')

  const questions = await generateQuiz(skill)

  // Return questions without the correct answers — client submits answers back
  const sanitized = questions.map(({ q, opts }) => ({ q, opts }))

  res.json({ success: true, data: { skill, questions: sanitized, total: sanitized.length } })
}

// POST /api/verify/submit — grade answers + award badge
export async function submitQuiz(req, res) {
  const { skill, answers } = req.body
  if (!skill || !Array.isArray(answers)) throw ApiError.badRequest('skill and answers are required')

  // Re-generate same questions (deterministic for local bank; for AI, store session token — simplified here)
  const questions = await generateQuiz(skill)
  const { correct, total, passed } = gradeQuiz(questions, answers)

  if (!passed) {
    return res.json({
      success: true,
      passed: false,
      correct,
      total,
      message: `${correct}/${total} correct. You need at least 3 to pass. Try again!`,
    })
  }

  // Mark skill as verified in user document
  const user = await User.findById(req.user._id)
  const skillEntry = user.skills.find((s) => s.name.toLowerCase() === skill.toLowerCase())
  if (skillEntry) {
    skillEntry.verified = true
    await user.save()
  }

  // Award points
  await awardPoints(user._id, POINT_RULES.VERIFY_SKILL, `Verified skill: ${skill}`, null, null)

  await notify(req.io, user._id, {
    type: 'skill_verified',
    title: 'Skill Verified! +20 pts',
    body: `Your ${skill} skill is now verified. Badge awarded!`,
    icon: 'circle-check',
    iconColor: 'teal',
  })

  // Queue email
  await enqueueEmail({
    to: user.email,
    templateName: 'skillVerified',
    templateArgs: [user.name, skill],
  })

  res.json({
    success: true,
    passed: true,
    correct,
    total,
    message: `${correct}/${total} correct! Skill verified and +20 pts awarded.`,
  })
}
