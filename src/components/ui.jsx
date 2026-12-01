import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, Info, MessageCircle, X, AlertTriangle } from 'lucide-react'

/* ---------- Toasts ---------- */
const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)

const TOAST_STYLES = {
  success: { icon: CheckCircle2, ring: 'border-emerald-200', iconCls: 'text-emerald-600 bg-emerald-50' },
  whatsapp: { icon: MessageCircle, ring: 'border-emerald-200', iconCls: 'text-white bg-[#25D366]' },
  info: { icon: Info, ring: 'border-blue-200', iconCls: 'text-blue-700 bg-blue-50' },
  warn: { icon: AlertTriangle, ring: 'border-amber-200', iconCls: 'text-amber-700 bg-amber-50' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const push = useCallback((message, type = 'success', title) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t.slice(-3), { id, message, type, title }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed z-[60] bottom-4 right-4 left-4 sm:left-auto sm:w-96 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => {
          const s = TOAST_STYLES[t.type] || TOAST_STYLES.info
          const Icon = s.icon
          return (
            <div
              key={t.id}
              className={`animate-toast pointer-events-auto flex items-start gap-3 rounded-2xl border ${s.ring} bg-white p-3.5 shadow-lg shadow-slate-900/10`}
            >
              <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${s.iconCls}`}>
                <Icon size={17} />
              </span>
              <div className="min-w-0 flex-1">
                {t.title && <p className="text-sm font-semibold text-ink">{t.title}</p>}
                <p className="text-sm text-slate-600">{t.message}</p>
              </div>
              <button
                onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, subtitle, children, footer, wide }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-6" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-fade-up flex max-h-[92vh] w-full ${wide ? 'sm:max-w-5xl' : 'sm:max-w-lg'} flex-col rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl`}
        role="dialog"
        aria-modal="true"
      >
        <div className="no-print flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-lg font-bold text-ink">{title}</h3>
            {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 sm:px-6">{children}</div>
        {footer && <div className="no-print border-t border-slate-100 px-5 py-3 sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/* ---------- Small pieces ---------- */
export function Card({ className = '', children, ...rest }) {
  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function Badge({ tone = 'slate', children, className = '' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15',
    amber: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20',
    red: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/15',
    blue: 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/15',
  }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  )
}

export function Progress({ value, tone = 'blue' }) {
  const color = { blue: 'bg-brand-600', green: 'bg-emerald-500', amber: 'bg-amber-500' }[tone]
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...rest }) {
  const v = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/30',
    green: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/30',
    whatsapp: 'bg-[#25D366] text-white hover:bg-[#1ebe5b] shadow-sm',
    amber: 'bg-amber-500 text-white hover:bg-amber-600 shadow-sm',
    outline: 'border border-slate-200 bg-white text-ink hover:bg-slate-50',
    ghost: 'text-slate-600 hover:bg-slate-100',
  }[variant]
  const s = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3 text-base' }[size]
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 ${v} ${s} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Avatar({ name, size = 'md' }) {
  const parts = name.split(' ').filter(Boolean)
  const initials = (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
  const palette = ['bg-blue-100 text-blue-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800', 'bg-violet-100 text-violet-800', 'bg-rose-100 text-rose-800', 'bg-sky-100 text-sky-800']
  const idx = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length
  const s = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm'
  return <span className={`grid shrink-0 place-items-center rounded-full font-bold ${s} ${palette[idx]}`}>{initials}</span>
}
