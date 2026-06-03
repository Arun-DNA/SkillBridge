import nodemailer from 'nodemailer'

let transporter = null

function getTransporter() {
  if (transporter) return transporter

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  return transporter
}

export async function sendMail({ to, subject, html }) {
  if (!process.env.SMTP_USER) {
    console.log(`[MAIL SKIPPED] To: ${to} | Subject: ${subject}`)
    return
  }
  const t = getTransporter()
  await t.sendMail({
    from: process.env.EMAIL_FROM || 'SkillBridge <no-reply@skillbridge.dev>',
    to,
    subject,
    html,
  })
}

// ─── Templates ────────────────────────────────────────────────────────────────

export const mailTemplates = {
  sessionAccepted: (learnerName, mentorName, skill, scheduledAt) => ({
    subject: `Session confirmed: ${skill}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:auto">
        <h2 style="color:#6c63ff">Your session is confirmed!</h2>
        <p>Hi ${learnerName},</p>
        <p><strong>${mentorName}</strong> has accepted your request to learn <strong>${skill}</strong>.</p>
        <p>📅 Scheduled: <strong>${new Date(scheduledAt).toLocaleString()}</strong></p>
        <p>Head to SkillBridge to join when the time comes. Good luck!</p>
      </div>
    `,
  }),

  pointsEarned: (name, delta, reason) => ({
    subject: `You earned ${delta} points on SkillBridge!`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:auto">
        <h2 style="color:#f5c542">+${delta} points earned 🏆</h2>
        <p>Hi ${name},</p>
        <p>You just earned <strong>${delta} points</strong> for: ${reason}.</p>
        <p>Keep it up and climb the leaderboard!</p>
      </div>
    `,
  }),

  skillVerified: (name, skill) => ({
    subject: `Your ${skill} skill is now Verified ✅`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:auto">
        <h2 style="color:#2dd4b0">Skill Verified! ✅</h2>
        <p>Hi ${name},</p>
        <p>Congratulations! Your <strong>${skill}</strong> skill has been verified and you've earned a Verified badge + 20 points.</p>
      </div>
    `,
  }),
}
