// src/components/shared/Navbar.jsx
import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLang } from '../../context/LangContext'
import { useTheme } from '../../context/ThemeContext'
import { useDevice } from '../../context/DeviceContext'
import { Logo } from '../ui'
import { Menu, X, Sun, Moon, Globe } from 'lucide-react'

export default function Navbar() {
  const { t, toggle: toggleLang } = useLang()
  const { dark, toggle: toggleTheme } = useTheme()
  const { isMobile } = useDevice()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  // Close menu on route change
  useEffect(() => { setOpen(false) }, [loc.pathname])

  const links = [
    { to: '/',           label: t('home')        },
    { to: '/submit',     label: t('submit')      },
    { to: '/status',     label: t('checkStatus') },
    { to: '/polls',      label: t('polls')       },
    { to: '/guidelines', label: t('guidelines')  },
  ]

  const isActive = (to) => to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(to)

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300
      ${scrolled
        ? 'bg-white/95 dark:bg-[#060d1f]/95 backdrop-blur shadow-glass border-b border-slate-200/80 dark:border-slate-800/80'
        : 'bg-white dark:bg-[#060d1f] border-b border-slate-200/60 dark:border-slate-800/60'}`}>

      <div className="section">
        <div className={`flex items-center gap-3 ${isMobile ? 'h-14' : 'h-16'}`}>

          {/* Logo */}
          <Link to="/" className="shrink-0 mr-2">
            <Logo size={isMobile ? 'sm' : 'md'} showText={true} />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1">
            {links.map(l => (
              <Link key={l.to} to={l.to}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150
                  ${isActive(l.to)
                    ? 'bg-navy-50 dark:bg-navy-900/30 text-navy-600 dark:text-navy-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-navy-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5 ml-auto">
            {/* Language toggle */}
            <button onClick={toggleLang}
              className="btn-ghost text-xs px-2.5 py-1.5 rounded-lg gap-1 font-semibold hidden sm:flex">
              <Globe size={13} />
              {t('lang')}
            </button>

            {/* Theme toggle */}
            <button onClick={toggleTheme}
              className="btn-ghost w-9 h-9 p-0 justify-center rounded-xl"
              aria-label="Toggle theme">
              {dark ? <Sun size={16} className="text-gold-500" /> : <Moon size={16} />}
            </button>

            {/* Admin link */}
            <Link to="/admin/login"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold
                         bg-navy-50 dark:bg-navy-900/30 text-navy-600 dark:text-navy-300
                         border border-navy-200 dark:border-navy-800
                         hover:bg-navy-100 dark:hover:bg-navy-900/50 transition-colors">
              🔐 {t('adminLogin')}
            </Link>

            {/* Mobile hamburger */}
            <button onClick={() => setOpen(o => !o)}
              className="md:hidden btn-ghost w-9 h-9 p-0 justify-center rounded-xl"
              aria-label="Menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#060d1f] px-4 py-3 space-y-1 animate-fade-in">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-colors
                ${isActive(l.to)
                  ? 'bg-navy-50 dark:bg-navy-900/30 text-navy-600 dark:text-navy-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {l.label}
            </Link>
          ))}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
            <button onClick={toggleLang} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <Globe size={14} /> {t('lang')}
            </button>
            <button onClick={toggleTheme} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {dark ? <Sun size={14} className="text-gold-500" /> : <Moon size={14} />}
              {dark ? t('lightMode') : t('darkMode')}
            </button>
          </div>
          <Link to="/admin/login"
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold
                       bg-navy-600 text-white hover:bg-navy-700 transition-colors mt-1">
            🔐 {t('adminLogin')}
          </Link>
        </div>
      )}
    </header>
  )
}
