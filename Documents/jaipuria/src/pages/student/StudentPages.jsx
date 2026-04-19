// src/pages/student/SuccessPage.jsx
import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLang } from '../../context/LangContext'
import { useDevice } from '../../context/DeviceContext'
import { Copy, Check, Search, Home, AlertTriangle } from 'lucide-react'
import Confetti from 'react-confetti'
import { useWindowSize } from '../../hooks/useWindowSize'

export function SuccessPage() {
  const { t } = useLang()
  const { isMobile } = useDevice()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const [showConfetti, setShowConfetti] = useState(true)
  const { width, height } = useWindowSize()
  const code = state?.code
  const warnings = state?.warnings || []

  useEffect(() => {
    if (!code) navigate('/', { replace: true })
    const t = setTimeout(() => setShowConfetti(false), 5000)
    return () => clearTimeout(t)
  }, [code])

  if (!code) return null

  return (
    <div className={`section-sm ${isMobile ? 'py-10 px-4' : 'py-16'} text-center`}>
      {showConfetti && <Confetti width={width} height={height} recycle={false} numberOfPieces={200} colors={['#0f2d6b','#f5a623','#1563ea','#ffffff']} />}

      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-5xl mx-auto mb-6 shadow-gold animate-float">
        🎉
      </div>

      <h1 className="text-3xl font-extrabold font-display text-navy-700 dark:text-white mb-3">{t('successTitle')}</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">{t('successMsg')}</p>

      {/* Code card */}
      <div className="card p-6 mb-4 border-2 border-gold-300 dark:border-gold-700">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">{t('yourCode')}</p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <span className="text-3xl font-extrabold font-mono tracking-widest text-navy-600 dark:text-gold-400 select-all">{code}</span>
          <button onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2500) }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all
              ${copied ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-navy-100 dark:bg-navy-900/30 text-navy-700 dark:text-navy-400 hover:bg-navy-200'}`}>
            {copied ? <><Check size={14}/> {t('copied')}</> : <><Copy size={14}/> {t('copyCode')}</>}
          </button>
        </div>
        <div className="mt-4 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-400 font-medium">
          {t('codeWarning')}
        </div>
      </div>

      {/* Duplicate warning if flagged */}
      {warnings.some(w => w.type === 'duplicate') && (
        <div className="card p-4 mb-4 border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20">
          <div className="flex items-start gap-2 text-sm text-amber-700 dark:text-amber-400">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <p>{t('duplicateWarning')}</p>
          </div>
        </div>
      )}

      {/* What happens next */}
      <div className="card p-5 mb-6 text-left">
        <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">What happens next?</h3>
        <div className="space-y-2.5">
          {[
            ['🔍','Complaint enters the moderation queue for review within 24 hours.'],
            ['📋','Assigned to the appropriate staff member or committee.'],
            ['💬','You may receive anonymous replies — check with your code.'],
            ['✅','Status updates as we investigate and resolve your complaint.'],
          ].map(([icon, text]) => (
            <div key={text} className="flex items-start gap-2.5">
              <span className="text-base shrink-0">{icon}</span>
              <p className="text-sm text-slate-600 dark:text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to={`/status?code=${code}`} className="btn-navy justify-center"><Search size={16}/> {t('checkStatusNow')}</Link>
        <Link to="/" className="btn-ghost justify-center border border-slate-200 dark:border-slate-700"><Home size={16}/> {t('goHome')}</Link>
      </div>

      <p className="mt-8 text-xs text-slate-400">🔒 Your identity is 100% anonymous. This complaint cannot be traced to you.</p>
    </div>
  )
}

// ─── STATUS PAGE ──────────────────────────────────────────────────────────────
import { useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getComplaintByCode, addReplyToComplaint } from '../../utils/firestoreService'
import { CATEGORIES, STATUSES } from '../../data/constants'
import { AnonymityBanner, SeverityBadge, StatusBadge, CategoryPill } from '../../components/ui'
import { format } from 'date-fns'
import { Send, Clock, MessageCircle, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

export function StatusPage() {
  const { t, lang } = useLang()
  const { isMobile } = useDevice()
  const [params] = useSearchParams()
  const [code, setCode] = useState(params.get('code') || '')
  const [complaint, setComplaint] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(false)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [checked, setChecked] = useState(false)
  const chatEndRef = useRef()

  useEffect(() => {
    if (params.get('code')) handleCheck(null, params.get('code'))
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [complaint?.replies])

  const handleCheck = async (e, override) => {
    e?.preventDefault()
    const c = (override || code).trim().toUpperCase()
    if (!c) return
    setLoading(true)
    setChecked(true)
    try {
      const found = await getComplaintByCode(c)
      if (found && !found.hidden) { setComplaint(found); setNotFound(false) }
      else { setComplaint(null); setNotFound(true) }
    } catch { setNotFound(true) }
    setLoading(false)
  }

  const handleReply = async () => {
    if (!reply.trim() || !complaint) return
    setSending(true)
    try {
      await addReplyToComplaint(complaint.id, { from: 'student', text: reply.trim() })
      setReply('')
      toast.success('Message sent!')
      // Refresh complaint
      const updated = await getComplaintByCode(complaint.code)
      if (updated) setComplaint(updated)
    } catch { toast.error('Failed to send. Try again.') }
    setSending(false)
  }

  const cat = complaint ? CATEGORIES.find(c => c.id === complaint.category) : null
  const statusInfo = complaint ? STATUSES.find(s => s.id === complaint.status) : null
  const publicReplies = (complaint?.replies || []).filter(r => r.from !== 'system')

  const tsToDate = (ts) => {
    if (!ts) return new Date()
    if (ts.seconds) return new Date(ts.seconds * 1000)
    return new Date(ts)
  }

  return (
    <div className={`${isMobile ? 'px-4 py-6' : 'section-sm py-10'}`}>
      <div className="mb-5 page-enter"><AnonymityBanner t={t} /></div>

      {/* Search */}
      <div className="card p-6 mb-5 page-enter s1">
        <h1 className="text-2xl font-extrabold font-display text-navy-700 dark:text-white mb-1">{t('statusTitle')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Enter the code you saved after submitting.</p>
        <form onSubmit={handleCheck} className="flex gap-3">
          <input type="text" value={code} onChange={e => { setCode(e.target.value.toUpperCase()); setChecked(false) }}
            placeholder={t('codePlaceholder')}
            className="input flex-1 font-mono uppercase tracking-wider" maxLength={12} />
          <button type="submit" disabled={loading} className="btn-navy px-5 shrink-0 disabled:opacity-60">
            {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Search size={17} />}
            <span className="hidden sm:inline">{t('checkNow')}</span>
          </button>
        </form>
        {checked && notFound && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400">
            ❌ {t('notFound')}
          </div>
        )}
      </div>

      {complaint && (
        <div className="space-y-4 page-enter s2">
          {/* Status card */}
          <div className="card p-5 border-l-4" style={{ borderLeftColor: statusInfo?.color }}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-slate-400 mb-1">Complaint Code</p>
                <p className="font-mono font-extrabold text-xl text-navy-600 dark:text-gold-400">{complaint.code}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <SeverityBadge id={complaint.severity} lang={lang} />
                <StatusBadge id={complaint.status} lang={lang} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-0.5">{t('submittedOn')}</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                  {format(tsToDate(complaint.createdAt), 'dd MMM yyyy, h:mm a')}
                </p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-0.5">{t('category_label')}</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300 text-xs">{cat?.icon} {lang === 'hi' ? cat?.hi : cat?.en}</p>
              </div>
            </div>
            {complaint.related && (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">📍 {t('relatedTo')}: {complaint.related}</p>
            )}
          </div>

          {/* Description */}
          <div className="card p-5">
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
              <FileText size={15} /> Your Complaint
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
            {complaint.fileNames?.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-400 mb-2">Attached:</p>
                <div className="flex flex-wrap gap-2">
                  {complaint.fileNames.map((n, i) => (
                    <span key={i} className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg text-slate-500">📎 {n}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="card p-5">
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
              <MessageCircle size={15}/> Messages
            </h3>
            {publicReplies.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-400">
                <Clock size={28} className="mx-auto mb-2 opacity-40" />
                {t('noReplies')}
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto mb-4 pr-1">
                {publicReplies.map((msg, i) => (
                  <div key={i} className={`flex ${msg.from === 'student' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm
                      ${msg.from === 'student'
                        ? 'bg-navy-600 text-white rounded-br-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-bl-sm'}`}>
                      <p className={`text-[10px] font-bold mb-1 ${msg.from === 'student' ? 'text-navy-200' : 'text-slate-400'}`}>
                        {msg.from === 'student' ? '👤 You (Anonymous)' : '🏫 School Administration'}
                      </p>
                      <p className="leading-relaxed">{msg.text}</p>
                      <p className={`text-[10px] mt-1.5 ${msg.from === 'student' ? 'text-navy-300' : 'text-slate-400'}`}>
                        {format(tsToDate(msg.ts), 'dd MMM, h:mm a')}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            )}
            {complaint.status !== 'closed' && complaint.status !== 'resolved' && (
              <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <input type="text" value={reply} onChange={e => setReply(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleReply()}
                  placeholder={t('typeMsg')} className="input flex-1 text-sm" />
                <button onClick={handleReply} disabled={sending || !reply.trim()}
                  className="btn-navy px-4 py-2.5 disabled:opacity-50">
                  {sending ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                </button>
              </div>
            )}
            {(complaint.status === 'closed' || complaint.status === 'resolved') && (
              <p className="text-xs text-center text-slate-400 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                ✅ This complaint has been {complaint.status}.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
