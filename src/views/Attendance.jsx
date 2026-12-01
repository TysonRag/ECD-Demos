import { useMemo, useState } from 'react'
import { Check, X, Clock, FileText, CheckCheck, Search, Download, Printer, StickyNote, Copy } from 'lucide-react'
import { Card, Badge, Progress, Button, Avatar, Modal, useToast } from '../components/ui'
import { CENTRE, CLASSES, MONTH_LABEL, SCHOOL_DAYS, SUBSIDY_RATE } from '../data/seed'
import { rand } from '../lib/store'

const STATUSES = [
  { id: 'present', label: 'Present', icon: Check, on: 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/30' },
  { id: 'absent', label: 'Absent', icon: X, on: 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-600/30' },
  { id: 'late', label: 'Late', icon: Clock, on: 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/30' },
]
const NOTES = ['Sick', 'Transport delay', 'Family matter', 'Clinic visit']

export default function Attendance({ state, setState }) {
  const toast = useToast()
  const [cls, setCls] = useState('all')
  const [q, setQ] = useState('')
  const [report, setReport] = useState(false)
  const [noteFor, setNoteFor] = useState(null)

  const kids = state.children.filter(
    (k) => (cls === 'all' || k.classId === cls) && k.name.toLowerCase().includes(q.toLowerCase()),
  )
  const scope = state.children.filter((k) => cls === 'all' || k.classId === cls)
  const here = scope.filter((k) => ['present', 'late'].includes(state.attendance[k.id]?.status)).length
  const pct = scope.length ? Math.round((here / scope.length) * 100) : 0
  const counts = STATUSES.map((s) => scope.filter((k) => state.attendance[k.id]?.status === s.id).length)

  const setStatus = (id, status) =>
    setState((st) => ({
      ...st,
      attendance: { ...st.attendance, [id]: { status, note: status === 'present' ? '' : st.attendance[id]?.note || '' } },
    }))
  const setNote = (id, note) => {
    setState((st) => ({ ...st, attendance: { ...st.attendance, [id]: { ...st.attendance[id], note } } }))
    setNoteFor(null)
  }
  const markAll = () => {
    setState((st) => ({
      ...st,
      attendance: {
        ...st.attendance,
        ...Object.fromEntries(scope.map((k) => [k.id, { status: 'present', note: '' }])),
      },
    }))
    toast(`${scope.length} children marked present.`, 'success', 'Register updated')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            1-Tap Register. <em className="text-brand-600">Subsidy-ready.</em>
          </h1>
          <p className="mt-1 text-slate-500">Mark attendance in under a minute. The monthly subsidy report builds itself.</p>
        </div>
        <Button size="lg" onClick={() => setReport(true)} className="w-full lg:w-auto">
          <FileText size={18} /> Generate DSD/DBE Monthly Attendance Report
        </Button>
      </div>

      <Card className="p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span key={pct} className="animate-pop text-4xl font-extrabold text-ink">
                {pct}%
              </span>
              <span className="text-slate-500">
                present today · {here} of {scope.length} children
              </span>
            </div>
            <div className="mt-3">
              <Progress value={pct} tone={pct >= 90 ? 'green' : pct >= 75 ? 'blue' : 'amber'} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 md:w-80">
            {STATUSES.map((s, i) => (
              <div key={s.id} className="rounded-xl bg-slate-50 px-3 py-2 text-center">
                <p className="text-lg font-bold text-ink">{counts[i]}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[{ id: 'all', name: 'All classes', ages: `${state.children.length}` }, ...CLASSES].map((c) => (
            <button
              key={c.id}
              onClick={() => setCls(c.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                cls === c.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {c.name} <span className={cls === c.id ? 'text-blue-100' : 'text-slate-400'}>{c.ages}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 md:w-56">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Find a child"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <Button variant="outline" onClick={markAll}>
            <CheckCheck size={16} /> <span className="hidden sm:inline">Mark all present</span>
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {kids.map((k) => {
            const a = state.attendance[k.id] || { status: 'present', note: '' }
            const c = CLASSES.find((x) => x.id === k.classId)
            return (
              <li key={k.id} className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 md:flex-row md:items-center">
                <div className="flex flex-1 items-center gap-3">
                  <Avatar name={k.name} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{k.name}</p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${c.color}`}>{c.name}</span>
                      <span>{k.code}</span>
                      {a.note && (
                        <Badge tone={a.status === 'absent' ? 'red' : 'amber'}>
                          <StickyNote size={11} /> {a.note}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="grid flex-1 grid-cols-3 gap-2 md:flex-none">
                    {STATUSES.map((s) => {
                      const Icon = s.icon
                      const on = a.status === s.id
                      return (
                        <button
                          key={s.id}
                          onClick={() => setStatus(k.id, s.id)}
                          aria-pressed={on}
                          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition active:scale-95 md:w-28 ${
                            on ? s.on : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          <Icon size={16} /> {s.label}
                        </button>
                      )
                    })}
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setNoteFor(noteFor === k.id ? null : k.id)}
                      className={`grid h-11 w-11 place-items-center rounded-xl border transition ${
                        a.note ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
                      }`}
                      aria-label="Add note"
                      title="Add a note"
                    >
                      <StickyNote size={17} />
                    </button>
                    {noteFor === k.id && (
                      <div className="animate-fade-up absolute right-0 top-12 z-20 w-48 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                        {NOTES.map((n) => (
                          <button key={n} onClick={() => setNote(k.id, n)} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50">
                            {n}
                          </button>
                        ))}
                        {a.note && (
                          <button onClick={() => setNote(k.id, '')} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50">
                            Clear note
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
          {!kids.length && <li className="px-5 py-10 text-center text-slate-500">No children match that search.</li>}
        </ul>
      </Card>

      <SubsidyReport open={report} onClose={() => setReport(false)} state={state} />
    </div>
  )
}

function SubsidyReport({ open, onClose, state }) {
  const toast = useToast()
  const days = SCHOOL_DAYS.length
  const rows = useMemo(
    () =>
      state.children.map((k, i) => {
        const present = days - k.absentDays
        const claim = k.subsidyEligible ? present : 0
        return {
          n: i + 1,
          ...k,
          className: CLASSES.find((c) => c.id === k.classId).name,
          present,
          absent: k.absentDays,
          pct: Math.round((present / days) * 100),
          claim,
          amount: claim * SUBSIDY_RATE,
        }
      }),
    [state.children, days],
  )
  const tot = rows.reduce(
    (t, r) => ({ present: t.present + r.present, absent: t.absent + r.absent, claim: t.claim + r.claim, amount: t.amount + r.amount }),
    { present: 0, absent: 0, claim: 0, amount: 0 },
  )
  const avg = Math.round((tot.present / (rows.length * days)) * 100)
  const eligible = rows.filter((r) => r.subsidyEligible).length

  const framed = (() => {
    try {
      return window.self !== window.top
    } catch {
      return true
    }
  })()
  const buildCsv = () => {
    const head = ['No', 'Child', 'Ref', 'Class', 'Subsidy eligible', 'School days', 'Days present', 'Days absent', 'Attendance %', 'Claimable days', `Subsidy (R${SUBSIDY_RATE}/day)`]
    const body = rows.map((r) => [r.n, r.name, r.code, r.className, r.subsidyEligible ? 'Yes' : 'No', days, r.present, r.absent, r.pct, r.claim, r.amount])
    const csv = [head, ...body, ['', 'TOTAL', '', '', eligible, '', tot.present, tot.absent, avg, tot.claim, tot.amount]]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    return csv
  }
  const copyCsv = async () => {
    try {
      await navigator.clipboard.writeText(buildCsv())
      toast('Register copied. Paste it into Excel or Google Sheets.', 'success', 'Copied to clipboard')
    } catch {
      toast('Your browser blocked copying. Open the demo in its own tab to export.', 'warn', 'Could not copy')
    }
  }
  const exportCsv = () => {
    const csv = buildCsv()
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${CENTRE.name.replace(/\s/g, '_')}_Attendance_Register_${MONTH_LABEL.replace(' ', '_')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast('Attendance register exported as CSV.', 'success', 'Download started')
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title="Monthly Attendance Register — Subsidy Claim"
      subtitle={`${CENTRE.name} · ${MONTH_LABEL} · ready for district submission`}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {framed ? (
            <Button onClick={copyCsv}>
              <Copy size={16} /> Copy register (CSV)
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer size={16} /> Print / Save PDF
              </Button>
              <Button onClick={exportCsv}>
                <Download size={16} /> Export CSV
              </Button>
            </>
          )}
        </div>
      }
    >
      <div id="print-area" className="text-sm">
        <div className="flex flex-col gap-3 border-b-2 border-ink pb-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Early Childhood Development Programme</p>
            <p className="text-lg font-extrabold text-ink">Monthly Attendance Register</p>
            <p className="text-slate-600">For ECD subsidy claim (Department of Basic Education)</p>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs sm:text-right">
            <dt className="text-slate-500">Programme</dt>
            <dd className="font-semibold">{CENTRE.name}</dd>
            <dt className="text-slate-500">Registration no.</dt>
            <dd className="font-semibold">{CENTRE.regNo}</dd>
            <dt className="text-slate-500">Month</dt>
            <dd className="font-semibold">{MONTH_LABEL}</dd>
            <dt className="text-slate-500">School days</dt>
            <dd className="font-semibold">{days}</dd>
          </dl>
        </div>

        <div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Children enrolled', rows.length],
            ['Subsidy-eligible', eligible],
            ['Average attendance', `${avg}%`],
            ['Claim value', rand(tot.amount)],
          ].map(([l, v]) => (
            <div key={l} className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-xs text-slate-500">{l}</p>
              <p className="text-base font-bold text-ink">{v}</p>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                {['#', 'Child', 'Ref', 'Class', 'Eligible', 'Present', 'Absent', 'Att. %', 'Claim days', 'Subsidy'].map((h) => (
                  <th key={h} className="border border-slate-200 px-2 py-1.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="odd:bg-white even:bg-slate-50/60">
                  <td className="border border-slate-200 px-2 py-1">{r.n}</td>
                  <td className="border border-slate-200 px-2 py-1 font-medium">{r.name}</td>
                  <td className="border border-slate-200 px-2 py-1 text-slate-500">{r.code}</td>
                  <td className="border border-slate-200 px-2 py-1">{r.className}</td>
                  <td className="border border-slate-200 px-2 py-1">{r.subsidyEligible ? 'Yes' : 'No'}</td>
                  <td className="border border-slate-200 px-2 py-1 text-right">{r.present}</td>
                  <td className="border border-slate-200 px-2 py-1 text-right">{r.absent}</td>
                  <td className={`border border-slate-200 px-2 py-1 text-right font-semibold ${r.pct < 80 ? 'text-rose-600' : 'text-emerald-700'}`}>{r.pct}%</td>
                  <td className="border border-slate-200 px-2 py-1 text-right">{r.claim}</td>
                  <td className="border border-slate-200 px-2 py-1 text-right">{r.amount ? rand(r.amount) : '—'}</td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold">
                <td className="border border-slate-200 px-2 py-1.5" colSpan={5}>
                  Total
                </td>
                <td className="border border-slate-200 px-2 py-1.5 text-right">{tot.present}</td>
                <td className="border border-slate-200 px-2 py-1.5 text-right">{tot.absent}</td>
                <td className="border border-slate-200 px-2 py-1.5 text-right">{avg}%</td>
                <td className="border border-slate-200 px-2 py-1.5 text-right">{tot.claim}</td>
                <td className="border border-slate-200 px-2 py-1.5 text-right">{rand(tot.amount)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Subsidy calculated at R{SUBSIDY_RATE} per eligible child per attended day. Final eligibility is confirmed by the Provincial Education Department.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-6 text-xs sm:grid-cols-2">
          {['Principal / Programme manager', 'Committee chairperson'].map((s) => (
            <div key={s}>
              <div className="h-8 border-b border-slate-400" />
              <p className="mt-1 text-slate-500">{s} · Signature & date</p>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}
