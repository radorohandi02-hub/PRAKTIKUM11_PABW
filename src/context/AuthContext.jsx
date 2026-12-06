import { createContext, useContext, useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('sipustaka_user')) } catch { return null } })
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const check = async () => {
      const token = localStorage.getItem('sipustaka_token')
      if (!token) { setLoading(false); return }
      try {
        const res = await apiRequest('/auth/me')
        const current = res?.data?.user ?? res?.data ?? res?.user ?? res
        setUser(current); localStorage.setItem('sipustaka_user', JSON.stringify(current))
      } catch { setUser(null); localStorage.removeItem('sipustaka_user'); localStorage.removeItem('sipustaka_token') }
      finally { setLoading(false) }
    }
    check()
    const unauthorized = () => { setUser(null); setLoading(false) }
    window.addEventListener('sipustaka:unauthorized', unauthorized)
    return () => window.removeEventListener('sipustaka:unauthorized', unauthorized)
  }, [])
  const login = async (email, password) => {
    const res = await apiRequest('/login', { method:'POST', body:{ email, password } })
    const data = res.data ?? res
    localStorage.setItem('sipustaka_token', data.token); localStorage.setItem('sipustaka_user', JSON.stringify(data.user)); setUser(data.user)
  }
  const register = async (name, email, password, password_confirmation) => {
    const res = await apiRequest('/register', { method:'POST', body:{ name, email, password, password_confirmation } })
    const data = res.data ?? res
    localStorage.setItem('sipustaka_token', data.token); localStorage.setItem('sipustaka_user', JSON.stringify(data.user)); setUser(data.user)
  }
  const logout = async () => { try { await apiRequest('/logout', { method:'POST' }) } finally { localStorage.removeItem('sipustaka_token'); localStorage.removeItem('sipustaka_user'); setUser(null) } }
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
