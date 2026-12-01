import { useEffect, useRef, useState } from 'react'
import { UploadCloud, FileSpreadsheet, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, Search, ChevronDown, Loader2, Ban, RotateCcw, Receipt, Zap } from 'lucide-react'
import { Card, Badge, Button, Avatar, useToast } from '../components/ui'
import { SAMPLE_STATEMENT_CSV, CENTRE } from '../data/seed'

const CENTRE_NAME = CENTRE.name
import { parseStatement, matchStatement } from '../lib/recon'
import { rand, rand2 } from '../lib/store'

function ChildPicker({ children, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  const selected = children.find((c) => c.id === value)
  const list = children.filter((c) => `${c.name} ${c.code} ${c.parent}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="relative w-full sm:w-72" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-2 rounded-xl border bg-white px-3 py-2.5 text-left text-sm ${open ? 'border-brand-600 ring-2 ring-blue-100' : 'border-slate-200'}`}
      >
        {selected ? (
          <>
            <Avatar name={selected.name} size="sm" />
            <span className="min-w-0 flex-1 truncate">
              <span className="font-semibold">{selected.name}</span> <span className="text-slate-400">· owes {rand(selected.balance)}</span>
            </span>
          </>
        ) : (
          <span className="flex-1 text-slate-400">Assign to a child with unpaid fees…</span>
        )}
        <ChevronDown size={16} className="text-slate-400" />
      </button>
      {open && (
        <div className="animate-fade-up absolute z-30 mt-2 w-full rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          <div className="relative mb-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search child, parent or ref"
              className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-2 text-sm outline-none focus:border-brand-600"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto">
            {list.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => {
                    onChange(c.id)
                    setOpen(false)
                    setQ('')
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-50 ${c.id === value ? 'bg-blue-50' : ''}`}
                >
                  <Avatar name={c.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{c.name}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {c.code} · {c.parent}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-amber-700">{rand(c.balance)}</span>
                </button>
              </li>
            ))}
            {!list.length && <li className="px-2 py-3 text-center text-sm text-slate-400">No children with unpaid fees match</li>}
          </ul>
        </div>
      )}
    </div>
  )
}

function Row({ line, child, children: right }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:px-5 lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[13px] font-semibold text-ink">{line.description}</span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          {line.date} · {line.reason}
        </p>
      </div>
      <div className="flex items-center gap-3 lg:w-40 lg:justify-end">
        <span className={`text-base font-bold ${line.amount < 0 ? 'text-slate-400' : 'text-ink'}`}>{rand2(line.amount)}</span>
      </div>
      {child !== undefined && (
        <div className="hidden lg:block">
          <ArrowRight size={16} className="text-slate-300" />
        </div>
      )}
      {right}
    </div>
  )
}

export default function BankRecon({ state, setState, notify }) {
  const toast = useToast()
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const [picks, setPicks] = useState({})
  const fileRef = useRef(null)
  const lines = state.statement
  const kids = state.children
  const byId = Object.fromEntries(kids.map((k) => [k.id, k]))

  const ingest = (text, source) => {
    const parsed = parseStatement(text)
    if (!parsed.length) {
      toast('We could not find any transactions. Export a CSV with Date, Description and Amount columns.', 'warn', 'Nothing to import')
      return
    }
    setBusy(true)
    setTimeout(() => {
      const matched = matchStatement(parsed, kids)
      setState((st) => ({ ...st, statement: matched }))
      const p = {}
      matched.forEach((l) => l.status === 'review' && l.suggestedId && (p[l.id] = l.suggestedId))
      setPicks(p)
      setBusy(false)
      const m = matched.filter((l) => l.status === 'matched').length
      toast(`${parsed.length} lines read from ${source}. ${m} matched automatically.`, 'success', 'Statement imported')
    }, 1100)
  }

  const onFile = async (file) => {
    if (!file) return
    if (!/\.(csv|txt)$/i.test(file.name)) return toast('Please upload a CSV export from your banking app.', 'warn', 'Unsupported file')
    ingest(await file.text(), file.name)
  }

  const receipt = (lineId, childId) => {
    const line = lines.find((l) => l.id === lineId)
    const child = byId[childId]
    if (!line || !child) return
    setState((st) => ({
      ...st,
      children: st.children.map((k) => (k.id === childId ? { ...k, balance: Math.max(0, k.balance - line.amount) } : k)),
      statement: st.statement.map((l) => (l.id === lineId ? { ...l, done: true, childId, status: l.status } : l)),
      receipts: [...st.receipts, { lineId, childId, amount: line.amount, at: new Date().toISOString() }],
    }))
    const left = Math.max(0, child.balance - line.amount)
    notify(receiptMsg(child, line.amount, left, 'Payment reconciled & receipt sent!', `${rand(line.amount)} allocated to ${child.name}. Receipt sent to ${child.parent} on WhatsApp${left ? ` · ${rand(left)} still due` : ' · account now paid up'}.`))
  }

  const receiptMsg = (child, amount, left, title, simulated) => ({
    kind: 'receipt',
    title,
    simulated,
    params: [child.parent, rand(amount), child.name, left ? `${rand(left)} still due` : 'paid up'],
    text: `Thank you ${child.parent}! ${CENTRE_NAME} received your payment of ${rand(amount)} for ${child.name}. ${left ? `Balance still due: ${rand(left)}.` : 'The account is now paid up.'} Receipt ref: R-${Date.now().toString().slice(-6)}.`,
  })

  const approveAll = () => {
    const todo = lines.filter((l) => l.status === 'matched' && !l.done)
    if (!todo.length) return
    setState((st) => {
      let children = st.children
      todo.forEach((l) => {
        children = children.map((k) => (k.id === l.childId ? { ...k, balance: Math.max(0, k.balance - l.amount) } : k))
      })
      return {
        ...st,
        children,
        statement: st.statement.map((l) => (todo.some((t) => t.id === l.id) ? { ...l, done: true } : l)),
        receipts: [...st.receipts, ...todo.map((l) => ({ lineId: l.id, childId: l.childId, amount: l.amount, at: new Date().toISOString() }))],
      }
    })
    const first = byId[todo[0].childId]
    notify(receiptMsg(first, todo[0].amount, Math.max(0, first.balance - todo[0].amount), 'Bulk approval complete', `${todo.length} payments approved. ${todo.length} parents received WhatsApp receipts.`))
  }

  const ignore = (lineId) => {
    setState((st) => ({ ...st, statement: st.statement.map((l) => (l.id === lineId ? { ...l, status: 'ignored', reason: 'Marked as not a fee payment' } : l)) }))
    toast('Line moved to "Not a fee".', 'info')
  }

  const clear = () => {
    setState((st) => ({ ...st, statement: null }))
    setPicks({})
  }

  if (!lines) {
    return (
      <div className="space-y-6">
        <Header />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card
            className={`lg:col-span-3 flex flex-col items-center justify-center border-2 border-dashed p-8 text-center transition sm:p-12 ${
              drag ? 'border-brand-600 bg-blue-50/60' : 'border-slate-200'
            }`}
            onDragOver={(e) => {
              e.preventDefault()
              setDrag(true)
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDrag(false)
              onFile(e.dataTransfer.files?.[0])
            }}
          >
            {busy ? (
              <>
                <Loader2 size={40} className="animate-spin text-brand-600" />
                <p className="mt-4 font-semibold text-ink">Reading statement and matching payments…</p>
                <p className="text-sm text-slate-500">Checking child codes, parent surnames and amounts</p>
              </>
            ) : (
              <>
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-brand-600">
                  <UploadCloud size={30} />
                </span>
                <p className="mt-4 text-lg font-bold text-ink">Drop your bank statement here</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500">CSV export from FNB, Capitec, Standard Bank, Absa or Nedbank. We never need your banking password.</p>
                <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <Button variant="outline" onClick={() => fileRef.current?.click()}>
                    <FileSpreadsheet size={16} /> Choose CSV file
                  </Button>
                  <Button size="lg" onClick={() => ingest(SAMPLE_STATEMENT_CSV, 'the sample FNB / Capitec statement')}>
                    <Sparkles size={17} /> Load Sample FNB / Capitec Bank Statement
                  </Button>
                </div>
                <input ref={fileRef} type="file" accept=".csv,.txt" hidden onChange={(e) => onFile(e.target.files?.[0])} />
              </>
            )}
          </Card>
          <Card className="lg:col-span-2 p-6">
            <h2 className="font-bold text-ink">How the matching works</h2>
            <ol className="mt-4 space-y-4 text-sm">
              {[
                ['Child code', 'Every child gets a reference like ECD-001. Parents use it on their EFT.'],
                ['Parent surname', 'No code? We look for a unique surname in the bank reference.'],
                ['You confirm the rest', 'Cash deposits and vague references are flagged for a 1-tap decision.'],
                ['Receipt goes out', 'Approving updates the fee balance and sends the parent a WhatsApp receipt.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                  <div>
                    <p className="font-semibold text-ink">{t}</p>
                    <p className="text-slate-500">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    )
  }

  const matched = lines.filter((l) => l.status === 'matched')
  const review = lines.filter((l) => l.status === 'review')
  const ignored = lines.filter((l) => l.status === 'ignored')
  const credits = lines.filter((l) => l.amount > 0).reduce((s, l) => s + l.amount, 0)
  const doneVal = lines.filter((l) => l.done).reduce((s, l) => s + l.amount, 0)
  const pendingMatched = matched.filter((l) => !l.done).length
  const unpaid = kids.filter((k) => k.balance > 0)

  return (
    <div className="space-y-6">
      <Header />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Lines imported', lines.length, 'text-ink'],
          ['Auto-matched', matched.length, 'text-emerald-600'],
          ['Needs review', review.filter((l) => !l.done).length, 'text-amber-600'],
          ['Reconciled', `${rand(doneVal)} / ${rand(credits)}`, 'text-brand-600'],
        ].map(([l, v, c]) => (
          <Card key={l} className="p-4">
            <p className="text-xs font-medium text-slate-500">{l}</p>
            <p className={`mt-1 text-xl font-extrabold sm:text-2xl ${c}`}>{v}</p>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden border-emerald-200">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 bg-emerald-50/70 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="text-emerald-600" size={20} />
            <h2 className="font-bold text-emerald-900">Auto-Matched</h2>
            <Badge tone="green">{matched.length}</Badge>
          </div>
          {pendingMatched > 0 && (
            <Button variant="green" size="sm" onClick={approveAll}>
              <Zap size={15} /> Approve all {pendingMatched}
            </Button>
          )}
        </div>
        <div className="divide-y divide-slate-100">
          {matched.map((l) => {
            const c = byId[l.childId]
            return (
              <Row key={l.id} line={l} child={c}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:w-[26rem]">
                  <div className="flex flex-1 items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2">
                    <Avatar name={c.name} size="sm" />
                    <div className="min-w-0 text-sm">
                      <p className="truncate font-semibold text-emerald-900">{c.name}</p>
                      <p className="truncate text-xs text-emerald-700">
                        {c.code} · {c.balance ? `owes ${rand(c.balance)}` : 'paid up'}
                      </p>
                    </div>
                  </div>
                  {l.done ? (
                    <Badge tone="green" className="justify-center py-2">
                      <Receipt size={13} /> Receipted
                    </Badge>
                  ) : (
                    <Button variant="green" size="sm" onClick={() => receipt(l.id, l.childId)}>
                      <CheckCircle2 size={15} /> Approve & Receipt
                    </Button>
                  )}
                </div>
              </Row>
            )
          })}
          {!matched.length && <p className="px-5 py-6 text-sm text-slate-500">No automatic matches in this statement.</p>}
        </div>
      </Card>

      <Card className="border-amber-200">
        <div className="flex items-center gap-2 rounded-t-2xl border-b border-amber-100 bg-amber-50/70 px-5 py-3.5">
          <AlertTriangle className="text-amber-600" size={20} />
          <h2 className="font-bold text-amber-900">Needs Review / Unmatched</h2>
          <Badge tone="amber">{review.filter((l) => !l.done).length}</Badge>
        </div>
        <div className="divide-y divide-slate-100">
          {review.map((l) => {
            if (l.done) {
              const c = byId[l.childId]
              return (
                <Row key={l.id} line={{ ...l, reason: 'Assigned manually' }}>
                  <Badge tone="green" className="justify-center py-2 lg:w-[26rem]">
                    <Receipt size={13} /> Allocated to {c?.name} · receipt sent
                  </Badge>
                </Row>
              )
            }
            const pick = picks[l.id]
            return (
              <Row key={l.id} line={l} child={null}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:w-[26rem]">
                  <ChildPicker children={unpaid} value={pick} onChange={(id) => setPicks((p) => ({ ...p, [l.id]: id }))} />
                  <div className="flex gap-2">
                    <Button variant="amber" size="sm" disabled={!pick} onClick={() => receipt(l.id, pick)} className="flex-1">
                      Assign
                    </Button>
                    <button onClick={() => ignore(l.id)} className="rounded-xl border border-slate-200 px-2.5 text-slate-400 hover:text-slate-700" title="Not a fee payment">
                      <Ban size={15} />
                    </button>
                  </div>
                </div>
              </Row>
            )
          })}
          {!review.length && <p className="px-5 py-6 text-sm text-slate-500">Nothing to review.</p>}
        </div>
      </Card>

      {ignored.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3">
            <Ban size={17} className="text-slate-400" />
            <h2 className="text-sm font-bold text-slate-600">Not fee payments</h2>
            <Badge>{ignored.length}</Badge>
          </div>
          <div className="divide-y divide-slate-100">
            {ignored.map((l) => (
              <Row key={l.id} line={l} />
            ))}
          </div>
        </Card>
      )}

      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={clear}>
          <RotateCcw size={14} /> Import a different statement
        </Button>
      </div>
    </div>
  )
}

function Header() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
        Bank statement in. <em className="text-brand-600">Fees reconciled.</em>
      </h1>
      <p className="mt-1 text-slate-500">Upload this month's bank statement and see who paid, in seconds, with no spreadsheet.</p>
    </div>
  )
}
