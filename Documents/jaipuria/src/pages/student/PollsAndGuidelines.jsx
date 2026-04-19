// src/pages/student/PollsPage.jsx
import { useState, useEffect } from 'react'
import { useLang } from '../../context/LangContext'
import { useDevice } from '../../context/DeviceContext'
import { AnonymityBanner } from '../../components/ui'
import { POLLS } from '../../data/constants'
import { getPollData, submitPollVote } from '../../utils/firestoreService'
import toast from 'react-hot-toast'

function PollCard({ poll, onVote }) {
  const { t, lang } = useLang()
  const [data, setData] = useState({})
  const [myVote, setMyVote] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jp_votes') || '{}')[poll.id] } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPollData(poll.id).then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [poll.id])

  const handleVote = async (value) => {
    if (myVote !== null) return
    try {
      await submitPollVote(poll.id, value)
      const votes = JSON.parse(localStorage.getItem('jp_votes') || '{}')
      votes[poll.id] = value
      localStorage.setItem('jp_votes', JSON.stringify(votes))
      setMyVote(value)
      setData(prev => ({ ...prev, [String(value)]: (prev[String(value)] || 0) + 1 }))
      toast.success(t('voted'))
    } catch { toast.error('Failed to record vote.') }
  }

  const question = lang === 'hi' ? poll.hi : poll.en
  const emojis = ['😞','😕','😐','😊','😄']

  if (poll.type === 'yesno') {
    const yes = data?.yes || 0
    const no  = data?.no  || 0
    const total = yes + no
    const yesPct = total ? Math.round((yes/total)*100) : 0
    const noPct  = total ? Math.round((no/total)*100)  : 0

    return (
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 dark:text-white mb-4 text-sm leading-relaxed">{question}</h3>
        {myVote !== null ? (
          <div className="space-y-2.5">
            {[['yes', t('yes'), yesPct, '#16a34a'], ['no', t('no'), noPct, '#dc2626']].map(([k, label, pct, color]) => (
              <div key={k}>
                <div className="flex justify-between text-xs mb-1">
                  <span className={`font-semibold flex items-center gap-1 ${String(myVote) === k ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>
                    {String(myVote) === k && '✓'} {label}
                  </span>
                  <span className="text-slate-500">{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            ))}
            <p className="text-xs text-slate-400 text-right">{total} {t('totalVotes')}</p>
          </div>
        ) : (
          <div className="flex gap-3">
            <button onClick={() => handleVote('yes')} className="flex-1 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-bold text-sm border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors active:scale-95">
              {t('yes')}
            </button>
            <button onClick={() => handleVote('no')} className="flex-1 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold text-sm border border-red-200 dark:border-red-800 hover:bg-red-100 transition-colors active:scale-95">
              {t('no')}
            </button>
          </div>
        )}
      </div>
    )
  }

  // Rating
  const totalVotes = [1,2,3,4,5].reduce((s,r) => s + (data?.[r] || 0), 0)
  const avg = totalVotes ? ([1,2,3,4,5].reduce((s,r) => s + r*(data?.[r]||0), 0) / totalVotes).toFixed(1) : null

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-800 dark:text-white mb-4 text-sm leading-relaxed">{question}</h3>
      {myVote !== null ? (
        <div>
          <div className="flex justify-between text-xs mb-3">
            <span className="text-slate-500">{totalVotes} {t('totalVotes')}</span>
            {avg && <span className="font-bold text-navy-600 dark:text-gold-400">⭐ {avg} {t('avgRating')}</span>}
          </div>
          <div className="space-y-1.5">
            {[1,2,3,4,5].map(r => {
              const count = data?.[r] || 0
              const pct = totalVotes ? Math.round((count/totalVotes)*100) : 0
              return (
                <div key={r} className="flex items-center gap-2">
                  <span className="text-lg w-7">{emojis[r-1]}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-navy-500 transition-all duration-700" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-slate-400 w-8 text-right">{pct}%</span>
                  {Number(myVote) === r && <span className="text-emerald-500 text-xs">✓</span>}
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="flex gap-2 justify-between">
          {[1,2,3,4,5].map(r => (
            <button key={r} onClick={() => handleVote(r)}
              className="flex flex-col items-center gap-1.5 flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-navy-400 hover:bg-navy-50 dark:hover:bg-navy-900/20 transition-all active:scale-90">
              <span className="text-2xl">{emojis[r-1]}</span>
              <span className="text-xs font-bold text-slate-500">{r}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function PollsPage() {
  const { t } = useLang()
  const { isMobile } = useDevice()

  return (
    <div className={`${isMobile ? 'px-4 py-6' : 'section-sm py-10'}`}>
      <div className="mb-5 page-enter"><AnonymityBanner t={t} /></div>
      <div className="mb-8 page-enter s1">
        <h1 className="text-2xl font-extrabold font-display text-navy-700 dark:text-white mb-1">{t('pollsTitle')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{t('pollsSub')}</p>
      </div>
      <div className="space-y-4 page-enter s2">
        {POLLS.map(p => <PollCard key={p.id} poll={p} />)}
      </div>
    </div>
  )
}

// ─── GUIDELINES PAGE ──────────────────────────────────────────────────────────
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, AlertTriangle, Phone, BookOpen } from 'lucide-react'

const DOS   = ['Be specific — describe what happened, when, where, and who was involved.','Report as soon as possible after the incident.','Use respectful and clear language.','Mention any evidence or witnesses if it is safe to do so.','Check back using your code for updates.','Report genuine concerns — your voice creates real change.']
const DONTS = ['Do not submit false or exaggerated complaints.','Do not include your own or others\' personal details unnecessarily.','Do not use abusive, threatening, or offensive language.','Do not submit the same complaint multiple times.','Do not misuse the system for personal revenge.','Do not share your tracking code publicly.']

export function GuidelinesPage() {
  const { t } = useLang()
  const { isMobile } = useDevice()

  return (
    <div className={`${isMobile ? 'px-4 py-6' : 'section-md py-10'} space-y-5`}>
      <div className="page-enter">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-navy-100 dark:bg-navy-900/30 flex items-center justify-center">
            <BookOpen size={20} className="text-navy-600 dark:text-navy-400" />
          </div>
          <h1 className="text-2xl font-extrabold font-display text-navy-700 dark:text-white">{t('guidelinesTitle')}</h1>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Please read before submitting a complaint.</p>
      </div>

      {/* Anonymity */}
      <div className="card p-6 border-l-4 border-emerald-500 page-enter s1">
        <h2 className="font-bold text-slate-800 dark:text-white mb-3 flex items-center gap-2">🛡️ How Anonymity Works</h2>
        <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
          <p>We collect <strong className="text-slate-800 dark:text-white">absolutely zero</strong> identifying information:</p>
          <ul className="space-y-1 ml-2">
            {['Your name or roll number','Your email or phone number','Your IP address','Your device information or browser fingerprint','Any data that could identify you'].map(item => (
              <li key={item} className="flex items-center gap-2"><XCircle size={13} className="text-red-500 shrink-0"/>{item}</li>
            ))}
          </ul>
          <p className="mt-2">Your only identifier is the <strong className="text-slate-800 dark:text-white">random code</strong> you receive — which only you know.</p>
        </div>
      </div>

      {/* Dos and Don'ts */}
      <div className="grid sm:grid-cols-2 gap-4 page-enter s2">
        <div className="card p-5 border-t-4 border-emerald-500">
          <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><CheckCircle size={16} className="text-emerald-600"/> {t('doTitle')}</h3>
          <ul className="space-y-2.5">
            {DOS.map(d => <li key={d} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400"><CheckCircle size={12} className="text-emerald-500 shrink-0 mt-0.5"/>{d}</li>)}
          </ul>
        </div>
        <div className="card p-5 border-t-4 border-red-500">
          <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><XCircle size={16} className="text-red-500"/> {t('dontTitle')}</h3>
          <ul className="space-y-2.5">
            {DONTS.map(d => <li key={d} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400"><XCircle size={12} className="text-red-500 shrink-0 mt-0.5"/>{d}</li>)}
          </ul>
        </div>
      </div>

      {/* Warning */}
      <div className="card p-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 page-enter s3">
        <h3 className="font-bold text-sm text-amber-800 dark:text-amber-400 mb-2 flex items-center gap-2"><AlertTriangle size={15}/> Warning About False Complaints</h3>
        <p className="text-sm text-amber-700 dark:text-amber-500 leading-relaxed">False complaints waste resources and can harm innocent staff and students. While the system is anonymous, our AI and admin team review all submissions. Disciplinary action may be taken if false complaints are traced through investigation — regardless of anonymity.</p>
      </div>

      {/* Emergency */}
      <div className="card p-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 page-enter s4">
        <h3 className="font-bold text-sm text-red-700 dark:text-red-400 mb-3 flex items-center gap-2"><Phone size={15}/> Emergency Contacts</h3>
        <p className="text-sm text-red-600 dark:text-red-500 mb-3">If someone is in immediate danger — do not wait. Call:</p>
        <div className="grid grid-cols-3 gap-2">
          {[['Police','100','bg-red-100 text-red-700'],['Childline','1098','bg-orange-100 text-orange-700'],['School','+91-522-400-0000','bg-blue-100 text-blue-700']].map(([label,num,cls]) => (
            <div key={label} className={`rounded-xl p-3 text-center ${cls} dark:bg-opacity-20`}>
              <p className="font-bold text-lg">{num}</p>
              <p className="text-xs font-semibold">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 page-enter s5">
        <Link to="/submit" className="btn-navy flex-1 justify-center">📝 Submit a Complaint</Link>
        <Link to="/status" className="btn-ghost flex-1 justify-center border border-slate-200 dark:border-slate-700">🔍 Check Status</Link>
      </div>
    </div>
  )
}
