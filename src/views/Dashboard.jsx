import { useMemo } from 'react'
import { Users, Wallet, Landmark, ShieldCheck, ArrowRight, MessageCircle, AlertCircle, CalendarX2, CheckCircle2, Circle, TrendingUp, Globe, Inbox } from 'lucide-react'
import { Card, Badge, Progress, Button, Avatar, useToast } from '../components/ui'
import { CENTRE, CLASSES, COMPLIANCE, SAMPLE_STATEMENT_CSV, SUBSIDY_RATE, SCHOOL_DAYS } from '../data/seed'
import { rand } from '../lib/store'
import { matchStatement, parseStatement } from '../lib/recon'

export function useStats(state) {
  return useMemo(() => {
    const kids = state.children
    const total = kids.length
    const att = Object.values(state.attendance)
    const present = att.filter((a) => a.status === 'present').length
    const late = att.filter((a) => a.status === 'late').length
    const attendPct = total ? Math.round(((present + late) / total) * 100) : 0
    const expected = kids.reduce((s, k) => s + k.fee, 0)
    const collected = kids.reduce((s, k) => s + (k.fee - k.balance), 0)
    const lines = state.statement ?? matchStatement(parseStatement(SAMPLE_STATEMENT_CSV), kids)
    const review = lines.filter((l) => l.status === 'review' && !l.done).length
    const matched = lines.filter((l) => l.status === 'matched' && !l.done).length
    const compliance = COMPLIANCE.reduce((s, c) => s + (c.done ? c.weight : 0), 0)
    const eligible = kids.filter((k) => k.subsidyEligible)
    const subsidyDays = eligible.reduce((s, k) => s + (SCHOOL_DAYS.length - k.absentDays), 0)
    return { total, present, late, attendPct, expected, collected, review, matched, compliance, subsidyValue: subsidyDays * SUBSIDY_RATE, statementLoaded: !!state.statement }
  }, [state])
}

function Stat({ icon: Icon, tone, label, value, sub, children, onClick }) {
  const tones = {
    blue: 'bg-blue-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600',
  }
  const Comp = onClick ? 'button' : 'div'
  return (
    <Card className={`p-5 text-left ${onClick ? 'transition hover:-translate-y-0.5 hover:shadow-md' : ''}`}>
      <Comp onClick={onClick} className="block w-full text-left">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}>
            <Icon size={18} />
          </span>
        </div>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
        <p className="mt-1 text-sm text-slate-500">{sub}</p>
        {children && <div className="mt-3">{children}</div>}
      </Comp>
    </Card>
  )
}

export default function Dashboard({ state, setState, go, notify }) {
  const toast = useToast()
  const s = useStats(state)
  const overdue = state.children.filter((k) => k.balance > 0)
  const absent = state.children.filter((k) => state.attendance[k.id]?.status === 'absent' && k.absentStreak >= 2)
  const today = new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const feePct = Math.round((s.collected / s.expected) * 100)

  const remind = (k) => {
    setState((st) => ({ ...st, remindersSent: { ...st.remindersSent, [k.id]: new Date().toISOString() } }))
    notify(reminderMsg(k, 'WhatsApp reminder sent', `Friendly reminder for ${rand(k.balance)} sent to ${k.parent} (${k.phone}).`))
  }
  const reminderMsg = (k, title, simulated) => ({
    kind: 'reminder',
    title,
    simulated,
    params: [k.parent, k.name, rand(k.balance), k.code],
    text: `Hi ${k.parent}, this is a friendly reminder from ${CENTRE.name}: ${k.first}'s November fees of ${rand(k.balance)} are still outstanding. Please pay by EFT using reference ${k.code}, or reply to this message if you need a payment arrangement. Thank you!`,
  })
  const remindAll = () => {
    const pending = overdue.filter((k) => !state.remindersSent[k.id])
    if (!pending.length) return toast('Every parent with an overdue balance has already been reminded today.', 'info')
    setState((st) => ({
      ...st,
      remindersSent: { ...st.remindersSent, ...Object.fromEntries(pending.map((k) => [k.id, new Date().toISOString()])) },
    }))
    notify(
      reminderMsg(
        pending[0],
        'Bulk WhatsApp sent',
        `${pending.length} personalised reminders sent with each parent's balance and EFT reference.`,
      ),
    )
  }
  const checkIn = (k) =>
    notify({
      kind: 'checkin',
      title: 'Parent contacted',
      simulated: `Check-in message sent to ${k.parent}: "We missed ${k.first} today. Is everything okay?"`,
      params: [k.parent, k.first],
      text: `Hi ${k.parent}, we missed ${k.first} at ${CENTRE.name} today. We hope everything is okay. Please let us know if ${k.first} is unwell or if there is anything we can help with.`,
    })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{today}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Smart Management. <em className="font-extrabold text-brand-600">Built for ECDs.</em>
          </h1>
          <p className="mt-1 text-slate-500">
            Good morning, {CENTRE.principal}. Here is how {CENTRE.name} is doing today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="blue">Reg. {CENTRE.regNo}</Badge>
          <Badge tone="green">
            <ShieldCheck size={12} /> {CENTRE.registration}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Users} tone="blue" label="Today's Attendance" value={`${s.attendPct}%`} sub={`${s.present + s.late} of ${s.total} children present`} onClick={() => go('attendance')}>
          <Progress value={s.attendPct} />
        </Stat>
        <Stat icon={Wallet} tone="green" label="Monthly Fees Collected" value={rand(s.collected)} sub={`of ${rand(s.expected)} expected · ${feePct}%`}>
          <Progress value={feePct} tone="green" />
        </Stat>
        <Stat
          icon={Landmark}
          tone="amber"
          label="Unreconciled Deposits"
          value={`${s.review} Deposit${s.review === 1 ? '' : 's'}`}
          sub={s.statementLoaded ? `${s.matched} auto-matched awaiting approval` : 'In the latest bank statement'}
          onClick={() => go('recon')}
        >
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700">
            Review in Bank Recon <ArrowRight size={15} />
          </span>
        </Stat>
        <Stat icon={ShieldCheck} tone="violet" label="DSD / DBE Subsidy Readiness" value={`${s.compliance}%`} sub="1 item due this month">
          <Badge tone="green">
            <CheckCircle2 size={12} /> {s.compliance}% Compliant
          </Badge>
        </Stat>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-ink">Action needed today</h2>
              <p className="text-sm text-slate-500">
                {overdue.length} overdue fee{overdue.length === 1 ? '' : 's'} · {absent.length} children absent 2+ days
              </p>
            </div>
            {overdue.length > 0 && (
              <Button variant="whatsapp" size="sm" onClick={remindAll}>
                <MessageCircle size={15} /> Remind all parents
              </Button>
            )}
          </div>

          <ul className="divide-y divide-slate-100">
            {absent.map((k) => (
              <li key={k.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">
                    <CalendarX2 size={18} />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">
                      {k.name} <span className="font-normal text-slate-500">· absent {k.absentStreak} days</span>
                    </p>
                    <p className="text-sm text-slate-500">
                      {CLASSES.find((c) => c.id === k.classId).name} · Note: {state.attendance[k.id]?.note || 'none'} · Parent: {k.parent}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => checkIn(k)}>
                  <MessageCircle size={15} className="text-[#25D366]" /> Check in with parent
                </Button>
              </li>
            ))}
            {overdue.map((k) => {
              const sent = state.remindersSent[k.id]
              return (
                <li key={k.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-3">
                    <Avatar name={k.name} />
                    <div>
                      <p className="font-semibold text-ink">
                        {k.name} <Badge tone="amber" className="ml-1">Overdue {rand(k.balance)}</Badge>
                      </p>
                      <p className="text-sm text-slate-500">
                        Ref {k.code} · {k.parent} · {k.phone}
                      </p>
                    </div>
                  </div>
                  {sent ? (
                    <Badge tone="green" className="self-start sm:self-auto">
                      <CheckCircle2 size={12} /> Reminder sent
                    </Badge>
                  ) : (
                    <Button variant="whatsapp" size="sm" onClick={() => remind(k)}>
                      <MessageCircle size={15} /> Send WhatsApp Reminder
                    </Button>
                  )}
                </li>
              )
            })}
            {!overdue.length && !absent.length && (
              <li className="flex items-center gap-3 px-5 py-8 text-slate-500">
                <CheckCircle2 className="text-emerald-500" /> All caught up. No overdue fees or long absences.
              </li>
            )}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 bg-amber-50/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Inbox size={18} className="text-amber-600" />
                <h2 className="font-bold text-ink">Website enquiries</h2>
                {(state.enquiries || []).length > 0 && <Badge tone="amber">{state.enquiries.length} new</Badge>}
              </div>
              <button onClick={() => go('website')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
                <Globe size={13} /> View website
              </button>
            </div>
            {(state.enquiries || []).length === 0 ? (
              <div className="px-5 py-5 text-sm text-slate-500">
                No enquiries yet. Submit the enrolment form on the{' '}
                <button onClick={() => go('website')} className="font-semibold text-brand-600 hover:underline">
                  Little Stars website
                </button>{' '}
                and it appears here.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {state.enquiries.slice(0, 4).map((e) => (
                  <li key={e.id} className="animate-fade-up px-5 py-4">
                    <p className="font-semibold text-ink">
                      {e.child} <span className="font-normal text-slate-500">· {e.programmeName}</span>
                    </p>
                    <p className="text-sm text-slate-500">
                      Start {e.start} · {e.parent} · {e.phone}
                    </p>
                    {e.message && <p className="mt-1 line-clamp-2 text-sm italic text-slate-500">"{e.message}"</p>}
                    <Button
                      variant="whatsapp"
                      size="sm"
                      className="mt-3"
                      onClick={() =>
                        notify({
                          kind: 'checkin',
                          title: 'Reply sent',
                          simulated: `WhatsApp reply sent to ${e.parent} inviting them to visit.`,
                          params: [e.parent, e.child],
                          text: `Hi ${e.parent}, thank you for your enquiry about ${e.child} joining ${CENTRE.name} (${e.programmeName}). We'd love to show you around! Would Tuesday or Thursday at 10:00 suit you for a visit?`,
                        })
                      }
                    >
                      <MessageCircle size={14} /> Reply & book a visit
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-ink">Subsidy this month</h2>
              <TrendingUp size={18} className="text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-ink">{rand(s.subsidyValue)}</p>
            <p className="text-sm text-slate-500">
              Claimable at R{SUBSIDY_RATE} per eligible child per day, from register days already captured.
            </p>
            <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => go('attendance')}>
              Open subsidy register <ArrowRight size={15} />
            </Button>
          </Card>

          <Card className="p-5">
            <h2 className="font-bold text-ink">Compliance checklist</h2>
            <p className="text-sm text-slate-500">What an inspector or district official will ask for</p>
            <ul className="mt-3 space-y-2">
              {COMPLIANCE.map((c) => (
                <li key={c.item} className="flex items-start gap-2 text-sm">
                  {c.done ? (
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                  ) : (
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-500" />
                  )}
                  <span className={c.done ? 'text-slate-600' : 'font-semibold text-amber-800'}>{c.item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <h2 className="font-bold text-ink">Classes</h2>
            <ul className="mt-3 space-y-3">
              {CLASSES.map((c) => {
                const kids = state.children.filter((k) => k.classId === c.id)
                const here = kids.filter((k) => ['present', 'late'].includes(state.attendance[k.id]?.status)).length
                return (
                  <li key={c.id}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-ink">
                        {c.name} <span className="text-slate-400">{c.ages}</span>
                      </span>
                      <span className="text-slate-500">
                        {here}/{kids.length}
                      </span>
                    </div>
                    <Progress value={(here / kids.length) * 100} />
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <Circle size={8} className="fill-emerald-400 text-emerald-400" /> Live from today's register
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
