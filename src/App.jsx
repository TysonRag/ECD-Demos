import { useCallback, useEffect, useState } from 'react'
import { LayoutDashboard, ClipboardCheck, Landmark, RotateCcw, ChevronDown, Sparkles, MapPin, MessageCircle, BookOpen, Globe } from 'lucide-react'
import WhatsAppPanel from './components/WhatsAppPanel'
import { deliver, formatNumber, getApiStatus } from './lib/whatsapp'
import { ToastProvider, useToast } from './components/ui'
import { useDemoStore } from './lib/store'
import { CENTRE } from './data/seed'
import Dashboard from './views/Dashboard'
import Attendance from './views/Attendance'
import BankRecon from './views/BankRecon'
import Plans from './views/Plans'
import Playbook from './views/Playbook'
import Website from './views/Website'

const TABS = [
  { id: 'overview', label: "Principal's Overview", short: 'Overview', icon: LayoutDashboard },
  { id: 'attendance', label: 'Attendance & Subsidy', short: 'Register', icon: ClipboardCheck },
  { id: 'recon', label: 'Bank Reconciliation', short: 'Bank Recon', icon: Landmark },
  { id: 'plans', label: 'Plans & Pricing', short: 'Plans', icon: Sparkles },
]
const EXTRA = [
  { id: 'playbook', label: 'Playbook', icon: BookOpen },
  { id: 'website', label: 'Website demo', icon: Globe },
]
const ROUTES = [...TABS.map((t) => t.id), 'playbook', 'website']
const routeFromHash = () => {
  const h = (typeof window !== 'undefined' ? window.location.hash : '').replace('#', '')
  return ROUTES.includes(h) ? h : 'overview'
}

function Shell() {
  const [state, setState, reset] = useDemoStore()
  const [tab, setTabState] = useState(routeFromHash)
  const setTab = useCallback((id) => {
    setTabState(id)
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    const onHash = () => {
      setTabState(routeFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('popstate', onHash)
    }
  }, [])
  const [waOpen, setWaOpen] = useState(false)
  const [waNumber, setWaNumberState] = useState(() => {
    try {
      return localStorage.getItem('bdigital-ecd-wa-number') || ''
    } catch {
      return ''
    }
  })
  const toast = useToast()

  useEffect(() => {
    getApiStatus()
  }, [])

  const setWaNumber = (n) => {
    setWaNumberState(n)
    try {
      if (n) localStorage.setItem('bdigital-ecd-wa-number', n)
      else localStorage.removeItem('bdigital-ecd-wa-number')
    } catch {
      /* ignore */
    }
    if (n) toast(`Reminders and receipts in this demo will now reach ${formatNumber(n)}.`, 'whatsapp', 'WhatsApp test on')
  }

  // Sends a message to the test number (if set) and shows the right confirmation.
  const notify = useCallback(
    ({ text, kind, params, title, simulated }) => {
      deliver({ number: waNumber, text, kind, params }).then((r) => {
        if (r.mode === 'simulated') return toast(simulated, 'whatsapp', title)
        if (r.mode === 'link') {
          if (r.blocked) return toast('Your browser blocked the WhatsApp window. Allow pop-ups for this site and try again.', 'warn', 'Pop-up blocked')
          return toast(`WhatsApp opened with the message to ${formatNumber(waNumber)}. Press send to deliver it.`, 'whatsapp', title)
        }
        if (r.ok) return toast(`Delivered to ${formatNumber(waNumber)} through the WhatsApp Business API.`, 'whatsapp', title)
        toast(r.error || 'The message could not be sent.', 'warn', 'WhatsApp send failed')
      })
    },
    [waNumber, toast],
  )

  const onReset = () => {
    reset()
    toast('All demo data restored to its starting point.', 'info', 'Demo reset')
  }

  if (tab === 'website') {
    return <Website state={state} setState={setState} waNumber={waNumber} back={() => setTab('overview')} />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-lg font-extrabold text-white shadow-sm shadow-brand-600/30">
              B
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
            </span>
            <div className="leading-tight">
              <p className="text-[15px] font-extrabold tracking-tight text-ink">
                B Digital <span className="font-medium text-slate-300">|</span> <span className="text-brand-600">ECD Portal</span>
              </p>
              <p className="hidden text-[11px] text-slate-500 sm:block">An initiative by Bereshith Academy</p>
            </div>
          </div>

          <button
            className="ml-auto hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-2 pr-3 text-sm font-medium text-ink hover:bg-slate-100 md:flex"
            onClick={() => toast('Multi-centre switching is included on the Premium plan.', 'info', 'Centre selector')}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-100 text-amber-700">
              <MapPin size={13} />
            </span>
            {CENTRE.name} — {CENTRE.area}
            <ChevronDown size={15} className="text-slate-400" />
          </button>

          <button
            onClick={() => setWaOpen(true)}
            className={`ml-auto inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold md:ml-0 ${
              waNumber ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100' : 'border-slate-200 bg-white text-ink hover:bg-slate-50'
            }`}
            title="Receive the demo's WhatsApp messages on your phone"
          >
            <MessageCircle size={14} className="text-[#25D366]" />
            <span className="hidden sm:inline">{waNumber ? `WhatsApp test: ${formatNumber(waNumber)}` : 'Test WhatsApp'}</span>
            <span className="sm:hidden">{waNumber ? 'On' : 'Test'}</span>
          </button>

          <button
            onClick={onReset}
            className=" inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 md:ml-0"
            title="Restore the demo data"
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">Reset Demo Data</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>

        <div className="mx-auto max-w-7xl px-2 sm:px-6">
          <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Sections">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition ${
                    active ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-ink'
                  }`}
                >
                  <Icon size={16} />
                  <span className="hidden sm:inline">{t.label}</span>
                  <span className="sm:hidden">{t.short}</span>
                </button>
              )
            })}
            <span className="ml-auto hidden sm:block" />
            {EXTRA.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`my-1.5 hidden shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition sm:flex ${
                    active
                      ? 'bg-brand-600 text-white'
                      : t.id === 'website'
                        ? 'bg-amber-400 text-ink hover:bg-amber-300'
                        : 'border border-slate-200 bg-white text-ink hover:bg-slate-50'
                  }`}
                >
                  <Icon size={15} /> {t.label}
                </button>
              )
            })}
          </nav>
        </div>
        <div className="flex gap-2 px-4 pb-2.5 sm:hidden">
          {EXTRA.map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ${
                  tab === t.id ? 'bg-brand-600 text-white' : t.id === 'website' ? 'bg-amber-400 text-ink' : 'border border-slate-200 bg-white text-ink'
                }`}
              >
                <Icon size={15} /> {t.label}
              </button>
            )
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div key={tab} className="animate-fade-up">
          {tab === 'overview' && <Dashboard state={state} setState={setState} go={setTab} notify={notify} />}
          {tab === 'attendance' && <Attendance state={state} setState={setState} />}
          {tab === 'recon' && <BankRecon state={state} setState={setState} notify={notify} />}
          {tab === 'plans' && <Plans />}
          {tab === 'playbook' && <Playbook go={setTab} />}
        </div>
      </main>

      <WhatsAppPanel open={waOpen} onClose={() => setWaOpen(false)} number={waNumber} setNumber={setWaNumber} />

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:justify-between sm:px-6">
          <p>© 2026 B Digital ECD · An initiative by Bereshith Academy</p>
          <p>Demo environment · All children, parents and payments are fictional</p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  )
}
