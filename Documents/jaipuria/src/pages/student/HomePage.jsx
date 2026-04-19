// src/pages/student/HomePage.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../../context/LangContext'
import { useDevice } from '../../context/DeviceContext'
import { Logo, AnonymityBanner } from '../../components/ui'
import { getStats } from '../../utils/firestoreService'
import { CATEGORIES } from '../../data/constants'
import { ArrowRight, Shield, Lock, Users, MessageCircle,
         CheckCircle, TrendingUp, Zap, Star } from 'lucide-react'

const STEPS = [
  { icon: '📝', titleKey: 'step1', descKey: 'step1d', color: 'from-navy-600 to-brand-500' },
  { icon: '🎫', titleKey: 'step2', descKey: 'step2d', color: 'from-brand-500 to-teal-500' },
  { icon: '⚡', titleKey: 'step3', descKey: 'step3d', color: 'from-gold-500 to-orange-500' },
  { icon: '💬', titleKey: 'step4', descKey: 'step4d', color: 'from-purple-500 to-pink-500' },
]

const TRUST = [
  { icon: Lock,          keys: ['t1','t1d'], accent: 'text-brand-500'  },
  { icon: Shield,        keys: ['t2','t2d'], accent: 'text-emerald-500' },
  { icon: Zap,           keys: ['t3','t3d'], accent: 'text-gold-500'    },
  { icon: MessageCircle, keys: ['t4','t4d'], accent: 'text-purple-500'  },
]

export default function HomePage() {
  const { t } = useLang()
  const { isMobile, isDesktop } = useDevice()
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0 })
  const [loadingStats, setLoadingStats] = useState(true)

  useEffect(() => {
    getStats()
      .then(s => setStats(s))
      .catch(() => {})
      .finally(() => setLoadingStats(false))
  }, [])

  return (
    <div className="min-h-screen">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-navy-600 dark:bg-navy-950 text-white">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-hero-pattern opacity-100 pointer-events-none" />
        {/* Gradient overlays */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className={`section relative ${isMobile ? 'py-14' : 'py-24'}`}>
          <div className={`${isDesktop ? 'grid grid-cols-2 gap-12 items-center' : 'text-center'}`}>

            {/* Left / Main content */}
            <div className={isDesktop ? '' : 'max-w-2xl mx-auto'}>
              {/* Anonymity pill */}
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold
                              bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 mb-6
                              page-enter`}>
                🛡️ {t('anonymousBadge').replace('🔒 ','')}
              </div>

              <h1 className={`font-display font-extrabold leading-[1.1] mb-5 page-enter s1
                ${isMobile ? 'text-3xl' : 'text-5xl lg:text-6xl'}`}>
                {t('heroTitle').split('.').map((part, i) => (
                  <span key={i}>
                    {i === 0 && <span className="text-gold-400">{part}.</span>}
                    {i === 1 && <span className="text-white"> {part}.</span>}
                    {i === 2 && <span className="text-brand-300"> {part}.</span>}
                  </span>
                ))}
              </h1>

              <p className={`text-white/70 leading-relaxed mb-8 page-enter s2
                ${isMobile ? 'text-base' : 'text-lg'}`}>
                {t('heroSub')}
              </p>

              {/* CTAs */}
              <div className={`flex gap-3 mb-10 page-enter s3
                ${isMobile ? 'flex-col' : 'flex-row items-center'}`}>
                <Link to="/submit"
                  className={`btn-gold justify-center font-bold shadow-gold
                    ${isMobile ? 'py-4 text-base' : 'py-4 px-8 text-base'}`}>
                  📝 {t('submitBtn')} <ArrowRight size={18} />
                </Link>
                <Link to="/status"
                  className={`btn-outline justify-center
                    ${isMobile ? 'py-4 text-base' : 'py-4 px-8 text-base'}`}>
                  🔍 {t('checkBtn')}
                </Link>
              </div>

              {/* Live stats */}
              <div className={`grid grid-cols-3 gap-3 page-enter s4 ${isMobile ? '' : 'max-w-sm'}`}>
                {[
                  { label: 'Total', value: stats.total,    icon: '📊' },
                  { label: 'Resolved', value: stats.resolved, icon: '✅' },
                  { label: 'Pending',  value: stats.pending,  icon: '⏳' },
                ].map(s => (
                  <div key={s.label}
                    className="bg-white/10 backdrop-blur rounded-2xl p-3 text-center border border-white/10">
                    <div className="text-xl font-extrabold font-display">
                      {loadingStats ? '—' : s.value}
                    </div>
                    <div className="text-[10px] text-white/60 mt-0.5">{s.icon} {s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — desktop only: floating logo */}
            {isDesktop && (
              <div className="flex items-center justify-center page-enter s2">
                <div className="relative">
                  {/* Pulse rings */}
                  <div className="absolute inset-0 rounded-full bg-gold-400/20 animate-pulse-ring scale-110" />
                  <div className="absolute inset-0 rounded-full bg-gold-400/10 animate-pulse-ring scale-125" style={{ animationDelay: '0.5s' }} />
                  <div className="w-64 h-64 rounded-full bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center animate-float shadow-2xl">
                    <Logo size="2xl" showText={false} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Wave bottom */}
        <svg className="w-full -mb-1" viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path d="M0,60 C360,0 1080,60 1440,20 L1440,60 Z"
            className="fill-slate-50 dark:fill-[#060d1f]" />
        </svg>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section className={`section ${isMobile ? 'py-12' : 'py-20'}`}>
        <div className="text-center mb-10">
          <h2 className={`font-display font-bold text-navy-700 dark:text-white mb-2 ${isMobile ? 'text-2xl' : 'text-3xl'}`}>
            {t('howWorks')}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Simple. Safe. Anonymous.</p>
        </div>
        <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-4'}`}>
          {STEPS.map((s, i) => (
            <div key={i} className="card p-5 text-center hover:shadow-navy transition-all duration-300 hover:-translate-y-1 page-enter" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-2xl mx-auto mb-4 shadow-lg`}>
                {s.icon}
              </div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Step {i + 1}</div>
              <h3 className="font-bold text-slate-800 dark:text-white mb-1.5 text-sm">{t(s.titleKey)}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t(s.descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHY TRUST ────────────────────────────────────────────────────── */}
      <section className="bg-slate-100/70 dark:bg-slate-900/50 py-16">
        <div className="section">
          <div className="text-center mb-10">
            <h2 className={`font-display font-bold text-navy-700 dark:text-white mb-2 ${isMobile ? 'text-2xl' : 'text-3xl'}`}>
              {t('whyTrust')}
            </h2>
          </div>
          <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-4'}`}>
            {TRUST.map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="card p-5 flex flex-col items-center text-center gap-3 hover:shadow-md transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <Icon size={22} className={item.accent} />
                  </div>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-white">{t(item.keys[0])}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t(item.keys[1])}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES PREVIEW ───────────────────────────────────────────── */}
      <section className={`section ${isMobile ? 'py-12' : 'py-16'}`}>
        <div className="text-center mb-8">
          <h2 className={`font-display font-bold text-navy-700 dark:text-white mb-2 ${isMobile ? 'text-xl' : 'text-2xl'}`}>
            What Can You Report?
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Any concern — big or small</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {CATEGORIES.filter(c => c.id !== 'other').map((cat, i) => (
            <Link key={cat.id} to="/submit"
              className={`card p-4 flex items-center gap-3 hover:border-navy-300 dark:hover:border-navy-600
                         hover:shadow-md transition-all duration-200 group
                         ${cat.urgent ? 'border-l-4 border-l-red-400' : ''}`}>
              <span className="text-2xl group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-navy-600 dark:group-hover:text-white transition-colors leading-tight">
                {cat.en}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────────────── */}
      <section className={`section pb-16 ${isMobile ? '' : ''}`}>
        <div className="rounded-3xl bg-gradient-to-br from-navy-700 via-navy-600 to-brand-600 p-10 text-white text-center relative overflow-hidden shadow-navy">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="text-4xl mb-3 animate-float">🦁</div>
            <h2 className={`font-display font-extrabold mb-3 ${isMobile ? 'text-2xl' : 'text-3xl'}`}>
              Your voice matters here.
            </h2>
            <p className="text-white/70 mb-7 text-sm max-w-md mx-auto">
              Every complaint you submit — anonymously — helps make Jaipuria a better place for everyone.
            </p>
            <Link to="/submit"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-navy-800 bg-gold-400 hover:bg-gold-300 active:scale-95 transition-all shadow-gold">
              📝 {t('submitBtn')} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
