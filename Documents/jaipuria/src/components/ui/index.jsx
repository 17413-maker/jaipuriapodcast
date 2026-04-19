// src/components/ui/index.jsx
import { SEVERITIES, STATUSES, CATEGORIES } from '../../data/constants'

export { default as Logo } from './Logo'

export function AnonymityBanner({ t, full = false }) {
  return (
    <div className="anon-banner">
      <span>🛡️</span>
      <span>{full ? t('anonymousFull') : t('anonymousBadge')}</span>
    </div>
  )
}

export function SeverityBadge({ id, lang = 'en' }) {
  const s = SEVERITIES.find(x => x.id === id)
  if (!s) return null
  return (
    <span className="badge font-semibold" style={{ background: s.bg, color: s.color }}>
      {s.emoji} {lang === 'hi' ? s.hi : s.en}
    </span>
  )
}

export function StatusBadge({ id, lang = 'en' }) {
  const s = STATUSES.find(x => x.id === id)
  if (!s) return null
  return (
    <span className="badge" style={{ background: s.bg, color: s.color }}>
      {lang === 'hi' ? s.hi : s.en}
    </span>
  )
}

export function CategoryPill({ id, lang = 'en' }) {
  const c = CATEGORIES.find(x => x.id === id)
  if (!c) return null
  return (
    <span className="badge bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
      {c.icon} {lang === 'hi' ? c.hi : c.en}
    </span>
  )
}

export function Spinner({ size = 'sm', color = 'text-current' }) {
  const s = { xs: 'w-3 h-3', sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }[size] || 'w-4 h-4'
  return <span className={`${s} ${color} border-2 border-current border-t-transparent rounded-full animate-spin inline-block`} />
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="text-6xl mb-4 animate-float">{icon}</div>
      <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">{title}</h3>
      {subtitle && <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <div className="skeleton h-4 w-1/3" />
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-3/4" />
      <div className="flex gap-2 mt-2">
        <div className="skeleton h-5 w-16 rounded-full" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative card w-full ${widths[size]} max-h-[92vh] overflow-y-auto p-6 animate-fade-up`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg text-slate-400 hover:text-slate-600">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ProgressBar({ value, max, color = '#1563ea', label }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-500 dark:text-slate-400">{label}</span>
          <span className="font-semibold text-slate-700 dark:text-slate-300">{pct}%</span>
        </div>
      )}
      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export function CooldownTimer({ remainingMs, onExpire }) {
  const [remaining, setRemaining] = React.useState(remainingMs)

  React.useEffect(() => {
    if (remaining <= 0) { onExpire?.(); return }
    const id = setInterval(() => {
      setRemaining(r => {
        if (r <= 1000) { onExpire?.(); clearInterval(id); return 0 }
        return r - 1000
      })
    }, 1000)
    return () => clearInterval(id)
  }, [])

  const mins = Math.floor(remaining / 60000)
  const secs = Math.floor((remaining % 60000) / 1000)

  return (
    <div className="flex flex-col items-center gap-2 py-4">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" fill="none" stroke="#e2e8f0" strokeWidth="4"/>
          <circle cx="32" cy="32" r="28" fill="none" stroke="#f5a623" strokeWidth="4"
            strokeDasharray={`${(remaining / remainingMs) * 175.9} 175.9`}
            strokeLinecap="round" className="transition-all duration-1000"/>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold font-mono text-gold-600 dark:text-gold-400">
            {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
          </span>
        </div>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
        Cooldown — submit again in {mins}m {secs}s
      </p>
    </div>
  )
}

// Need React import for CooldownTimer
import React from 'react'
