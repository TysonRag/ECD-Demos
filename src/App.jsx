import { useState } from 'react'
import { LayoutDashboard, ClipboardCheck, Landmark, RotateCcw, ChevronDown, Sparkles, MapPin } from 'lucide-react'
import { ToastProvider, useToast } from './components/ui'
import { useDemoStore } from './lib/store'
import { CENTRE } from './data/seed'
import Dashboard from './views/Dashboard'
import Attendance from './views/Attendance'
import BankRecon from './views/BankRecon'
import Plans from './views/Plans'

const TABS = [
  { id: 'overview', label: "Principal's Overview", short: 'Overview', icon: LayoutDashboard },
  { id: 'attendance', label: 'Attendance & Subsidy', short: 'Register', icon: ClipboardCheck },
  { id: 'recon', label: 'Bank Reconciliation', short: 'Bank Recon', icon: Landmark },
  { id: 'plans', label: 'Plans & Pricing', short: 'Plans', icon: Sparkles },
]

function Shell() {
  const [state, setState, reset] = useDemoStore()
  const [tab, setTab] = useState('overview')
  const toast = useToast()

  const onReset = () => {
    reset()
    toast('All demo data restored to its starting point.', 'info', 'Demo reset')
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
            onClick={onReset}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 md:ml-0"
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
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div key={tab} className="animate-fade-up">
          {tab === 'overview' && <Dashboard state={state} setState={setState} go={setTab} />}
          {tab === 'attendance' && <Attendance state={state} setState={setState} />}
          {tab === 'recon' && <BankRecon state={state} setState={setState} />}
          {tab === 'plans' && <Plans />}
        </div>
      </main>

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
