import { createContext, useContext, useState, useEffect } from 'react'
import {
  signInWithEmailAndPassword, signOut, onAuthStateChanged
} from 'firebase/auth'
import { auth } from '../utils/firebase'
import { ADMIN_USERS } from '../data/constants'
import { addAuditEntry } from '../utils/firestoreService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, firebaseUser => {
      if (firebaseUser) {
        // Find matching admin profile
        const profile = ADMIN_USERS.find(u => u.email === firebaseUser.email)
        setUser(profile ? { ...profile, uid: firebaseUser.uid } : null)
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const login = async (email, password) => {
    // First check if the email is in our allowed admin list
    const profile = ADMIN_USERS.find(u => u.email === email.toLowerCase().trim())
    if (!profile) throw new Error('Access denied. Not an authorized admin.')

    try {
      await signInWithEmailAndPassword(auth, email, password)
      await addAuditEntry(profile.id, `Logged in`)
      return true
    } catch (err) {
      // Firebase auth failed — try local password check for demo
      if (profile.password === password) {
        // Local auth fallback (for when Firebase Auth users aren't set up yet)
        setUser(profile)
        await addAuditEntry(profile.id, `Logged in (local auth)`)
        return true
      }
      throw new Error('Invalid email or password.')
    }
  }

  const logout = async () => {
    if (user) await addAuditEntry(user.id, 'Logged out').catch(() => {})
    await signOut(auth).catch(() => {})
    setUser(null)
  }

  const hasPermission = (permission) => {
    if (!user) return false
    return user.permissions?.includes('all') || user.permissions?.includes(permission)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasPermission, isAdmin: !!user }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
