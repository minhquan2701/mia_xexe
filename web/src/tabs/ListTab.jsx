import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ListTab({ name }) {
  const [items, setItems] = useState([])
  const [view, setView] = useState('todo') // 'todo' | 'done'
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [celebrating, setCelebrating] = useState(false)

  useEffect(() => {
    supabase
      .from('list_items')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setItems(data || []))

    const channel = supabase
      .channel('list-items-listen')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'list_items' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setItems((prev) => [payload.new, ...prev])
        } else if (payload.eventType === 'UPDATE') {
          setItems((prev) => prev.map((i) => (i.id === payload.new.id ? payload.new : i)))
        } else if (payload.eventType === 'DELETE') {
          setItems((prev) => prev.filter((i) => i.id !== payload.old.id))
        }
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  async function addItem() {
    const t = title.trim()
    if (!t) return
    await supabase.from('list_items').insert({ title: t, note: note.trim() || null, created_by: name })
    setTitle('')
    setNote('')
    setAdding(false)
  }

  async function saveEdit(id) {
    const item = items.find((i) => i.id === id)
    setEditingId(null)
    await supabase.from('list_items').update({ title: item.title, note: item.note }).eq('id', id)
  }

  async function toggle(item) {
    const completed = !item.completed
    await supabase
      .from('list_items')
      .update({
        completed,
        completed_by: completed ? name : null,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq('id', item.id)
    if (completed) {
      setCelebrating(true)
      setTimeout(() => setCelebrating(false), 1200)
    }
  }

  async function remove(id) {
    if (!confirm('Delete this item?')) return
    await supabase.from('list_items').delete().eq('id', id)
  }

  const todo = items.filter((i) => !i.completed)
  const done = items.filter((i) => i.completed)
  const shown = view === 'todo' ? todo : done

  return (
    <div className="screen">
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          className={view === 'todo' ? 'btn' : 'btn btn-secondary'}
          style={{ flex: 1 }}
          onClick={() => setView('todo')}
        >
          To do
        </button>
        <button
          className={view === 'done' ? 'btn' : 'btn btn-secondary'}
          style={{ flex: 1 }}
          onClick={() => setView('done')}
        >
          Done ({done.length})
        </button>
      </div>

      {view === 'done' && <p style={{ color: '#c98aa4' }}>{done.length} things done together 💗</p>}

      {view === 'todo' &&
        shown.map((item) => (
          <div key={item.id} className="card" style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
            <button
              onClick={() => toggle(item)}
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '2px solid var(--pink)',
                background: 'white',
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1 }}>
              {editingId === item.id ? (
                <div>
                  <input
                    style={{ width: '100%', marginBottom: 4 }}
                    value={item.title}
                    onChange={(e) =>
                      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, title: e.target.value } : i)))
                    }
                  />
                  <input
                    style={{ width: '100%' }}
                    value={item.note || ''}
                    placeholder="Note (optional)"
                    onChange={(e) =>
                      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, note: e.target.value } : i)))
                    }
                  />
                  <div style={{ marginTop: 4 }}>
                    <button className="btn-ghost" onClick={() => saveEdit(item.id)}>Save</button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ fontWeight: 600 }}>{item.title}</div>
                  {item.note && <div style={{ color: '#c98aa4', fontSize: 14 }}>{item.note}</div>}
                  <div style={{ marginTop: 4 }}>
                    <button className="btn-ghost" style={{ padding: 0, marginRight: 12 }} onClick={() => setEditingId(item.id)}>
                      Edit
                    </button>
                    <button className="btn-ghost" style={{ padding: 0 }} onClick={() => remove(item.id)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}

      {view === 'done' &&
        shown.map((item) => (
          <div key={item.id} className="card" style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 600 }}>{item.title}</div>
            <div style={{ fontSize: 12, color: '#c98aa4' }}>
              Completed {new Date(item.completed_at).toLocaleDateString()} by {item.completed_by}
            </div>
            <button className="btn-ghost" style={{ padding: 0, marginTop: 4 }} onClick={() => toggle(item)}>
              Undo
            </button>
          </div>
        ))}

      {view === 'todo' &&
        (adding ? (
          <div className="card">
            <input
              style={{ width: '100%', marginBottom: 8 }}
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
            <input
              style={{ width: '100%', marginBottom: 8 }}
              placeholder="Note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button className="btn" onClick={addItem}>Add</button>
            <button className="btn-ghost" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        ) : (
          <button className="btn" style={{ width: '100%' }} onClick={() => setAdding(true)}>
            + Add something to do together
          </button>
        ))}

      {celebrating && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 100,
            pointerEvents: 'none',
          }}
        >
          💗
        </div>
      )}
    </div>
  )
}
