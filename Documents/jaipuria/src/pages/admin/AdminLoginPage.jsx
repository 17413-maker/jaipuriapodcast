// src/pages/admin/AdminLoginPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { useDevice } from '../../context/DeviceContext'
import { Logo, Spinner } from '../../components/ui'
import { Eye, EyeOff, AlertCircle, Shield } from 'lucide-react'
import { ADMIN_USERS } from '../../data/constants'
import toast from 'react-hot-toast'

export default function AdminLoginPage() {
  const { t } = useLang()
  const { login } = useAuth()
  const { isMobile } = useDevice()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email.trim().toLowerCase(), form.password)
      toast.success('Welcome back!')
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.message || t('loginErr'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-hero-pattern opacity-50 pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" showText={false} />
          </div>
          <h1 className="text-2xl font-extrabold font-display text-white">{t('adminTitle')}</h1>
          <p className="text-sm text-slate-400 mt-1">Jaipuria Podcast — Staff Portal</p>
        </div>

        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">{t('email')}</label>
              <input type="email" autoComplete="email"
                value={form.email} onChange={e => { setForm(f => ({...f, email: e.target.value})); setError('') }}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent text-sm transition-all"
                placeholder="you@jaipuria.edu.in" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">{t('password')}</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} autoComplete="current-password"
                  value={form.password} onChange={e => { setForm(f => ({...f, password: e.target.value})); setError('') }}
                  className="w-full px-4 py-3 pr-10 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent text-sm transition-all"
                  placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-400 bg-red-900/20 border border-red-800 rounded-xl px-3 py-2.5">
                <AlertCircle size={14}/> {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-navy-900 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 active:scale-[0.98] transition-all shadow-gold">
              {loading ? <><Spinner size="sm" color="text-navy-900"/>{t('signingIn')}</> : <>🔐 {t('signIn')}</>}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-5 pt-4 border-t border-slate-800">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Demo Accounts</p>
            <div className="space-y-2">
              {ADMIN_USERS.map(u => (
                <button key={u.id} type="button"
                  onClick={() => setForm({ email: u.email, password: u.password })}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors text-left border border-slate-700 hover:border-slate-600">
                  <span className="text-xl">{u.avatar}</span>
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{u.name}</p>
                    <p className="text-[10px] text-slate-500">{u.role}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-5 text-xs text-slate-500">
          <Shield size={11} className="text-emerald-500"/>
          All admin actions are logged for accountability
        </div>
      </div>
    </div>
  )
}
