import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useCouple } from '../lib/useCouple'
import { daysTogether, todayInMelbourne } from '../lib/time'

export default function UsTab({ name, partner, onSignOut }) {
  const { couple, renameDog } = useCouple()
  const [editingDog, setEditingDog] = useState(false)
  const [dogDraft, setDogDraft] = useState('')
  const [bounce, setBounce] = useState(false)
  const [activeToday, setActiveToday] = useState({ mine: false, theirs: false })

  useEffect(() => {
    const dayStart = `${todayInMelbourne()}T00:00:00`
    supabase
      .from('messages')
      .select('author')
      .gte('created_at', dayStart)
      .then(({ data }) => {
        const authors = new Set((data || []).map((m) => m.author))
        setActiveToday({ mine: authors.has(name), theirs: authors.has(partner) })
      })
  }, [name, partner])

  if (!couple) return <div className="screen">Loading…</div>

  const days = daysTogether(couple.start_date)
  const mood = activeToday.mine && activeToday.theirs ? 'happy' : activeToday.mine || activeToday.theirs ? 'waiting' : 'sleepy'
  const moodEmoji = { happy: '🐶💗', waiting: '🐶', sleepy: '🐶💤' }[mood]
  const moodText = {
    happy: `${couple.dog_name} is happy you both said hi today!`,
    waiting: `${couple.dog_name} is waiting for the other one to say hi today.`,
    sleepy: `${couple.dog_name} is having a quiet day.`,
  }[mood]

  async function saveDogName() {
    const n = dogDraft.trim()
    setEditingDog(false)
    if (n) await renameDog(n)
  }

  return (
    <div className="screen">
      <div className="card" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontWeight: 700 }}>{name}</div>
          <div style={{ fontSize: 12, color: '#c98aa4' }}>Day {days} together</div>
        </div>
        <button className="btn-ghost" onClick={onSignOut}>Switch user</button>
      </div>

      <div className="card" style={{ textAlign: 'center', marginBottom: 16 }}>
        <div
          style={{ fontSize: 72, cursor: 'pointer', display: 'inline-block', transition: 'transform 0.15s', transform: bounce ? 'scale(1.2)' : 'scale(1)' }}
          onClick={() => {
            setBounce(true)
            setTimeout(() => setBounce(false), 150)
          }}
        >
          {moodEmoji}
        </div>
        {editingDog ? (
          <div style={{ marginTop: 8 }}>
            <input value={dogDraft} onChange={(e) => setDogDraft(e.target.value)} autoFocus />
            <button className="btn-ghost" onClick={saveDogName}>Save</button>
          </div>
        ) : (
          <h3 onClick={() => { setEditingDog(true); setDogDraft(couple.dog_name) }} style={{ cursor: 'pointer' }}>
            {couple.dog_name} ✏️
          </h3>
        )}
        <p style={{ color: '#c98aa4', fontSize: 14 }}>{moodText}</p>
      </div>

      <div className="card">
        <h3>About</h3>
        <p style={{ fontSize: 14, color: '#c98aa4' }}>
          Together since {new Date(couple.start_date).toLocaleDateString()}.
        </p>
      </div>
    </div>
  )
}
