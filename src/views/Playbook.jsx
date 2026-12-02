import { useEffect, useState } from 'react'
import {
  BookOpen,
  ClipboardCheck,
  Users,
  ShieldCheck,
  Landmark,
  MessageCircle,
  Globe,
  Sun,
  CalendarDays,
  FileText,
  Inbox,
  ArrowRight,
  CheckCircle2,
  Lock,
  Rocket,
  Wrench,
  Target,
  PlayCircle,
  Layers,
} from 'lucide-react'
import { Card, Badge } from '../components/ui'
import { SUBSIDY_RATE } from '../data/seed'

const SECTIONS = [
  { id: 'pb-overview', label: 'The product' },
  { id: 'pb-month', label: "A principal's month" },
  { id: 'pb-rules', label: 'How it works' },
  { id: 'pb-demo-vs-live', label: 'Demo vs live' },
  { id: 'pb-build', label: 'Build plan' },
  { id: 'pb-stack', label: 'Technology' },
  { id: 'pb-onboarding', label: 'Onboarding a centre' },
  { id: 'pb-popia', label: 'Data & POPIA' },
  { id: 'pb-team', label: 'Team & rhythm' },
  { id: 'pb-measures', label: 'Success measures' },
  { id: 'pb-script', label: 'Demo script' },
]

const MODULES = [
  { icon: ClipboardCheck, name: 'Attendance & subsidy register', does: 'Taps Present, Absent or Late each morning', system: `Works out daily attendance, absence streaks and claimable subsidy days at R${SUBSIDY_RATE} per child per day`, plan: 'Starter' },
  { icon: Users, name: 'Children & parents', does: 'Captures each child, class and parent contact once', system: 'Gives every child a fee reference such as ECD-001 for EFT payments', plan: 'Starter' },
  { icon: ShieldCheck, name: 'Compliance tracker', does: 'Ticks off certificates, clearances and plans', system: 'Shows readiness for inspections and reminds before items expire', plan: 'Starter' },
  { icon: Landmark, name: 'Fees & bank reconciliation', does: 'Uploads the bank statement (CSV) weekly or monthly', system: 'Matches payments to children, updates balances, flags anything unclear', plan: 'Growth' },
  { icon: MessageCircle, name: 'WhatsApp reminders & receipts', does: 'Taps Remind or Approve', system: 'Sends personalised fee reminders, receipts and absence check-ins', plan: 'Growth' },
  { icon: Globe, name: 'Centre website & enrolment', does: 'Nothing: we build and run it', system: 'Public website with an enrolment form that drops enquiries straight into the portal', plan: 'Premium' },
]

const MONTH = [
  { icon: Sun, when: 'Every morning, 07:30', what: 'Mark the register', detail: 'About one minute per class on a phone. Attendance % and the subsidy count update immediately.' },
  { icon: MessageCircle, when: 'Every morning', what: 'Check the alerts', detail: 'Children absent 2+ days and overdue fees appear on the Overview. One tap sends a WhatsApp check-in or reminder.' },
  { icon: Landmark, when: 'Weekly (Fridays)', what: 'Import the bank statement', detail: 'Download a CSV from the banking app, drop it in, approve the matches, assign the few that need review. Parents get receipts.' },
  { icon: Inbox, when: 'As they arrive', what: 'Answer website enquiries', detail: 'Enrolment forms from the centre website land on the Overview. Reply on WhatsApp and book a visit.' },
  { icon: CalendarDays, when: '25th of the month', what: 'Send fee reminders', detail: '"Remind all parents" sends each unpaid family their own balance and EFT reference.' },
  { icon: FileText, when: 'Month-end', what: 'Submit the subsidy register', detail: 'Generate the monthly attendance register, print or export it, sign and submit to the district.' },
]

const MATCH_RULES = [
  ['Money out (bank fees, debits)', 'Ignored', 'Not a fee payment'],
  ['Reference contains a child code, e.g. "ECD-001"', 'Auto-matched', 'Strongest signal. We ask parents to always use the code.'],
  ['Reference contains a surname that only one child has', 'Auto-matched', 'e.g. "VAN DER MERWE FEES"'],
  ['Surname shared by two or more children (siblings)', 'Needs review', 'The child with an unpaid balance is suggested first'],
  ['No code or surname ("SCHOOL FEES", "CASH DEPOSIT")', 'Needs review', 'Principal assigns it with a search box'],
]

const DEMO_VS_LIVE = [
  ['Where data lives', 'In the browser only, fictional children', 'Secure cloud database, separate per centre, daily backups'],
  ['Login', 'None', 'Login per person with roles: principal, teacher, bookkeeper'],
  ['Attendance register', 'Works fully', 'Same, plus teacher phones, a history per day, and use with weak signal'],
  ['Subsidy report', 'Built from sample attendance', 'Built from real register days; format confirmed with each district'],
  ['Bank reconciliation', 'Sample statement and CSV upload work', 'Statement formats for the major SA banks, saved history, audit trail'],
  ['WhatsApp', 'Opens WhatsApp with the message ready (free), or Meta test number', 'B Digital business number, approved templates, opt-in records, delivery status'],
  ['Centre website', 'One sample site (Little Stars)', 'A site per centre on its own domain, enquiries into the portal'],
  ['Online payments', 'Not included', 'Optional later: pay-now links through a South African payment gateway'],
]

const PHASES = [
  { n: 0, name: 'Foundations', when: 'Dec 2026 · 2 weeks', items: ['Accounts, roles and login', 'Database and backups', 'Operator agreement and consent forms'], exit: 'A centre can log in and see an empty portal' },
  { n: 1, name: 'Register (Starter)', when: 'Jan 2027 · 4 weeks', items: ['Children, classes, parents', 'Daily register and alerts', 'Monthly subsidy report', 'Compliance tracker'], exit: '5 pilot centres use the register daily for 2 weeks' },
  { n: 2, name: 'Fees (Growth)', when: 'Feb 2027 · 4 weeks', items: ['Fee schedules and balances', 'Bank CSV import and matching', 'Receipts and parent statements'], exit: 'Pilot centres reconcile a full month in under 15 minutes' },
  { n: 3, name: 'WhatsApp live', when: 'Mar 2027 · 3 weeks', items: ['Meta business verification', 'Approved reminder and receipt templates', 'Opt-in tracking and delivery status'], exit: 'Reminders sent automatically for all pilot centres' },
  { n: 4, name: 'Websites (Premium)', when: 'Apr 2027 · 3 weeks', items: ['Website template per centre', 'Enrolment form into the portal', 'Domain and hosting set-up'], exit: 'First 3 centre websites live' },
  { n: 5, name: 'Scale', when: 'May 2027 onward', items: ['Multi-site groups', 'Finance pack for committees and funders', 'Optional online payments'], exit: 'Premium groups onboarded' },
]

const STACK = [
  ['Screens (front end)', 'React, Vite and Tailwind: the code behind this demo', 'Already built'],
  ['Hosting & releases', 'Netlify, deploying automatically from GitHub', 'Already running'],
  ['Server logic', 'Netlify Functions (e.g. the WhatsApp sender already in the demo)', 'Started'],
  ['Database', 'Managed PostgreSQL with daily backups', 'Phase 0'],
  ['Login', 'Email or phone login with roles', 'Phase 0'],
  ['WhatsApp', "Meta's WhatsApp Cloud API", 'Test mode ready; live in Phase 3'],
  ['File storage', 'Uploaded bank statements and documents, encrypted', 'Phase 2'],
]

const ONBOARDING = [
  ['Day 0', 'Sign up', 'Plan chosen, operator agreement signed, consent forms sent to parents.'],
  ['Day 1', 'We load the data', "We capture children, classes and fees from the centre's register, Excel or photos."],
  ['Day 2', 'Parents get their codes', 'Each family receives its EFT reference (ECD-###) and opts in to WhatsApp messages.'],
  ['Day 3', 'Training', '30-minute WhatsApp video call: register, alerts and the bank import.'],
  ['Days 4–6', 'First week live', 'Principal marks the register daily; we do the first bank import together.'],
  ['Day 7', 'Go-live check', 'Register used every day, first statement reconciled, questions answered.'],
  ['Day 30', 'Review', 'Month-end subsidy report done in the portal; trial converts to paid.'],
]

const POPIA = [
  ["Children's information needs a parent's consent", "POPIA treats children's personal information with extra care. Every enrolment collects a parent or guardian's consent."],
  ['The centre owns the data; we process it', 'The centre is the responsible party. B Digital acts as its operator under a written operator agreement.'],
  ['Collect only what is needed', 'Names, class, attendance, fees and parent contacts. No ID numbers unless the district requires them.'],
  ['WhatsApp needs an opt-in', 'Parents agree to receive reminders and receipts, and can stop them at any time. The opt-in is recorded.'],
  ['Access by role', 'Teachers see registers; only the principal and bookkeeper see fees and bank statements.'],
  ['If something goes wrong', 'Security incidents are reported to the centre and, where required, to the Information Regulator and affected parents.'],
]

const TEAM = [
  ['Sales', 'Finds centres, runs the 5-minute demo, starts the 30-day trial'],
  ['Onboarding', 'Loads data, trains the principal, does the first bank import'],
  ['Product & development', 'Builds each phase, releases weekly, fixes issues within 2 working days'],
  ['Support', 'WhatsApp helpdesk on school days, 07:00–17:00'],
]

const MEASURES = [
  ['Register used', 'On 4 of every 5 school days', 'Shows the habit has formed'],
  ['Fees reconciled', 'Within 7 days of a payment arriving', 'Shows the bank import is working'],
  ['Month-end report time', 'Under 10 minutes', 'The time saving we promise'],
  ['Subsidy report', 'Submitted on time every month', 'Money in the bank for the centre'],
  ['Trial to paid', '50% or more', 'Shows the product earns its price'],
  ['Centres leaving', 'Under 3% a month', 'Shows long-term value'],
]

const SCRIPT = [
  ['Overview', 'Press Reset Demo Data. "This is your morning at 7:30." Send one WhatsApp reminder.'],
  ['Register', 'Mark a child absent with "Sick", then open the monthly subsidy report and point to the claim value.'],
  ['Bank Recon', 'Load the sample statement, Approve all, then assign the cash deposit. Pause here: this is the moment.'],
  ['Overview again', 'Fees collected went up and the overdue list shrank.'],
  ['Website', 'Show the Little Stars website and submit an enrolment enquiry. It appears on the Overview.'],
  ['Plans', 'Recommend Growth and book the trial set-up there and then.'],
]

function Section({ id, icon: Icon, title, lead, children }) {
  return (
    <section id={id} className="scroll-mt-28">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-brand-600">
          <Icon size={20} />
        </span>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{title}</h2>
          {lead && <p className="mt-1 max-w-3xl text-slate-600">{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

function Table({ head, rows, firstBold = true }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              {head.map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r[0]} className="align-top">
                {r.map((c, i) => (
                  <td key={i} className={`px-4 py-3 ${i === 0 && firstBold ? 'font-semibold text-ink' : 'text-slate-600'}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export default function Playbook({ go }) {
  const [active, setActive] = useState(SECTIONS[0].id)
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    )
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl bg-brand-900 px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-600/40 blur-2xl" />
        <div className="absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative max-w-3xl">
          <Badge tone="amber">
            <BookOpen size={12} /> Playbook · version 1 · December 2026
          </Badge>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            How the ECD Portal works, <em className="text-amber-300">and how we build it live.</em>
          </h1>
          <p className="mt-3 text-blue-100">
            One guide for sales, onboarding and development: what each feature does, which parts of this demo are simulated, the build plan for the real
            product, and how we bring a centre on board in 7 days.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['6', 'modules'],
              ['5', 'build phases'],
              ['7 days', 'to onboard a centre'],
              ['~16 weeks', 'to the full product'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-white/10 px-4 py-3">
                <p className="text-xl font-extrabold">{v}</p>
                <p className="text-xs text-blue-100">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="no-print lg:sticky lg:top-32 lg:self-start" aria-label="Playbook sections">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0">
            {SECTIONS.map((s, i) => (
              <button
                key={s.id}
                onClick={() => jump(s.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-left text-sm font-medium transition lg:rounded-lg ${
                  active === s.id ? 'bg-brand-600 text-white lg:bg-blue-50 lg:text-brand-600' : 'bg-white text-slate-600 hover:bg-slate-100 lg:bg-transparent'
                }`}
              >
                <span className="mr-1.5 hidden text-slate-400 lg:inline">{i + 1}.</span>
                {s.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="min-w-0 space-y-14">
          <Section id="pb-overview" icon={Layers} title="1. The product at a glance" lead="Six modules, sold in three plans. The principal does a few taps; the system does the admin.">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {MODULES.map((m) => {
                const Icon = m.icon
                return (
                  <Card key={m.name} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-ink">
                          <Icon size={18} />
                        </span>
                        <h3 className="font-bold text-ink">{m.name}</h3>
                      </div>
                      <Badge tone={m.plan === 'Starter' ? 'slate' : m.plan === 'Growth' ? 'blue' : 'amber'}>{m.plan}</Badge>
                    </div>
                    <dl className="mt-3 space-y-1.5 text-sm">
                      <div>
                        <dt className="inline font-semibold text-ink">Principal: </dt>
                        <dd className="inline text-slate-600">{m.does}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-ink">System: </dt>
                        <dd className="inline text-slate-600">{m.system}</dd>
                      </div>
                    </dl>
                  </Card>
                )
              })}
            </div>
            <p className="mt-3 text-sm text-slate-500">
              Plans: Starter R1 000, Growth R1 750 and Premium R2 500 per centre per month.{' '}
              <button onClick={() => go('plans')} className="font-semibold text-brand-600 hover:underline">
                See Plans & Pricing
              </button>
            </p>
          </Section>

          <Section id="pb-month" icon={CalendarDays} title="2. A principal's month" lead="What using the portal looks like in a normal month. Most of it takes minutes.">
            <Card className="p-2 sm:p-4">
              <ol className="relative">
                {MONTH.map((m, i) => {
                  const Icon = m.icon
                  return (
                    <li key={m.what} className="relative flex gap-4 px-3 py-4">
                      {i < MONTH.length - 1 && <span className="absolute left-[30px] top-14 h-[calc(100%-2.5rem)] w-px bg-slate-200" />}
                      <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                        <Icon size={16} />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{m.when}</p>
                        <p className="font-bold text-ink">{m.what}</p>
                        <p className="text-sm text-slate-600">{m.detail}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </Card>
          </Section>

          <Section id="pb-rules" icon={Wrench} title="3. How each feature works" lead="The rules behind the screens. Sales should be able to explain these; developers build to them.">
            <div className="space-y-6">
              <Card className="p-5">
                <h3 className="font-bold text-ink">Attendance and subsidy</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                  <li>• Present and Late both count as attended. Today's % = attended ÷ children enrolled.</li>
                  <li>• A child absent 2 or more school days in a row appears as an alert, with a one-tap WhatsApp check-in.</li>
                  <li>
                    • Claimable subsidy = eligible children × days attended × R{SUBSIDY_RATE}. Eligibility is set per child and confirmed by the Provincial
                    Education Department.
                  </li>
                  <li>• The monthly register lists every child with days present, absent, attendance % and claim days, with signature lines.</li>
                </ul>
              </Card>

              <div>
                <h3 className="mb-2 font-bold text-ink">Bank matching rules (checked in this order)</h3>
                <Table head={['Bank line', 'Result', 'Notes']} rows={MATCH_RULES} />
                <p className="mt-2 text-sm text-slate-500">
                  Approving a match reduces the child's balance by the amount paid (part-payments leave the rest owing) and sends the parent a receipt.
                </p>
              </div>

              <div>
                <h3 className="mb-2 font-bold text-ink">WhatsApp: three levels</h3>
                <Table
                  head={['Level', 'How it sends', 'Cost', 'Status']}
                  rows={[
                    ['Click-to-chat', 'Opens WhatsApp with the message typed; the principal presses send', 'Free', 'Live in the demo now'],
                    ['API test', "Meta's free test number sends to up to 5 approved numbers", 'Free', 'Ready: needs Meta app details in Netlify'],
                    ['API live', 'Sends automatically from the B Digital business number using approved templates', 'About US$0.0095 per reminder or receipt to SA numbers', 'Phase 3'],
                  ]}
                />
              </div>

              <Card className="p-5">
                <h3 className="font-bold text-ink">Website enquiries</h3>
                <p className="mt-1 text-sm text-slate-600">
                  A parent fills in the enrolment form on the centre's website. The enquiry appears on the principal's Overview with the child's age group and
                  preferred start date, and a button to reply on WhatsApp.{' '}
                  <a href="#website" className="font-semibold text-brand-600 hover:underline">
                    Try it on the Little Stars website
                  </a>
                  .
                </p>
              </Card>
            </div>
          </Section>

          <Section id="pb-demo-vs-live" icon={Target} title="4. Demo vs live" lead="Be clear with clients about what is simulated today and what the live product does. Never promise the right-hand column before its phase ships.">
            <Table head={['Area', 'In this demo', 'Live product']} rows={DEMO_VS_LIVE} />
          </Section>

          <Section id="pb-build" icon={Rocket} title="5. Build plan" lead="Five phases, each released to pilot centres before the next starts. Dates are the proposed plan and move if a phase's exit test isn't met.">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {PHASES.map((p) => (
                <Card key={p.n} className={`flex flex-col p-5 ${p.n === 1 ? 'border-2 border-brand-600' : ''}`}>
                  <div className="flex items-center justify-between">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{p.n}</span>
                    <span className="text-xs font-semibold text-slate-500">{p.when}</span>
                  </div>
                  <h3 className="mt-3 font-bold text-ink">{p.name}</h3>
                  <ul className="mt-2 flex-1 space-y-1 text-sm text-slate-600">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-2">
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" /> {it}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <span className="font-semibold">Done when:</span> {p.exit}
                  </p>
                </Card>
              ))}
            </div>
          </Section>

          <Section id="pb-stack" icon={Layers} title="6. Technology" lead="We build on what this demo already runs on, so nothing here is thrown away.">
            <Table head={['Part', 'What we use', 'Status']} rows={STACK} />
          </Section>

          <Section id="pb-onboarding" icon={Users} title="7. Onboarding a centre in 7 days" lead="Done for the principal, not by the principal. This is what justifies the price.">
            <Card className="divide-y divide-slate-100">
              {ONBOARDING.map(([d, t, x]) => (
                <div key={d} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:gap-6">
                  <p className="w-24 shrink-0 text-sm font-bold text-brand-600">{d}</p>
                  <div>
                    <p className="font-semibold text-ink">{t}</p>
                    <p className="text-sm text-slate-600">{x}</p>
                  </div>
                </div>
              ))}
            </Card>
          </Section>

          <Section id="pb-popia" icon={Lock} title="8. Data and POPIA" lead="We handle children's and parents' information, so privacy is part of the product, not an afterthought.">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {POPIA.map(([t, x]) => (
                <Card key={t} className="p-5">
                  <p className="font-bold text-ink">{t}</p>
                  <p className="mt-1 text-sm text-slate-600">{x}</p>
                </Card>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">This is a summary for the team, not legal advice. Have the consent forms and operator agreement checked by a lawyer.</p>
          </Section>

          <Section id="pb-team" icon={Users} title="9. Team and weekly rhythm" lead="Who owns what once we are live.">
            <Table head={['Role', 'Responsible for']} rows={TEAM} />
            <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
              <li>
                • <b className="text-ink">Monday:</b> pipeline and onboarding review (30 min).
              </li>
              <li>
                • <b className="text-ink">Wednesday:</b> product release to pilot centres.
              </li>
              <li>
                • <b className="text-ink">Friday:</b> sales reports and support issues reviewed; next week's priorities set.
              </li>
            </ul>
          </Section>

          <Section id="pb-measures" icon={Target} title="10. How we know it's working" lead="Measured per centre, reviewed monthly.">
            <Table head={['Measure', 'Target', 'Why it matters']} rows={MEASURES} />
          </Section>

          <Section id="pb-script" icon={PlayCircle} title="11. The 5-minute demo" lead="Run it in this order. Turn on Test WhatsApp with your own number first if you want the client to see a real message arrive.">
            <Card className="divide-y divide-slate-100">
              {SCRIPT.map(([t, x], i) => (
                <div key={t} className="flex gap-4 px-5 py-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold text-ink">{i + 1}</span>
                  <div>
                    <p className="font-semibold text-ink">{t}</p>
                    <p className="text-sm text-slate-600">{x}</p>
                  </div>
                </div>
              ))}
            </Card>
            <button
              onClick={() => go('overview')}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Start the demo <ArrowRight size={16} />
            </button>
          </Section>
        </div>
      </div>
    </div>
  )
}
