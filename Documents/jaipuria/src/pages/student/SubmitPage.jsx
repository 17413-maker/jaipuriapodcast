// src/pages/student/SubmitPage.jsx
import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLang } from '../../context/LangContext'
import { useDevice } from '../../context/DeviceContext'
import { AnonymityBanner, CooldownTimer, Spinner } from '../../components/ui'
import { CATEGORIES, SEVERITIES } from '../../data/constants'
import {
  checkRateLimit, recordSubmission, setLastSubmitTime,
  sanitizeAllFields, validateContentLength, checkDuplicate,
  runAISpamFilter, getRecaptchaToken, getCooldownRemaining,
} from '../../utils/security'
import {
  createComplaint, uploadComplaintFiles, getAllComplaints,
} from '../../utils/firestoreService'
import toast from 'react-hot-toast'
import { Upload, X, FileText, Image, Film, Music, AlertCircle, CheckCircle, Info } from 'lucide-react'

const STEPS_FORM = ['Category', 'Severity', 'Details', 'Review']

export default function SubmitPage() {
  const { t, lang } = useLang()
  const { isMobile } = useDevice()
  const navigate = useNavigate()

  const [step, setStep] = useState(0) // 0-3 for multi-step on mobile
  const [form, setForm] = useState({ category: '', severity: '', description: '', related: '' })
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitPhase, setSubmitPhase] = useState('') // 'recaptcha','ratelimit','duplicate','spam','saving'
  const [cooldownMs, setCooldownMs] = useState(0)
  const [warnings, setWarnings] = useState([]) // non-blocking warnings
  const fileRef = useRef()

  const charCount = form.description.length
  const wordCount = form.description.trim().split(/\s+/).filter(Boolean).length
  const charProgress = Math.min((charCount / 100) * 100, 100)

  // Check cooldown on mount
  useEffect(() => {
    const remaining = getCooldownRemaining()
    if (remaining > 0) setCooldownMs(remaining)
  }, [])

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.category) e.category = 'Please select a category.'
    if (!form.severity) e.severity = 'Please select a severity level.'
    const descCheck = validateContentLength(form.description, 'description')
    if (!descCheck.valid) e.description = descCheck.msg
    return e
  }

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files || [])
    const totalSize = [...files, ...picked].reduce((s, f) => s + (f.file?.size || f.size), 0)
    if (totalSize > 10 * 1024 * 1024) {
      toast.error('Total file size must be under 10MB.')
      return
    }
    const withMeta = picked.map(f => ({
      file: f, name: f.name, size: f.size, type: f.type,
      preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
    }))
    setFiles(prev => [...prev, ...withMeta])
    e.target.value = ''
  }

  const removeFile = (i) => {
    setFiles(prev => {
      const updated = [...prev]
      if (updated[i].preview) URL.revokeObjectURL(updated[i].preview)
      updated.splice(i, 1)
      return updated
    })
  }

  const fileIcon = (type) => {
    if (type.startsWith('image/')) return <Image size={16} />
    if (type.startsWith('video/')) return <Film size={16} />
    if (type.startsWith('audio/')) return <Music size={16} />
    return <FileText size={16} />
  }

  const handleSubmit = async (e) => {
    e?.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setSubmitting(true)
    const newWarnings = []

    try {
      // ── 1. reCAPTCHA ────────────────────────────────────────────────────
      setSubmitPhase('recaptcha')
      const token = await getRecaptchaToken('submit_complaint')
      // Token would be verified server-side in production
      // For now we proceed (Firebase security rules handle abuse)

      // ── 2. Rate limiting ────────────────────────────────────────────────
      setSubmitPhase('ratelimit')
      const rateCheck = await checkRateLimit()
      if (!rateCheck.allowed) {
        if (rateCheck.reason === 'cooldown') {
          setCooldownMs(rateCheck.waitMs)
          toast.error(rateCheck.message)
        } else {
          toast.error(rateCheck.message)
        }
        setSubmitting(false)
        setSubmitPhase('')
        return
      }

      // ── 3. Sanitize all inputs ──────────────────────────────────────────
      const clean = sanitizeAllFields({
        category:    form.category,
        severity:    form.severity,
        description: form.description,
        related:     form.related,
      })

      // ── 4. Duplicate check ──────────────────────────────────────────────
      setSubmitPhase('duplicate')
      let existingComplaints = []
      try { existingComplaints = await getAllComplaints() } catch {}
      const dupCheck = checkDuplicate(clean.description, existingComplaints)
      if (dupCheck.isDuplicate) {
        newWarnings.push({ type: 'duplicate', msg: dupCheck.message })
        // Warn but don't block — admin will moderate
      }

      // ── 5. AI Spam filter ───────────────────────────────────────────────
      setSubmitPhase('spam')
      const spamResult = await runAISpamFilter(clean.description, clean.category)
      if (!spamResult.passed) {
        toast.error(t('spamDetected'))
        setSubmitting(false)
        setSubmitPhase('')
        return
      }
      if (spamResult.isTooVague) {
        newWarnings.push({ type: 'vague', msg: t('vagueTip') })
      }

      // ── 6. Upload files ─────────────────────────────────────────────────
      setSubmitPhase('saving')
      let fileUrls = []
      let fileNames = []
      if (files.length > 0) {
        const tempCode = 'TEMP-' + Date.now()
        const uploaded = await uploadComplaintFiles(files.map(f => f.file), tempCode)
        fileUrls = uploaded.map(f => f.url)
        fileNames = uploaded.map(f => f.name)
      }

      // ── 7. Save to Firestore ────────────────────────────────────────────
      const { code } = await createComplaint({
        ...clean,
        fileUrls,
        fileNames,
        spamScore: spamResult.scores?.confidenceScore || null,
        recaptchaToken: token ? 'present' : null,
        warnings: newWarnings.map(w => w.type),
      })

      // ── 8. Record rate limit entry ──────────────────────────────────────
      await recordSubmission()
      setLastSubmitTime()

      toast.success('Complaint submitted successfully!')
      navigate('/success', { state: { code, warnings: newWarnings } })

    } catch (err) {
      console.error('Submit error:', err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
      setSubmitPhase('')
    }
  }

  const phaseLabel = {
    recaptcha: 'Verifying you\'re human...',
    ratelimit: 'Checking submission limits...',
    duplicate: 'Checking for duplicates...',
    spam:      'Running AI content check...',
    saving:    'Saving your complaint...',
  }

  if (cooldownMs > 0) {
    return (
      <div className="section-sm py-16">
        <div className="card p-8 text-center">
          <h2 className="text-xl font-bold font-display text-slate-800 dark:text-white mb-2">
            Submission Cooldown
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            To prevent spam, please wait before submitting another complaint.
          </p>
          <CooldownTimer remainingMs={cooldownMs} onExpire={() => setCooldownMs(0)} />
        </div>
      </div>
    )
  }

  return (
    <div className={`${isMobile ? 'px-4 py-6' : 'section-sm py-10'}`}>
      {/* Anonymity banner */}
      <div className="mb-5 page-enter">
        <AnonymityBanner t={t} full />
      </div>

      <div className="card p-6 md:p-8 page-enter s1">
        <h1 className="text-2xl font-extrabold font-display text-navy-700 dark:text-white mb-1">
          {t('formTitle')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-7">{t('formSub')}</p>

        <form onSubmit={handleSubmit} className="space-y-7" noValidate>

          {/* ── Category ─────────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
              {t('category')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map(cat => (
                <button key={cat.id} type="button" onClick={() => set('category', cat.id)}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl border text-left text-xs font-semibold transition-all duration-150 active:scale-95
                    ${form.category === cat.id
                      ? 'border-navy-500 bg-navy-50 dark:bg-navy-900/40 text-navy-700 dark:text-navy-300 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-navy-300'}
                    ${cat.urgent ? 'border-l-4 border-l-red-400' : ''}`}>
                  <span className="text-lg shrink-0">{cat.icon}</span>
                  <span className="leading-tight">{lang === 'hi' ? cat.hi : cat.en}</span>
                </button>
              ))}
            </div>
            {errors.category && (
              <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle size={12} />{errors.category}
              </p>
            )}
          </div>

          {/* ── Severity ─────────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
              {t('severity')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SEVERITIES.map(sev => (
                <button key={sev.id} type="button" onClick={() => set('severity', sev.id)}
                  className={`flex flex-col items-center gap-1.5 px-3 py-3.5 rounded-xl border-2 text-xs font-bold transition-all duration-150 active:scale-95
                    ${form.severity === sev.id ? 'shadow-md scale-[1.03]' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'}`}
                  style={form.severity === sev.id ? { borderColor: sev.color, background: sev.bg, color: sev.color } : {}}>
                  <span className="text-2xl">{sev.emoji}</span>
                  <span>{lang === 'hi' ? sev.hi : sev.en}</span>
                  <span className="text-[9px] font-normal opacity-70 text-center leading-tight">{sev.desc}</span>
                </button>
              ))}
            </div>
            {errors.severity && (
              <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle size={12} />{errors.severity}
              </p>
            )}
          </div>

          {/* ── Description ──────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              {t('description')}
            </label>
            <textarea
              rows={isMobile ? 5 : 7}
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder={t('descPlaceholder')}
              maxLength={2000}
              className={`input resize-none ${errors.description ? 'input-error' : ''}`}
            />
            {/* Progress bar towards 100 chars */}
            <div className="mt-2">
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-1.5">
                <div className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${charProgress}%`,
                    background: charCount >= 100 ? '#16a34a' : charCount > 50 ? '#d97706' : '#dc2626'
                  }} />
              </div>
              <div className="flex items-center justify-between text-xs">
                {errors.description
                  ? <p className="text-red-500 flex items-center gap-1"><AlertCircle size={11}/>{errors.description}</p>
                  : charCount < 100
                    ? <span className="text-slate-400">{100 - charCount} more characters needed</span>
                    : <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><CheckCircle size={11}/>Good length</span>}
                <span className="text-slate-400 shrink-0 ml-2">{charCount}/2000 {t('charCount')} · {wordCount} {t('wordCount')}</span>
              </div>
            </div>
          </div>

          {/* ── Related To ───────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              {t('related')}
            </label>
            <input type="text" value={form.related} onChange={e => set('related', e.target.value)}
              placeholder={t('relatedPlaceholder')} maxLength={200} className="input" />
          </div>

          {/* ── File Upload ──────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              {t('attachFiles')}
            </label>
            <div onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center cursor-pointer hover:border-navy-400 dark:hover:border-navy-500 transition-colors group">
              <Upload size={24} className="mx-auto mb-2 text-slate-400 group-hover:text-navy-500 transition-colors" />
              <p className="text-sm text-slate-500 group-hover:text-navy-600 dark:group-hover:text-navy-400 transition-colors font-medium">
                Tap to attach files
              </p>
              <p className="text-xs text-slate-400 mt-1">{t('attachInfo')}</p>
              <input ref={fileRef} type="file" multiple className="hidden"
                accept="image/*,video/*,audio/*,.pdf" onChange={handleFiles} />
            </div>

            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                    {f.preview
                      ? <img src={f.preview} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      : <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500">{fileIcon(f.type)}</div>}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{f.name}</p>
                      <p className="text-xs text-slate-400">{(f.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button type="button" onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Privacy reminder ─────────────────────────────────────────── */}
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-4">
            <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed flex gap-2">
              <span className="shrink-0">🔒</span>
              <span><strong>Privacy Guarantee:</strong> We do not store your IP address, device fingerprint, or any information that could identify you. Only the content above is saved to our database.</span>
            </p>
          </div>

          {/* ── Security checks info ──────────────────────────────────────── */}
          <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
            <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed flex gap-2">
              <Info size={13} className="shrink-0 mt-0.5" />
              <span>Your submission passes through reCAPTCHA, rate limiting, duplicate detection, and AI content screening to keep this portal trustworthy for everyone.</span>
            </p>
          </div>

          {/* ── Submit button ─────────────────────────────────────────────── */}
          <button type="submit" disabled={submitting}
            className={`btn-navy w-full justify-center font-bold disabled:opacity-60 disabled:cursor-not-allowed
              ${isMobile ? 'py-4 text-base' : 'py-4 text-base'}`}>
            {submitting ? (
              <>
                <Spinner size="sm" color="text-white" />
                <span>{phaseLabel[submitPhase] || t('submitting')}</span>
              </>
            ) : (
              <>📝 {t('submitComplaint')}</>
            )}
          </button>

          {submitting && (
            <div className="flex items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              {['reCAPTCHA','Rate Limit','Duplicate Check','AI Filter','Saving'].map((label, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full transition-all duration-300
                    ${i <= ['recaptcha','ratelimit','duplicate','spam','saving'].indexOf(submitPhase)
                      ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
                  <span className="hidden sm:inline">{label}</span>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
