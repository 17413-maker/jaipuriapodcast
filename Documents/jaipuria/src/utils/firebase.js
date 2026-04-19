// src/utils/firebase.js
// Replace .env.example values with your real Firebase credentials

import { initializeApp } from 'firebase/app'
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

export const db      = getFirestore(app)
export const storage = getStorage(app)
export const auth    = getAuth(app)

// Enable offline persistence so the app works on spotty school Wi-Fi
enableIndexedDbPersistence(db).catch(() => {
  // Silently fail — multiple tabs open, offline persistence disabled
})

export default app

// ─── Firestore Collection Names ────────────────────────────────────────────
export const COLLECTIONS = {
  COMPLAINTS:    'complaints',
  RATE_LIMITS:   'rateLimits',
  AUDIT_LOG:     'auditLog',
  POLLS:         'polls',
  POLL_VOTES:    'pollVotes',
  ADMIN_REPLIES: 'adminReplies',
  SETTINGS:      'settings',
}
