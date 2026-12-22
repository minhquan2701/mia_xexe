import { useEffect, useState, useCallback } from 'react'
import { supabase } from './supabaseClient'

export function useCouple() {
  const [couple, setCouple] = useState(null)

  useEffect(() => {
    let active = true
    supabase
      .from('couple')
      .select('*')
      .eq('id', 'main')
      .single()
      .then(({ data }) => {
        if (active) setCouple(data)
      })

    const channel = supabase
      .channel('couple-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'couple', filter: 'id=eq.main' },
        (payload) => setCouple(payload.new),
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [])

  const renameDog = useCallback(async (dogName) => {
    const { data } = await supabase
      .from('couple')
      .update({ dog_name: dogName })
      .eq('id', 'main')
      .select()
      .single()
    if (data) setCouple(data)
  }, [])

  return { couple, renameDog }
}
