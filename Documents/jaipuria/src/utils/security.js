// src/utils/security.js
// All anti-abuse, spam, and security utilities

import { db, COLLECTIONS } from './firebase'
import {
  doc, getDoc, setDoc, updateDoc, serverTimestamp, Timestamp
} from 'firebase/firestore'
import DOMPurify from 'dompurify'

// ─── Device Fingerprint (anonymous — no PII) ────────────────────────────────
// Creates a consistent but anonymous device ID using browser characteristics
export function getDeviceId() {
  let id = localStorage.getItem('_jd')
  if (!id) {
    const raw = [
      navigator.language,
      navigator.platform,
      screen.width + 'x' + screen.height,
      screen.colorDepth,
      new Date().getTimezoneOffset(),
      navigator.hardwareConcurrency || 0,
    ].join('|')
    // Simple hash — not reversible, not PII
    let hash = 0
    for (let i = 0; i < raw.length; i++) {
      hash = ((hash << 5) - hash) + raw.charCodeAt(i)
      hash |= 0
    }
    id = 'dev_' + Math.abs(hash).toString(36) + '_' + Date.now().toString(36)
    localStorage.setItem('_jd', id)
  }
  return id
}

// ─── Rate Limiting ───────────────────────────────────────────────────────────
// Max 3 submissions per device per day
// 20 minute cooldown between any two submissions
export async function checkRateLimit() {
  const deviceId = getDeviceId()
  const ref = doc(db, COLLECTIONS.RATE_LIMITS, deviceId)
  const snap = await getDoc(ref)

  const now = Date.now()
  const DAY_MS     = 24 * 60 * 60 * 1000
  const COOLDOWN_MS = 20 * 60 * 1000  // 20 minutes
  const MAX_PER_DAY = 3

  if (!snap.exists()) {
    // First ever submission from this device
    return { allowed: true, reason: null }
  }

  const data = snap.data()
  const submissions = data.submissions || []

  // Filter to today's submissions only
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todaySubmissions = submissions.filter(ts => ts > todayStart.getTime())

  // Check daily limit
  if (todaySubmissions.length >= MAX_PER_DAY) {
    const resetAt = new Date(todayStart.getTime() + DAY_MS)
    return {
      allowed: false,
      reason: 'daily_limit',
      message: `You have reached the daily limit of ${MAX_PER_DAY} complaints. Resets at midnight.`,
      resetAt,
    }
  }

  // Check cooldown
  const lastSubmission = submissions[submissions.length - 1] || 0
  const timeSinceLast = now - lastSubmission
  if (timeSinceLast < COOLDOWN_MS) {
    const waitMs = COOLDOWN_MS - timeSinceLast
    const waitMins = Math.ceil(waitMs / 60000)
    return {
      allowed: false,
      reason: 'cooldown',
      message: `Please wait ${waitMins} more minute${waitMins > 1 ? 's' : ''} before submitting again.`,
      waitMs,
      waitMins,
    }
  }

  return { allowed: true, reason: null }
}

export async function recordSubmission() {
  const deviceId = getDeviceId()
  const ref = doc(db, COLLECTIONS.RATE_LIMITS, deviceId)
  const snap = await getDoc(ref)
  const now = Date.now()

  if (!snap.exists()) {
    await setDoc(ref, { submissions: [now], deviceId, createdAt: serverTimestamp() })
  } else {
    const prev = snap.data().submissions || []
    // Keep only last 30 days of records
    const cutoff = now - 30 * 24 * 60 * 60 * 1000
    const trimmed = prev.filter(t => t > cutoff)
    await updateDoc(ref, { submissions: [...trimmed, now] })
  }
}

export function getCooldownRemaining() {
  const lastTs = parseInt(localStorage.getItem('_lastSubmit') || '0')
  const COOLDOWN_MS = 20 * 60 * 1000
  const elapsed = Date.now() - lastTs
  return Math.max(0, COOLDOWN_MS - elapsed)
}

export function setLastSubmitTime() {
  localStorage.setItem('_lastSubmit', Date.now().toString())
}

// ─── Input Sanitization ──────────────────────────────────────────────────────
export function sanitizeText(input) {
  if (!input || typeof input !== 'string') return ''
  // DOMPurify strips all HTML/scripts
  const clean = DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
  // Also strip common injection patterns
  return clean
    .replace(/<[^>]*>/g, '')           // Strip any remaining HTML
    .replace(/javascript:/gi, '')       // No JS URLs
    .replace(/on\w+\s*=/gi, '')        // No event handlers
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\uFFFF]/g, '') // Remove control chars
    .trim()
}

export function sanitizeAllFields(obj) {
  const result = {}
  for (const [key, val] of Object.entries(obj)) {
    result[key] = typeof val === 'string' ? sanitizeText(val) : val
  }
  return result
}

// ─── Content Validation ──────────────────────────────────────────────────────
export const CONTENT_RULES = {
  description: { min: 100, max: 2000 },
  related:     { min: 0,   max: 200  },
}

export function validateContentLength(text, field) {
  const rules = CONTENT_RULES[field]
  if (!rules) return { valid: true }
  if (text.length < rules.min) return { valid: false, msg: `Please write at least ${rules.min} characters (${rules.min - text.length} more needed).` }
  if (text.length > rules.max) return { valid: false, msg: `Please keep it under ${rules.max} characters.` }
  return { valid: true }
}

// ─── Duplicate Detector ──────────────────────────────────────────────────────
// Cosine similarity between two complaint descriptions
function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2)
}

function cosineSimilarity(a, b) {
  const tokA = tokenize(a)
  const tokB = tokenize(b)
  if (!tokA.length || !tokB.length) return 0

  const freq = {}
  tokA.forEach(t => { freq[t] = (freq[t] || 0) + 1 })

  let dot = 0, normA = 0, normB = 0
  tokB.forEach(t => {
    if (freq[t]) dot += freq[t]
    normB += 1
  })
  tokA.forEach(t => normA += freq[t] * freq[t])
  normB = tokB.length

  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1)
}

// Check if new complaint is too similar to recent ones
export function checkDuplicate(newDescription, existingComplaints) {
  const THRESHOLD = 0.72 // 72% similarity = likely duplicate
  const RECENT_HOURS = 48

  const cutoff = Date.now() - RECENT_HOURS * 60 * 60 * 1000
  const recent = existingComplaints.filter(c =>
    new Date(c.createdAt?.seconds ? c.createdAt.seconds * 1000 : c.createdAt).getTime() > cutoff
  )

  for (const c of recent) {
    const sim = cosineSimilarity(newDescription, c.description)
    if (sim > THRESHOLD) {
      return {
        isDuplicate: true,
        similarity: Math.round(sim * 100),
        existingCode: c.code,
        message: `This looks very similar to complaint ${c.code} submitted recently. Please check its status first.`,
      }
    }
  }
  return { isDuplicate: false }
}

// ─── AI Spam Filter ──────────────────────────────────────────────────────────
// Uses Anthropic API to detect spam/abuse/gibberish
export async function runAISpamFilter(description, category) {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `You are a content moderator for a school anonymous complaint system in India.

Analyze this complaint and respond with ONLY a JSON object:
{
  "isSpam": boolean,
  "isAbusive": boolean,
  "isGibberish": boolean,
  "isTooVague": boolean,
  "confidenceScore": 0-100,
  "reason": "brief reason if flagged, empty string if clean"
}

Category: ${category}
Complaint: "${description}"

Flag as spam if: random characters, advertisements, repeated words, test submissions.
Flag as abusive if: personal attacks, slurs, threats, extremely offensive language.
Flag as gibberish if: incoherent text, keyboard mashing, no real meaning.
Flag as too vague if: less than 2 sentences of meaningful content.
A complaint can be emotional and still be legitimate. Be generous — only flag clear violations.`
        }]
      })
    })

    if (!response.ok) return { passed: true } // If API fails, allow submission

    const data = await response.json()
    const text = data.content?.[0]?.text || '{}'
    const clean = text.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)

    const flagged = result.isSpam || result.isAbusive || result.isGibberish
    return {
      passed: !flagged,
      isTooVague: result.isTooVague,
      reason: result.reason,
      scores: result,
    }
  } catch {
    return { passed: true } // Fail open — don't block legitimate complaints
  }
}

// ─── reCAPTCHA v3 ────────────────────────────────────────────────────────────
export async function getRecaptchaToken(action = 'submit_complaint') {
  return new Promise((resolve) => {
    if (typeof window.grecaptcha === 'undefined') {
      resolve(null) // reCAPTCHA not loaded, allow submission
      return
    }
    window.grecaptcha.ready(() => {
      window.grecaptcha
        .execute(import.meta.env.VITE_RECAPTCHA_SITE_KEY || 'YOUR_RECAPTCHA_SITE_KEY', { action })
        .then(resolve)
        .catch(() => resolve(null))
    })
  })
}
