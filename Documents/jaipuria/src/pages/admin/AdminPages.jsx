// src/pages/admin/AdminPages.jsx
// All admin pages in one file for cleaner imports

import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useNavigate, useParams, useSearchParams, useOutletContext } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { useDevice } from '../../context/DeviceContext'
import { SeverityBadge, StatusBadge, CategoryPill, EmptyState, SkeletonCard, Modal } from '../../components/ui'
import { CATEGORIES, SEVERITIES, STATUSES, ADMIN_USERS } from '../../data/constants'
import {
  getAllComplaints, updateComplaint, addReplyToComplaint,
  addAdminNoteToComplaint, getAuditLog, addAuditEntry
} from '../../utils/firestoreService'
import { format } from 'date-fns'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts'
import { ArrowLeft, Send, Search, Download, Filter,
         CheckSquare, StickyNote, UserCheck, ChevronRight,
         TrendingUp, Clock, ShieldCheck, ShieldOff, AlertOctagon } from 'lucide-react'
import toast from 'react-hot-toast'

const tsDate = ts => ts?.seconds ? new Date(ts.seconds * 1000) : new Date(ts || Date.now())

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
export function DashboardPage() {
  const { user } = useAuth()
  const { isMobile } = useDevice()
  const { complaints = [], stats = {} } = useOutletContext() || {}

  const recentComplaints = useMemo(() =>
    [...complaints].sort((a,b) => tsDate(b.createdAt) - tsDate(a.createdAt)).slice(0,6)
  , [complaints])

  const urgentPending = complaints.filter(c => c.severity === 'urgent' && c.status === 'pending')

  const byCategory = useMemo(() => {
    const m = {}
    complaints.forEach(c => { m[c.category] = (m[c.category]||0)+1 })
    return CATEGORIES.map(cat => ({ name: cat.en.split('/')[0].trim(), value: m[cat.id]||0, icon: cat.icon }))
      .filter(x => x.value > 0).sort((a,b) => b.value-a.value).slice(0,6)
  }, [complaints])

  const resRate = complaints.length ? Math.round((stats.resolved||0)/complaints.length*100) : 0

  const StatCard = ({ label, value, icon, colorClass, sub }) => (
    <div className="card p-4 flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 ${colorClass}`}>{icon}</div>
      <div>
        <p className="text-xl font-extrabold font-display text-slate-800 dark:text-white leading-none">{value ?? 0}</p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
        {sub && <p className="text-[10px] text-slate-400">{sub}</p>}
      </div>
    </div>
  )
  return (
    <div className={`p-4 md:p-6 space-y-5 max-w-6xl`}>
          {/* Greeting */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold font-display text-slate-800 dark:text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, 
            {user?.name?.split(' ')[0] || ''} {user?.avatar || ''}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{format(new Date(),'EEEE, dd MMMM yyyy')} · {user?.role}</p>
        </div>
        <Link to="/admin/complaints" className="btn-navy text-sm py-2 px-4">View All →</Link>
      </div>
      {/* Urgent alert */}
      {urgentPending.length > 0 && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 flex items-center gap-3">
          <AlertOctagon size={20} className="text-red-600 shrink-0"/>
          <div className="flex-1">
            <p className="font-bold text-red-700 dark:text-red-400 text-sm">⚠️ {urgentPending.length} urgent complaint{urgentPending.length>1?'s':''} need immediate attention!</p>
            <p className="text-xs text-red-500 mt-0.5">Codes: {urgentPending.map(c=>c.code).join(', ')}</p>
          </div>
          <Link to="/admin/complaints?severity=urgent" className="shrink-0 px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700">Review</Link>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total" value={stats.total} icon="📊" colorClass="bg-blue-50 dark:bg-blue-900/20"/>
        <StatCard label="Pending" value={stats.pending} icon="⏳" colorClass="bg-amber-50 dark:bg-amber-900/20" sub="Needs attention"/>
        <StatCard label="Resolved" value={stats.resolved} icon="✅" colorClass="bg-emerald-50 dark:bg-emerald-900/20" sub={`${resRate}% rate`}/>
        <StatCard label="Urgent" value={stats.urgent} icon="🔴" colorClass="bg-red-50 dark:bg-red-900/20" sub="High priority"/>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-white">Recent Complaints</h2>
            <Link to="/admin/complaints" className="text-xs text-navy-600 dark:text-gold-400 hover:underline">View all →</Link>
          </div>
          <div className="space-y-1.5">
            {recentComplaints.length === 0 && <p className="text-sm text-slate-400 py-4 text-center">No complaints yet.</p>}
            {recentComplaints.map(c => (
              <Link key={c.code} to={`/admin/complaints/${c.code}`}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <span className="text-xl w-8 text-center shrink-0">{CATEGORIES.find(x=>x.id===c.category)?.icon||'📋'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-navy-600 dark:text-gold-400">{c.code}</span>
                    {!c.viewed && <span className="badge-new text-[9px]">NEW</span>}
                    <SeverityBadge id={c.severity}/>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{c.description?.substring(0,65)}…</p>
                </div>
                <div className="shrink-0 text-right hidden sm:block">
                  <StatusBadge id={c.status}/>
                  <p className="text-[10px] text-slate-400 mt-1">{format(tsDate(c.createdAt),'dd MMM')}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card p-5">
          <h2 className="font-bold text-slate-800 dark:text-white mb-4">Top Categories</h2>
          {byCategory.length === 0 ? <p className="text-sm text-slate-400 text-center py-6">No data yet</p> : (
            <div className="space-y-3">
              {byCategory.map(cat => (
                <div key={cat.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">{cat.icon} {cat.name}</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{cat.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-navy-500 to-brand-500 transition-all duration-700"
                      style={{ width: `${(cat.value/(byCategory[0]?.value||1))*100}%` }}/>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="text-slate-400 flex gap-1"><TrendingUp size={12}/>Resolution Rate</span><span className="font-bold text-emerald-600">{resRate}%</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Unmoderated</span><span className={`font-bold ${stats.unmoderated>0?'text-amber-600':'text-slate-400'}`}>{stats.unmoderated||0}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Unread</span><span className={`font-bold ${stats.unread>0?'text-brand-600':'text-slate-400'}`}>{stats.unread||0}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── COMPLAINTS LIST ──────────────────────────────────────────────────────────
export function ComplaintsListPage() {
  const { complaints = [] } = useOutletContext() || {}
  const [search, setSearch] = useState('')
  const [catF, setCatF] = useState('')
  const [sevF, setSevF] = useState('')
  const [statF, setStatF] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [params] = useSearchParams()

  useEffect(() => { if (params.get('severity')) setSevF(params.get('severity')) }, [])

  const filtered = useMemo(() => [...complaints]
    .filter(c => (!catF || c.category===catF) && (!sevF || c.severity===sevF) && (!statF || c.status===statF))
    .filter(c => !search || [c.code,c.description,c.related||''].some(s => s.toLowerCase().includes(search.toLowerCase())))
    .sort((a,b) => tsDate(b.createdAt)-tsDate(a.createdAt))
  , [complaints, search, catF, sevF, statF])

  const toggleSel = code => setSelected(prev => { const n=new Set(prev); n.has(code)?n.delete(code):n.add(code); return n })
  const selectAll = () => setSelected(new Set(filtered.map(c=>c.code)))
  const clearSel  = () => setSelected(new Set())

  const exportCSV = () => {
    const rows = [['Code','Category','Severity','Status','Description','Related','Date'],
      ...filtered.map(c => [c.code,c.category,c.severity,c.status,`"${(c.description||'').replace(/"/g,'""')}"`,c.related||'',format(tsDate(c.createdAt),'dd/MM/yyyy')])]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}))
    a.download = `jaipuria-complaints-${Date.now()}.csv`
    a.click()
    toast.success('CSV exported!')
  }

  const bulkResolve = async () => {
    for (const id of [...selected]) {
      const c = complaints.find(x=>x.code===id)
      if (c) await updateComplaint(c.id, { status: 'resolved' }).catch(()=>{})
    }
    toast.success(`${selected.size} complaints marked resolved.`)
    clearSel()
  }

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold font-display text-slate-800 dark:text-white">Complaints</h1>
          <p className="text-xs text-slate-500">{filtered.length} of {complaints.length} shown</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {selected.size > 0 && <>
            <button onClick={bulkResolve} className="btn-ghost text-sm py-2 px-3 text-emerald-600 border border-emerald-200">✅ Resolve {selected.size}</button>
            <button onClick={clearSel} className="btn-ghost text-sm py-2 px-3">Clear</button>
          </>}
          <button onClick={exportCSV} className="btn-ghost text-sm py-2 px-3 border border-slate-200 dark:border-slate-700"><Download size={14}/> CSV</button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="input pl-9 text-sm"/>
          </div>
          <select value={catF} onChange={e=>setCatF(e.target.value)} className="input text-sm">
            <option value="">All Categories</option>
            {CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.icon} {c.en}</option>)}
          </select>
          <select value={sevF} onChange={e=>setSevF(e.target.value)} className="input text-sm">
            <option value="">All Severities</option>
            {SEVERITIES.map(s=><option key={s.id} value={s.id}>{s.emoji} {s.en}</option>)}
          </select>
          <select value={statF} onChange={e=>setStatF(e.target.value)} className="input text-sm">
            <option value="">All Statuses</option>
            {STATUSES.map(s=><option key={s.id} value={s.id}>{s.en}</option>)}
          </select>
        </div>
      </div>

      {filtered.length > 0 && (
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <button onClick={selectAll} className="hover:text-navy-600 flex items-center gap-1"><CheckSquare size={13}/> Select all</button>
          {selected.size > 0 && <span className="text-navy-600 font-semibold">{selected.size} selected</span>}
        </div>
      )}

      {filtered.length === 0
        ? <EmptyState icon="📭" title="No complaints found" subtitle="Try adjusting your filters"/>
        : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="w-10 px-3 py-3"><input type="checkbox" onChange={e=>e.target.checked?selectAll():clearSel()} checked={selected.size===filtered.length&&filtered.length>0} className="rounded"/></th>
                    {['Code','Category','Description','Severity','Status','Date'].map(h=>(
                      <th key={h} className="px-3 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map(c => (
                    <tr key={c.code}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors
                        ${!c.viewed?'bg-brand-50/30 dark:bg-brand-900/10':''}
                        ${c.severity==='urgent'&&c.status==='pending'?'border-l-2 border-l-red-500':''}`}>
                      <td className="px-3 py-3"><input type="checkbox" checked={selected.has(c.code)} onChange={()=>toggleSel(c.code)} className="rounded"/></td>
                      <td className="px-3 py-3">
                        <Link to={`/admin/complaints/${c.code}`} className="font-mono font-bold text-navy-600 dark:text-gold-400 hover:underline text-xs">{c.code}</Link>
                        {!c.viewed && <span className="ml-1 badge-new text-[9px]">NEW</span>}
                        {!c.moderated && <span className="ml-1 badge bg-amber-100 text-amber-700 text-[9px]">MOD</span>}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-600 dark:text-slate-400">
                        <span>{CATEGORIES.find(x=>x.id===c.category)?.icon} {CATEGORIES.find(x=>x.id===c.category)?.en}</span>
                      </td>
                      <td className="px-3 py-3 max-w-[200px]">
                        <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{c.description}</p>
                        {c.related && <p className="text-[10px] text-slate-400 mt-0.5">📍{c.related}</p>}
                      </td>
                      <td className="px-3 py-3"><SeverityBadge id={c.severity}/></td>
                      <td className="px-3 py-3"><StatusBadge id={c.status}/></td>
                      <td className="px-3 py-3 text-xs text-slate-400 whitespace-nowrap">{format(tsDate(c.createdAt),'dd MMM yy')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
    </div>
  )
}

// ─── COMPLAINT DETAIL ─────────────────────────────────────────────────────────
export function ComplaintDetailPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { complaints = [] } = useOutletContext() || {}
  const [note, setNote] = useState('')
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const chatEndRef = useRef()

  const complaint = complaints.find(c => c.code === code)

  useEffect(() => {
    if (complaint && !complaint.viewed) {
      updateComplaint(complaint.id, { viewed: true }).catch(()=>{})
      addAuditEntry(user?.id, `Opened complaint ${code}`).catch(()=>{})
    }
  }, [complaint?.id])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:'smooth' }) }, [complaint?.replies])

  if (!complaint) return (
    <div className="p-6">
      <button onClick={()=>navigate(-1)} className="btn-ghost mb-4 border border-slate-200 dark:border-slate-700"><ArrowLeft size={15}/> Back</button>
      <div className="card p-8 text-center text-slate-400">Complaint not found or still loading…</div>
    </div>
  )

  const cat = CATEGORIES.find(c=>c.id===complaint.category)
  const sev = SEVERITIES.find(s=>s.id===complaint.severity)
  const publicReplies = (complaint.replies||[]).filter(r=>r.from!=='system')

  const handleReply = async () => {
    if (!reply.trim()) return
    setSending(true)
    try {
      await addReplyToComplaint(complaint.id, { from:'admin', text:reply.trim(), adminId:user?.id, adminName:user?.name })
      await addAuditEntry(user?.id, `Replied to ${code}`)
      setReply('')
      toast.success('Reply sent!')
    } catch { toast.error('Failed to send.') }
    setSending(false)
  }

  const handleNote = async () => {
    if (!note.trim()) return
    const entry = `[${user?.name} · ${format(new Date(),'dd MMM, HH:mm')}] ${note.trim()}`
    try {
      await addAdminNoteToComplaint(complaint.id, entry)
      await addAuditEntry(user?.id, `Added note to ${code}`)
      setNote('')
      toast.success('Note saved!')
    } catch { toast.error('Failed to save.') }
  }

  const handleStatus = async (s) => {
    try {
      await updateComplaint(complaint.id, { status:s })
      await addAuditEntry(user?.id, `Changed status of ${code} to ${s}`)
      toast.success(`Status → ${s}`)
    } catch { toast.error('Failed to update.') }
  }

  const handleAssign = async (adminId) => {
    try {
      await updateComplaint(complaint.id, { assignedTo: adminId||null })
      await addAuditEntry(user?.id, `Assigned ${code} to ${adminId||'nobody'}`)
      toast.success(adminId ? 'Assigned!' : 'Assignment removed.')
    } catch { toast.error('Failed.') }
  }

  const handleApprove = async () => {
    try {
      await updateComplaint(complaint.id, { moderated:true })
      await addAuditEntry(user?.id, `Approved complaint ${code}`)
      toast.success('Complaint approved!')
    } catch { toast.error('Failed.') }
  }

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-5xl">
      <button onClick={()=>navigate('/admin/complaints')} className="btn-ghost text-sm py-2 px-3 border border-slate-200 dark:border-slate-700">
        <ArrowLeft size={14}/> Back
      </button>

      {/* Header */}
      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-mono text-xl font-extrabold text-navy-600 dark:text-gold-400">{complaint.code}</span>
              <SeverityBadge id={complaint.severity}/>
              <StatusBadge id={complaint.status}/>
              {!complaint.moderated && <span className="badge bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">Unmoderated</span>}
            </div>
            <p className="text-xs text-slate-400">Submitted {format(tsDate(complaint.createdAt),'dd MMMM yyyy, h:mm a')}</p>
          </div>
          <div className="flex gap-2">
            {!complaint.moderated && <button onClick={handleApprove} className="btn-navy text-sm py-2 px-3">✅ Approve</button>}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
            <p className="text-xs text-slate-400 mb-1">Category</p>
            <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">{cat?.icon} {cat?.en}</p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
            <p className="text-xs text-slate-400 mb-1">Related To</p>
            <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">{complaint.related||'—'}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Description */}
          <div className="card p-5">
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">📋 Complaint</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
            {complaint.fileUrls?.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-400 mb-2">Files:</p>
                <div className="flex flex-wrap gap-2">
                  {complaint.fileUrls.map((url,i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-brand-600 hover:underline bg-brand-50 dark:bg-brand-900/20 px-2 py-1 rounded-lg">
                      📎 {complaint.fileNames?.[i] || `File ${i+1}`}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="card p-5">
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-4">💬 Anonymous Chat</h3>
            <div className="space-y-3 max-h-72 overflow-y-auto mb-4 pr-1">
              {publicReplies.length === 0 && <p className="text-xs text-center text-slate-400 py-6">No messages yet.</p>}
              {publicReplies.map((msg,i) => (
                <div key={i} className={`flex ${msg.from==='admin'?'justify-end':'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm
                    ${msg.from==='admin'?'bg-navy-600 text-white rounded-br-sm':'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-bl-sm'}`}>
                    <p className={`text-[10px] font-bold mb-1 ${msg.from==='admin'?'text-navy-200':'text-slate-400'}`}>
                      {msg.from==='admin'?`🏫 ${msg.adminName||user?.name}`:'👤 Student (Anonymous)'}
                    </p>
                    <p>{msg.text}</p>
                    <p className={`text-[10px] mt-1.5 ${msg.from==='admin'?'text-navy-300':'text-slate-400'}`}>
                      {format(tsDate(msg.ts),'dd MMM, h:mm a')}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef}/>
            </div>
            <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <input value={reply} onChange={e=>setReply(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&handleReply()}
                placeholder="Reply anonymously to student…" className="input flex-1 text-sm"/>
              <button onClick={handleReply} disabled={sending||!reply.trim()} className="btn-navy px-4 py-2.5 disabled:opacity-50">
                {sending?<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>:<Send size={15}/>}
              </button>
            </div>
          </div>

          {/* Internal Notes */}
          <div className="card p-5">
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
              <StickyNote size={14}/> Internal Notes <span className="text-xs font-normal text-slate-400">(not shown to student)</span>
            </h3>
            {(complaint.adminNotes||[]).map((n,i) => (
              <div key={i} className="text-xs text-slate-600 dark:text-slate-400 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2 mb-2">{n}</div>
            ))}
            <div className="flex gap-2 mt-2">
              <input value={note} onChange={e=>setNote(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&handleNote()}
                placeholder="Add internal note…" className="input flex-1 text-sm"/>
              <button onClick={handleNote} disabled={!note.trim()} className="btn-ghost text-sm px-4 border border-slate-200 dark:border-slate-700 disabled:opacity-50">Add</button>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Status */}
          <div className="card p-4">
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">Update Status</h3>
            <div className="space-y-1.5">
              {STATUSES.map(s => (
                <button key={s.id} onClick={()=>handleStatus(s.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                    ${complaint.status===s.id?'text-white shadow-sm':'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                  style={complaint.status===s.id?{background:s.color}:{}}>
                  {s.en} {complaint.status===s.id&&<ChevronRight size={14}/>}
                </button>
              ))}
            </div>
          </div>

          {/* Assign */}
          <div className="card p-4">
            <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5"><UserCheck size={14}/> Assign To</h3>
            <div className="space-y-1.5">
              {ADMIN_USERS.map(a => (
                <button key={a.id} onClick={()=>handleAssign(a.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all
                    ${complaint.assignedTo===a.id?'bg-navy-50 dark:bg-navy-900/30 border border-navy-200 dark:border-navy-700 text-navy-700 dark:text-navy-300':'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
                  <span>{a.avatar}</span>
                  <div className="text-left flex-1">
                    <p className="font-medium text-xs">{a.name}</p>
                    <p className="text-[10px] text-slate-400">{a.role}</p>
                  </div>
                  {complaint.assignedTo===a.id&&<span className="text-emerald-500 text-xs">✓</span>}
                </button>
              ))}
              {complaint.assignedTo&&<button onClick={()=>handleAssign(null)} className="w-full text-xs text-slate-400 hover:text-red-500 py-1">Remove</button>}
            </div>
          </div>

          {/* Severity info */}
          <div className="card p-4 text-center" style={{background:sev?.bg}}>
            <p className="text-3xl mb-1">{sev?.emoji}</p>
            <p className="font-bold text-sm" style={{color:sev?.color}}>{sev?.en}</p>
            {complaint.severity==='urgent'&&<p className="text-xs mt-1 font-medium" style={{color:sev?.color}}>Act immediately!</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
import { subDays, startOfDay } from 'date-fns'
const CHART_COLORS = ['#0f2d6b','#1563ea','#f5a623','#ef4444','#8b5cf6','#14b8a6','#f97316','#84cc16']

export function AnalyticsPage() {
  const { complaints = [] } = useOutletContext() || {}

  const byCategory = useMemo(() => {
    const m={}; complaints.forEach(c=>{m[c.category]=(m[c.category]||0)+1})
    return CATEGORIES.map(cat=>({name:cat.en.split('/')[0].trim(),value:m[cat.id]||0})).filter(x=>x.value>0)
  },[complaints])

  const bySeverity = useMemo(() => {
    const m={}; complaints.forEach(c=>{m[c.severity]=(m[c.severity]||0)+1})
    return SEVERITIES.map(s=>({name:s.en,value:m[s.id]||0,color:s.color}))
  },[complaints])

  const trend = useMemo(() => Array.from({length:14},(_,i)=>{
    const d = startOfDay(subDays(new Date(),13-i))
    return { day:format(d,'dd MMM'), count:complaints.filter(c=>startOfDay(tsDate(c.createdAt)).getTime()===d.getTime()).length }
  }),[complaints])

  const resRate = complaints.length?Math.round((complaints.filter(c=>c.status==='resolved'||c.status==='closed').length/complaints.length)*100):0

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-6xl">
      <h1 className="text-xl font-extrabold font-display text-slate-800 dark:text-white">Analytics</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[{l:'Total',v:complaints.length,i:'📊'},{l:'Resolution Rate',v:`${resRate}%`,i:'✅'},{l:'Avg/Week',v:Math.round(complaints.length/4),i:'📅'},{l:'Top Issue',v:byCategory[0]?.name||'—',i:byCategory[0]?CATEGORIES.find(c=>c.en.startsWith(byCategory[0]?.name))?.icon||'📋':'📋'}].map(k=>(
          <div key={k.l} className="card p-4 text-center">
            <div className="text-2xl font-extrabold font-display mb-0.5">{k.i} {k.v}</div>
            <p className="text-xs text-slate-500">{k.l}</p>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="font-bold text-sm mb-4 text-slate-700 dark:text-slate-300">By Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byCategory} margin={{left:-20}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0"/>
              <XAxis dataKey="name" tick={{fontSize:10}}/>
              <YAxis tick={{fontSize:10}} allowDecimals={false}/>
              <Tooltip contentStyle={{fontSize:12,borderRadius:8,border:'none'}}/>
              <Bar dataKey="value" name="Complaints" radius={[6,6,0,0]}>
                {byCategory.map((_,i)=><Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-5">
          <h3 className="font-bold text-sm mb-4 text-slate-700 dark:text-slate-300">By Severity</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="60%" height={160}>
              <PieChart>
                <Pie data={bySeverity} cx="50%" cy="50%" innerRadius={35} outerRadius={65} paddingAngle={3} dataKey="value">
                  {bySeverity.map((s,i)=><Cell key={i} fill={s.color}/>)}
                </Pie>
                <Tooltip contentStyle={{fontSize:12,borderRadius:8}}/>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {bySeverity.map(s=>(
                <div key={s.name} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{background:s.color}}/>
                  <span className="text-slate-600 dark:text-slate-400">{s.name}</span>
                  <span className="font-bold text-slate-800 dark:text-white ml-1">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-bold text-sm mb-4 text-slate-700 dark:text-slate-300">14-Day Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trend} margin={{left:-20}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0"/>
              <XAxis dataKey="day" tick={{fontSize:10}}/>
              <YAxis tick={{fontSize:10}} allowDecimals={false}/>
              <Tooltip contentStyle={{fontSize:12,borderRadius:8,border:'none'}}/>
              <Line type="monotone" dataKey="count" name="Complaints" stroke="#0f2d6b" strokeWidth={2.5} dot={{fill:'#0f2d6b',r:4}} activeDot={{r:6}}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

// ─── MODERATION ───────────────────────────────────────────────────────────────
export function ModerationPage() {
  const { user } = useAuth()
  const { complaints = [] } = useOutletContext() || {}
  const queue = complaints.filter(c=>!c.moderated&&!c.hidden)

  const approve = async (c) => {
    try { await updateComplaint(c.id,{moderated:true}); await addAuditEntry(user?.id,`Approved ${c.code}`); toast.success('Approved!') }
    catch { toast.error('Failed.') }
  }
  const markSpam = async (c) => {
    try { await updateComplaint(c.id,{moderated:true,hidden:true,status:'closed'}); await addAuditEntry(user?.id,`Marked ${c.code} as spam`); toast.success('Marked as spam.') }
    catch { toast.error('Failed.') }
  }

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-4xl">
      <div>
        <h1 className="text-xl font-extrabold font-display text-slate-800 dark:text-white">Moderation Queue</h1>
        <p className="text-sm text-slate-500">{queue.length} complaint{queue.length!==1?'s':''} awaiting review</p>
      </div>
      <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-400">
        All new complaints appear here first. Approve valid ones or mark spam to filter abuse.
      </div>
      {queue.length===0
        ? <EmptyState icon="✅" title="Queue is clear!" subtitle="All complaints have been moderated."/>
        : <div className="space-y-4">
          {queue.map(c => {
            const cat=CATEGORIES.find(x=>x.id===c.category)
            return (
              <div key={c.code} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-navy-600 dark:text-gold-400 text-sm">{c.code}</span>
                    <SeverityBadge id={c.severity}/>
                    <span className="badge bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">{cat?.icon} {cat?.en}</span>
                  </div>
                  <p className="text-xs text-slate-400">{format(tsDate(c.createdAt),'dd MMM yyyy, h:mm a')}</p>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-4 mb-3 leading-relaxed">{c.description}</p>
                {c.related&&<p className="text-xs text-slate-400 mb-3">📍 {c.related}</p>}
                <div className="flex gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex-wrap">
                  <button onClick={()=>approve(c)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-sm font-semibold border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors active:scale-95">
                    <ShieldCheck size={14}/> Approve
                  </button>
                  <button onClick={()=>markSpam(c)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-semibold border border-red-200 dark:border-red-800 hover:bg-red-100 transition-colors active:scale-95">
                    <ShieldOff size={14}/> Spam
                  </button>
                  <Link to={`/admin/complaints/${c.code}`} className="flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 transition-colors">
                    View Full →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>}
    </div>
  )
}

// ─── USERS ────────────────────────────────────────────────────────────────────
export function UsersPage() {
  const { user } = useAuth()
  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl">
      <h1 className="text-xl font-extrabold font-display text-slate-800 dark:text-white">User Management</h1>
      {user?.id!=='principal'&&user?.id!=='it_admin'&&(
        <div className="card p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-700 dark:text-amber-400">
          ⚠️ Only the Principal and IT Admin can manage users.
        </div>
      )}
      <div className="space-y-3">
        {ADMIN_USERS.map(u=>(
          <div key={u.id} className="card p-4 flex items-center gap-4">
            <span className="text-3xl">{u.avatar}</span>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-slate-800 dark:text-white text-sm">{u.name}</p>
                {(u.id==='principal'||u.id==='it_admin')&&<span className="badge bg-navy-100 dark:bg-navy-900/30 text-navy-600 dark:text-navy-400 text-[10px]">Full Access</span>}
                {u.id===user?.id&&<span className="badge bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px]">You</span>}
              </div>
              <p className="text-xs text-slate-500">{u.role} · {u.email}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="card p-5 bg-slate-50 dark:bg-slate-900">
        <h3 className="font-bold text-sm mb-3 text-slate-700 dark:text-slate-300">Login Credentials</h3>
        <div className="space-y-2 text-xs text-slate-500 font-mono">
          {ADMIN_USERS.map(u=><div key={u.id} className="flex gap-4"><span className="w-28 truncate">{u.email.split('@')[0]}</span><span>pw: <strong className="text-slate-700 dark:text-slate-300">{u.password}</strong></span></div>)}
        </div>
      </div>
    </div>
  )
}

// ─── AUDIT LOG ────────────────────────────────────────────────────────────────
export function AuditLogPage() {
  const [log, setLog] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAuditLog(100).then(data=>{setLog(data);setLoading(false)}).catch(()=>setLoading(false))
  },[])

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-4xl">
      <h1 className="text-xl font-extrabold font-display text-slate-800 dark:text-white">Audit Log</h1>
      <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-400">
        All admin actions are permanently recorded here for accountability. This log cannot be deleted.
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <tr>{['Admin','Action','Time'].map(h=><th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading&&[1,2,3].map(i=><tr key={i}><td colSpan={3} className="px-4 py-3"><div className="skeleton h-4 w-full"/></td></tr>)}
            {!loading&&log.map(entry=>{
              const a=ADMIN_USERS.find(u=>u.id===entry.adminId)
              return (
                <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="text-lg">{a?.avatar||'👤'}</span><div><p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{a?.name||entry.adminId}</p><p className="text-[10px] text-slate-400">{a?.role}</p></div></div></td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 max-w-xs">{entry.action}</td>
                  <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{entry.ts?.seconds?format(new Date(entry.ts.seconds*1000),'dd MMM yy, h:mm a'):'—'}</td>
                </tr>
              )
            })}
            {!loading&&log.length===0&&<tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-slate-400">No audit entries yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}