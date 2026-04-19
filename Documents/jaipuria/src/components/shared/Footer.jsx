// src/components/shared/Footer.jsx
import { Link } from 'react-router-dom'
import { useLang } from '../../context/LangContext'
import { Logo } from '../ui'
import { SCHOOL } from '../../data/constants'
import { Heart, Shield, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  const { t, lang } = useLang()
  return (
    <footer className="mt-auto bg-navy-950 dark:bg-[#030810] text-white">
      <div className="section py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Logo size="md" className="mb-4" />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs mb-4">
              A safe, anonymous platform for students to raise concerns and drive positive change in their school.
            </p>
            <div className="anon-banner text-xs w-fit">
              🛡️ {t('anonymousBadge')}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold text-sm text-white mb-3 uppercase tracking-wide">Quick Links</h4>
            <div className="space-y-2">
              {[
                ['/submit',      t('submit')],
                ['/status',      t('checkStatus')],
                ['/polls',       t('polls')],
                ['/guidelines',  t('guidelines')],
                ['/admin/login', t('adminLogin')],
              ].map(([to, label]) => (
                <Link key={to} to={to}
                  className="block text-sm text-slate-400 hover:text-gold-400 transition-colors">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-sm text-white mb-3 uppercase tracking-wide">Contact</h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="shrink-0 mt-0.5 text-gold-500" />
                <span>{SCHOOL.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="shrink-0 text-gold-500" />
                <span>{SCHOOL.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="shrink-0 text-gold-500" />
                <span>{SCHOOL.phone}</span>
              </div>
            </div>
            {/* Emergency */}
            <div className="mt-4 p-3 rounded-xl bg-red-900/30 border border-red-800/50">
              <p className="text-xs font-bold text-red-400 mb-1.5">🚨 Emergency</p>
              <div className="text-xs text-red-300 space-y-0.5">
                <div>Police: <strong>100</strong></div>
                <div>Childline: <strong>1098</strong></div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {lang === 'hi' ? SCHOOL.nameHi : SCHOOL.name} · {SCHOOL.fullName}
          </p>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Shield size={11} className="text-emerald-500" />
            <span>Zero identity stored · Powered by Firebase</span>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            Built with <Heart size={10} className="text-red-400 fill-red-400" /> for students
          </p>
        </div>
      </div>
    </footer>
  )
}
