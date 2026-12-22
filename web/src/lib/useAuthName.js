import { useState, useCallback } from 'react'

const KEY = 'miaxexe:name'

export function useAuthName() {
  const [name, setNameState] = useState(() => localStorage.getItem(KEY))

  const setName = useCallback((value) => {
    localStorage.setItem(KEY, value)
    setNameState(value)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(KEY)
    setNameState(null)
  }, [])

  const partner = name === 'Quan' ? 'Mia' : name === 'Mia' ? 'Quan' : null

  return { name, partner, setName, signOut }
}
