// src/utils/firestoreService.js
// All Firebase/Firestore read-write operations

import {
  collection, doc, addDoc, getDoc, getDocs, updateDoc, query,
  orderBy, where, limit, serverTimestamp, onSnapshot, writeBatch,
  increment, arrayUnion, Timestamp
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage, COLLECTIONS } from './firebase'
import { generateCode } from '../data/constants'

// ─── COMPLAINTS ───────────────────────────────────────────────────────────────

export async function createComplaint(data) {
  const code = generateCode()

  // Ensure unique code
  let finalCode = code
  let attempts = 0
  while (attempts < 5) {
    const existing = await getComplaintByCode(finalCode)
    if (!existing) break
    finalCode = generateCode()
    attempts++
  }

  const complaint = {
    code: finalCode,
    category: data.category,
    severity: data.severity,
    description: data.description,
    related: data.related || '',
    status: 'pending',
    moderated: false,
    hidden: false,
    viewed: false,
    assignedTo: null,
    adminNotes: [],
    replies: [],
    fileUrls: data.fileUrls || [],
    fileNames: data.fileNames || [],
    spamScore: data.spamScore || null,
    recaptchaScore: data.recaptchaScore || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  const docRef = await addDoc(collection(db, COLLECTIONS.COMPLAINTS), complaint)
  return { id: docRef.id, code: finalCode }
}

export async function getComplaintByCode(code) {
  const q = query(
    collection(db, COLLECTIONS.COMPLAINTS),
    where('code', '==', code.trim().toUpperCase()),
    limit(1)
  )
  const snap = await getDocs(q)
  if (snap.empty) return null
  const d = snap.docs[0]
  return { id: d.id, ...d.data() }
}

export async function getAllComplaints() {
  const q = query(collection(db, COLLECTIONS.COMPLAINTS), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function getRecentComplaints(limitCount = 20) {
  const q = query(
    collection(db, COLLECTIONS.COMPLAINTS),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export function subscribeToComplaints(callback) {
  const q = query(collection(db, COLLECTIONS.COMPLAINTS), orderBy('createdAt', 'desc'))
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}

export async function updateComplaint(id, patch) {
  const ref = doc(db, COLLECTIONS.COMPLAINTS, id)
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() })
}

export async function addReplyToComplaint(id, replyObj) {
  const ref = doc(db, COLLECTIONS.COMPLAINTS, id)
  await updateDoc(ref, {
    replies: arrayUnion({ ...replyObj, ts: new Date().toISOString() }),
    updatedAt: serverTimestamp(),
  })
}

export async function addAdminNoteToComplaint(id, note) {
  const ref = doc(db, COLLECTIONS.COMPLAINTS, id)
  await updateDoc(ref, {
    adminNotes: arrayUnion(note),
    updatedAt: serverTimestamp(),
  })
}

// ─── FILE UPLOADS ─────────────────────────────────────────────────────────────

export async function uploadComplaintFiles(files, code) {
  const results = []
  for (const file of files) {
    const ext = file.name.split('.').pop()
    const safeName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
    const storageRef = ref(storage, `complaints/${code}/${safeName}`)
    await uploadBytes(storageRef, file)
    const url = await getDownloadURL(storageRef)
    results.push({ url, name: file.name, size: file.size, type: file.type })
  }
  return results
}

// ─── AUDIT LOG ────────────────────────────────────────────────────────────────

export async function addAuditEntry(adminId, action, details = {}) {
  await addDoc(collection(db, COLLECTIONS.AUDIT_LOG), {
    adminId,
    action,
    details,
    ts: serverTimestamp(),
  })
}

export async function getAuditLog(limitCount = 50) {
  const q = query(
    collection(db, COLLECTIONS.AUDIT_LOG),
    orderBy('ts', 'desc'),
    limit(limitCount)
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

// ─── POLLS ────────────────────────────────────────────────────────────────────

export async function getPollData(pollId) {
  const ref = doc(db, COLLECTIONS.POLLS, pollId)
  const snap = await getDoc(ref)
  return snap.exists() ? snap.data() : {}
}

export async function submitPollVote(pollId, value) {
  const ref = doc(db, COLLECTIONS.POLLS, pollId)
  const snap = await getDoc(ref)
  const key = String(value)
  if (!snap.exists()) {
    await updateDoc(ref, { [key]: 1 }).catch(async () => {
      const { setDoc } = await import('firebase/firestore')
      await setDoc(ref, { [key]: 1 })
    })
  } else {
    await updateDoc(ref, { [key]: increment(1) })
  }
}

// ─── STATS ────────────────────────────────────────────────────────────────────

export async function getStats() {
  const complaints = await getAllComplaints()
  return {
    total:       complaints.length,
    pending:     complaints.filter(c => c.status === 'pending').length,
    resolved:    complaints.filter(c => c.status === 'resolved' || c.status === 'closed').length,
    urgent:      complaints.filter(c => c.severity === 'urgent' && c.status === 'pending').length,
    unmoderated: complaints.filter(c => !c.moderated && !c.hidden).length,
    unread:      complaints.filter(c => !c.viewed).length,
    inprogress:  complaints.filter(c => c.status === 'inprogress' || c.status === 'review').length,
  }
}
