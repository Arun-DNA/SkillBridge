import React from 'react'
import Avatar from '../components/Avatar.jsx'
import styles from './LeaderboardPage.module.css'

const ENTRIES = [
  { rank: 1, name: 'Vijay K.', handle: 'vijayk', avatar: 'VK', color: 'pink', skills: 'DSA · Algorithms · C++', pts: 1240, sessions: 24, change: '+2', changeDir: 'up' },
  { rank: 2, name: 'Sana K.', handle: 'sanak', avatar: 'SK', color: 'teal', skills: 'React · Node · TypeScript', pts: 980, sessions: 19, change: '—', changeDir: 'same' },
  { rank: 3, name: 'Priya R.', handle: 'priyar', avatar: 'PR', color: 'coral', skills: 'MongoDB · DB Design', pts: 755, sessions: 14, change: '+1', changeDir: 'up' },
  { rank: 4, name: 'Ravi M.', handle: 'ravim', avatar: 'RM', color: 'green', skills: 'Docker · DevOps · Linux', pts: 620, sessions: 11, change: '−1', changeDir: 'down' },
  { rank: 5, name: 'Ananya S.', handle: 'ananya', avatar: 'AS', color: 'pink', skills: 'TypeScript · Angular', pts: 500, sessions: 9, change: '+2', changeDir: 'up' },
  { rank: 6, name: 'Kiran T.', handle: 'kirant', avatar: 'KT', color: 'gold', skills: 'Java · Spring Boot', pts: 440, sessions: 8, change: '—', changeDir: 'same' },
  { rank: 7, name: 'Meera V.', handle: 'meerav', avatar: 'MV', color: 'teal', skills: 'UI/UX · Figma', pts: 390, sessions: 7, change: '+3', changeDir: 'up' },
  { rank: 8, name: 'Arjun K. (you)', handle: 'arjunk', avatar: 'AK', color: 'purple', skills: 'Python · ML · Data Science', pts: 320, sessions: 6, change: '+3', changeDir: 'up', isMe: true },
]

const PODIUM = [ENTRIES[1], ENTRIES[0], ENTRIES[2]]

export default function LeaderboardPage() {
  return (
    <div className={styles.page}>
      <div className={styles.subtitle}>Powered by Redis sorted sets · Updates in real-time</div>

      {/* Podium */}
      <div className={styles.podium}>
        {PODIUM.map((entry, i) => {
          const heights = [55, 80, 40]
          const avatarSizes = ['lg', 'xl', 'md']
          const medals = ['🥈', '🥇', '🥉']
          const ptColors = ['#c0c0c0', 'var(--gold)', '#cd7f32']
          return (
            <div key={entry.rank} className={styles.podiumSlot}>
              <Avatar initials={entry.avatar} color={entry.color} size={avatarSizes[i]} />
              <div className={styles.podiumName}>{entry.name.split(' ')[0]}</div>
              <div className={styles.podiumPts} style={{ color: ptColors[i] }}>{entry.pts} pts</div>
              <div
                className={styles.podiumBase}
                style={{ height: heights[i], borderColor: ptColors[i] + '33' }}
              >
                <span style={{ fontFamily: 'var(--font-head)', fontSize: i === 1 ? 28 : 20, fontWeight: 800, color: ptColors[i] }}>
                  {medals[i]}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Full list */}
      <div className={styles.list}>
        <div className={styles.listHead}>
          <span>#</span>
          <span>Student</span>
          <span style={{ textAlign: 'center' }}>Sessions</span>
          <span style={{ textAlign: 'right' }}>Points</span>
          <span style={{ textAlign: 'right' }}>Change</span>
        </div>
        {ENTRIES.map((entry) => (
          <div key={entry.rank} className={`${styles.row} ${entry.isMe ? styles.meRow : ''}`}>
            <span className={`${styles.rank} ${entry.rank <= 3 ? styles[`rank${entry.rank}`] : ''}`}>
              {entry.rank}
            </span>
            <div className={styles.userCell}>
              <Avatar initials={entry.avatar} color={entry.color} size="sm" />
              <div>
                <div className={`${styles.entryName} ${entry.isMe ? styles.meText : ''}`}>{entry.name}</div>
                <div className={styles.entrySkills}>{entry.skills}</div>
              </div>
            </div>
            <span className={styles.sessions}>{entry.sessions}</span>
            <span className={`${styles.pts} ${entry.isMe ? styles.meText : ''}`}>{entry.pts}</span>
            <span className={`${styles.change} ${styles[entry.changeDir]}`}>{entry.change}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
