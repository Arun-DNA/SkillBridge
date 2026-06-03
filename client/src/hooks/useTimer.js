import { useState, useEffect, useRef } from 'react'

export function useTimer(startedAt, durationMinutes) {
  const [remaining, setRemaining] = useState(0)
  const intervalRef = useRef(null)

  useEffect(() => {
    const endTime = startedAt + durationMinutes * 60 * 1000

    const tick = () => {
      const now = Date.now()
      const diff = Math.max(0, Math.floor((endTime - now) / 1000))
      setRemaining(diff)
      if (diff <= 0) clearInterval(intervalRef.current)
    }

    tick()
    intervalRef.current = setInterval(tick, 1000)
    return () => clearInterval(intervalRef.current)
  }, [startedAt, durationMinutes])

  const minutes = Math.floor(remaining / 60).toString().padStart(2, '0')
  const seconds = (remaining % 60).toString().padStart(2, '0')

  return { remaining, formatted: `${minutes}:${seconds}`, isExpired: remaining <= 0 }
}
