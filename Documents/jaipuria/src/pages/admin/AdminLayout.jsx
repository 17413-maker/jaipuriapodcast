// src/pages/admin/AdminLayout.jsx
import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDevice } from '../../context/DeviceContext'
import { useLang } from '../../context/LangContext'
import { useTheme } from '../../context/ThemeContext'
import { Logo } from '../../components/ui'
import {
  LayoutDashboard, MessageSquare, BarChart2, Shield,
  Users, ClipboardList, LogOut, Menu, X, Sun, Moon, Bell
} from 'lucide-react'
import { subscribeToComplaints } from '../../utils/firestoreService'
import toast from 'react-hot-toast'

const NAV = [
  { to: '/admin/dashboard',  label: 'Dashboard',   icon: LayoutDashboard, badge: null },
  { to: '/admin/complaints', label: 'Complaints',   icon: MessageSquare,   badge: 'unread' },
  { to: '/admin/analytics',  label: 'Analytics',    icon: BarChart2,       badge: null },
  { to: '/admin/moderation', label: 'Moderation',   icon: Shield,          badge: 'unmoderated' },
  { to: '/admin/users',      label: 'Users',        icon: Users,           badge: null },
  { to: '/admin/audit',      label: 'Audit Log',    icon: ClipboardList,   badge: null },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const { isMobile, isTablet } = useDevice()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [complaints, setComplaints] = useState([])
  const [prevUrgent, setPrevUrgent] = useState(0)

  const isCompact = isMobile || isTablet

  // Real-time complaints subscription
  useEffect(() => {
    const unsub = subscribeToComplaints(data => {
      // Alert on new urgent complaints
      const urgentPending = data.filter(c => c.severity === 'urgent' && c.status === 'pending' && !c.viewed)
      if (urgentPending.length > prevUrgent && prevUrgent >= 0) {
        urgentPending.slice(prevUrgent).forEach(() => {
          toast.error('🚨 New URGENT complaint received!', { duration: 8000 })
        })
      }
      setPrevUrgent(urgentPending.length)
      setComplaints(data)
    })
    return unsub
  }, [])

  const stats = {
    unread:      complaints.filter(c => !c.viewed).length,
    unmoderated: complaints.filter(c => !c.moderated && !c.hidden).length,
    urgent:      complaints.filter(c => c.severity === 'urgent' && c.status === 'pending').length,
  }

  const handleLogout = async () => { await logout(); navigate('/admin/login') }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-navy-950 dark:bg-[#030810]">
      {/* Logo area */}
      <div className="p-5 border-b border-slate-800">
        <Link to="/admin/dashboard" onClick={() => setSidebarOpen(false)}>
          <Logo size="sm" />
        </Link>
      </div>

      {/* User card */}
      <div className="mx-3 mt-3 p-3 rounded-xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{user?.avatar}</span>
          <div className="min-w-0">
            <p className="font-bold text-sm text-white truncate leading-tight">{user?.name}</p>
            <p className="text-[10px] text-gold-400 truncate">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(item => {
          const Icon = item.icon
          const badgeCount = item.badge ? stats[item.badge] : 0
          return (
            <NavLink key={item.to} to={item.to} onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                ${isActive
                  ? 'bg-gold-500 text-navy-900 shadow-gold font-bold'
                  : 'text-slate-400 hover:bg-white/10 hover:text-white'}`}>
              <Icon size={17} />
              <span className="flex-1">{item.label}</span>
              {badgeCount > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                  {badgeCount > 9 ? '9+' : badgeCount}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-slate-800 space-y-1">
        <Link to="/" target="_blank"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors">
          🌐 Student Portal
        </Link>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors">
          <LogOut size={15}/> Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#060d1f]">
      {/* Desktop sidebar */}
      {!isCompact && (
        <aside className="w-60 shrink-0 flex flex-col border-r border-slate-800">
          <SidebarContent />
        </aside>
      )}

      {/* Mobile sidebar overlay */}
      {isCompact && sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 flex flex-col shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 h-14 flex items-center gap-3 shrink-0">
          {isCompact && (
            <button onClick={() => setSidebarOpen(o => !o)}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <Menu size={20}/>
            </button>
          )}
          <div className="flex-1" />

          {/* Urgent alert */}
          {stats.urgent > 0 && (
            <Link to="/admin/complaints?severity=urgent"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 animate-pulse">
              🚨 {stats.urgent} Urgent
            </Link>
          )}

          <button onClick={toggle}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {dark ? <Sun size={16} className="text-gold-500"/> : <Moon size={16}/>}
          </button>

          {!isCompact && (
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {user?.avatar} {user?.name}
            </span>
          )}
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet context={{ complaints, stats }} />
        </main>
      </div>
    </div>
  )
}
