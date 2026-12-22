import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ChatTab({ name, partner }) {
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    supabase
      .from('messages')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: true })
      .then(({ data }) => setMessages(data || []))

    const channel = supabase
      .channel('messages-listen')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setMessages((prev) => [...prev, payload.new])
          } else if (payload.eventType === 'UPDATE') {
            setMessages((prev) =>
              payload.new.deleted_at
                ? prev.filter((m) => m.id !== payload.new.id)
                : prev.map((m) => (m.id === payload.new.id ? payload.new : m)),
            )
          }
        },
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  // Mark the partner's messages as read while this tab is open.
  useEffect(() => {
    const unread = messages.filter((m) => m.author === partner && !m.read_at)
    if (unread.length === 0) return
    supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .in('id', unread.map((m) => m.id))
      .then(() => {})
  }, [messages, partner])

  async function send() {
    const text = draft.trim()
    if (!text) return
    setDraft('')
    await supabase.from('messages').insert({ author: name, text })
  }

  async function saveEdit(id) {
    const text = editDraft.trim()
    setEditingId(null)
    if (!text) return
    await supabase.from('messages').update({ text, edited_at: new Date().toISOString() }).eq('id', id)
  }

  async function remove(id) {
    if (!confirm('Delete this message?')) return
    await supabase.from('messages').update({ deleted_at: new Date().toISOString() }).eq('id', id)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="screen" style={{ flex: 1 }}>
        {messages.map((m) => {
          const mine = m.author === name
          return (
            <div
              key={m.id}
              style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 8 }}
            >
              <div
                style={{
                  maxWidth: '75%',
                  background: mine ? 'var(--pink)' : 'white',
                  color: mine ? 'white' : 'var(--text)',
                  borderRadius: 18,
                  padding: '8px 14px',
                }}
                onDoubleClick={() => {
                  if (!mine) return
                  setEditingId(m.id)
                  setEditDraft(m.text)
                }}
              >
                {editingId === m.id ? (
                  <div>
                    <input
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      style={{ color: '#333' }}
                      autoFocus
                    />
                    <div style={{ marginTop: 4 }}>
                      <button className="btn-ghost" onClick={() => saveEdit(m.id)}>Save</button>
                      <button className="btn-ghost" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>{m.text}</div>
                    <div style={{ fontSize: 10, opacity: 0.7, display: 'flex', gap: 6 }}>
                      {m.edited_at && <span>edited</span>}
                      {mine && m.read_at && <span>seen</span>}
                      {mine && (
                        <button
                          className="btn-ghost"
                          style={{ padding: 0, fontSize: 10, color: mine ? 'white' : 'var(--pink)' }}
                          onClick={() => remove(m.id)}
                        >
                          delete
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: 'flex', gap: 8, padding: 12, borderTop: '1px solid var(--soft-pink)' }}>
        <input
          style={{ flex: 1, borderRadius: 999, border: '1px solid var(--soft-pink)', padding: '10px 16px' }}
          value={draft}
          placeholder="Message…"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button className="btn" onClick={send}>Send</button>
      </div>
    </div>
  )
}
