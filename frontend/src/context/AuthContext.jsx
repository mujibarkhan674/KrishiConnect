import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from '../api/client.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore the session when the page loads.
  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const d = await api('/auth/login', { method: 'POST', body: { email, password } })
    setToken(d.token)
    setUser(d.user)
    return d
  }, [])

  const register = useCallback(async (payload) => {
    const d = await api('/auth/register', { method: 'POST', body: payload })
    setToken(d.token)
    setUser(d.user)
    return d
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export const dashboardPath = (role) =>
  ({ admin: '/admin', farmer: '/farmer', customer: '/customer' })[role] || '/'
