import { useState } from 'react'
import Login from './components/Login'
import TabBar from './components/TabBar'
import HomeTab from './tabs/HomeTab'
import ChatTab from './tabs/ChatTab'
import MapTab from './tabs/MapTab'
import ListTab from './tabs/ListTab'
import UsTab from './tabs/UsTab'
import { useAuthName } from './lib/useAuthName'

export default function App() {
  const { name, partner, setName, signOut } = useAuthName()
  const [tab, setTab] = useState('home')

  if (!name) {
    return (
      <div className="app">
        <Login onPick={setName} />
      </div>
    )
  }

  return (
    <div className="app">
      {tab === 'home' && <HomeTab name={name} partner={partner} />}
      {tab === 'chat' && <ChatTab name={name} partner={partner} />}
      {tab === 'map' && <MapTab name={name} partner={partner} />}
      {tab === 'list' && <ListTab name={name} partner={partner} />}
      {tab === 'us' && <UsTab name={name} partner={partner} onSignOut={signOut} />}
      <TabBar active={tab} onChange={setTab} />
    </div>
  )
}
