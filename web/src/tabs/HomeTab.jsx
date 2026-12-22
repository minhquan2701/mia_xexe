import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { supabase } from '../lib/supabaseClient'
import { useCouple } from '../lib/useCouple'
import { daysTogether, nextMilestone, todayInMelbourne } from '../lib/time'

const COOLDOWN_MS = 10_000
const PING_COUNT_KEY = 'miaxexe:pingCount'

function loadPingCount() {
  try {
    const raw = JSON.parse(localStorage.getItem(PING_COUNT_KEY) || 'null')
    if (raw && raw.day === todayInMelbourne()) return raw.count
  } catch {
    // ignore malformed cache
  }
  return 0
}

export default function HomeTab({ name, partner }) {
  const { couple } = useCouple()
  const [cooldownUntil, setCooldownUntil] = useState(0)
  const [pingCount, setPingCount] = useState(loadPingCount)
  const [incomingHeart, setIncomingHeart] = useState(false)
  const confettiFired = useRef(false)

  const startDate = couple?.start_date

  useEffect(() => {
    if (!startDate) return
    const milestone = nextMilestone(startDate)
    if (milestone.isToday && !confettiFired.current) {
      confettiFired.current = true
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } })
    }
  }, [startDate])

  useEffect(() => {
    const channel = supabase
      .channel('pings-listen')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'pings' },
        (payload) => {
          if (payload.new.from_user === partner) {
            setIncomingHeart(true)
            if (navigator.vibrate) navigator.vibrate([40, 60, 40])
            setTimeout(() => setIncomingHeart(false), 2200)
          }
        },
      )
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [partner])

  if (!startDate) {
    return (
      <div className="screen">
        <p>Loading…</p>
      </div>
    )
  }

  const days = daysTogether(startDate)
  const milestone = nextMilestone(startDate)
  const onCooldown = Date.now() < cooldownUntil

  async function sendMiss() {
    if (onCooldown) return
    setCooldownUntil(Date.now() + COOLDOWN_MS)
    const next = pingCount + 1
    setPingCount(next)
    localStorage.setItem(PING_COUNT_KEY, JSON.stringify({ day: todayInMelbourne(), count: next }))
    await supabase.from('pings').insert({ from_user: name })
  }

  return (
    <div className="screen">
      <div className="card" style={{ textAlign: 'center', marginBottom: 16 }}>
        <h2>Day {days} together 💗</h2>
        <p style={{ margin: 0, color: '#c98aa4' }}>
          {milestone.isToday
            ? `Happy ${milestone.label}! 🎉`
            : `${milestone.daysUntil} day${milestone.daysUntil === 1 ? '' : 's'} until ${milestone.label}`}
        </p>
      </div>

      <div className="card" style={{ textAlign: 'center' }}>
        <button
          className="btn"
          style={{
            width: 160,
            height: 160,
            borderRadius: '50%',
            fontSize: 48,
            opacity: onCooldown ? 0.5 : 1,
          }}
          onClick={sendMiss}
          disabled={onCooldown}
        >
          💗
        </button>
        <p style={{ color: '#c98aa4' }}>
          {onCooldown ? 'Sent!' : `Tap to say "I miss u"`} · {pingCount} today
        </p>
      </div>

      {incomingHeart && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 120,
            pointerEvents: 'none',
            animation: 'pulse 0.6s ease-in-out infinite alternate',
          }}
        >
          💗
        </div>
      )}
    </div>
  )
}
