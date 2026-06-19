'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getStoredUser, clearAuth, isLoggedIn } from '@/lib/api'

// Create the context
const AuthContext = createContext(null)

// AuthProvider wraps the app and provides user state everywhere
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true while checking localStorage
  const router = useRouter()

  useEffect(() => {
    // On first load, restore user from localStorage so page refresh keeps login
    if (isLoggedIn()) {
      const storedUser = getStoredUser()
      setUser(storedUser)
    }
    setLoading(false)
  }, [])

  // Call this after successful login or signup
  function loginUser(userData) {
    setUser(userData)
  }

  // Call this to log out
  function logoutUser() {
    clearAuth()
    setUser(null)
    router.push('/auth/login')
  }

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook — use this in any component to access auth state
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}
