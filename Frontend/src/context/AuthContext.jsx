import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token  = localStorage.getItem('bt_token')
    const stored = localStorage.getItem('bt_user')
    if (token && stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem('bt_token')
        localStorage.removeItem('bt_user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/login', { email, password })
    const { token, user } = res.data
    localStorage.setItem('bt_token', token)
    localStorage.setItem('bt_user', JSON.stringify(user))
    setUser(user)
    return user
  }

  const logout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // ignore
    }
    localStorage.removeItem('bt_token')
    localStorage.removeItem('bt_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      loading,
      isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)