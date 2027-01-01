import { useCallback, useEffect, useState } from 'react'
import Dashboard from './Dashboard.jsx'
import Landing from './Landing.jsx'
import Login from './Login.jsx'

export default function App() {
  const [user, setUser] = useState(null)
  const [hash, setHash] = useState(location.hash) // #signin and #signup are pages, so Back works
  useEffect(() => {
    const update = () => setHash(location.hash)
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  const logout = useCallback(() => {
    setUser(null)
    location.hash = 'signin'
  }, [])

  if (user) return <Dashboard user={user} onLogout={logout} />
  if (hash === '#signin' || hash === '#signup') {
    return <Login key={hash} isNew={hash === '#signup'} onLogin={setUser} />
  }
  return <Landing />
}
