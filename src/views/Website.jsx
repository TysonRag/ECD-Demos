import { useEffect, useState } from 'react'
import { ArrowLeft, Menu, X, MessageCircle, Clock, ShieldCheck, Utensils, Baby, Phone, Mail, MapPin, CheckCircle2, Heart, Sparkles, Users, ArrowRight } from 'lucide-react'
import { CENTRE, CLASSES } from '../data/seed'
import { rand } from '../lib/store'
import { useToast } from '../components/ui'
import { isValidNumber, waLink } from '../lib/whatsapp'

// Little Stars brand: sky blue, sunshine yellow, coral, leaf green, deep ink.
const C = { sky: '#2E9BE6', sun: '#FFC83D', coral: '#FF6F59', leaf: '#3DB66E', ink: '#1D2B4F', cream: '#FFF9EC' }
const DISPLAY = { fontFamily: '"Baloo 2", "Nunito", ui-rounded, system-ui, sans-serif' }

function useFont() {
  useEffect(() => {
    if (document.getElementById('ls-font')) return
    const l = document.createElement('link')
    l.id = 'ls-font'
    l.rel = 'stylesheet'
    l.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Nunito:wght@400;600;700&display=swap'
    document.head.appendChild(l)
  }, [])
}

function Star({ size = 24, color = C.sun, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill={color} stroke="#E8A800" strokeWidth=".8" strokeLinejoin="round" />
    </svg>
  )
}

function HeroArt() {
  return (
    <svg viewBox="0 0 560 440" className="h-full w-full" role="img" aria-label="Illustration of the Little Stars schoolhouse with building blocks under a smiling sun">
      <defs>
        <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#DFF1FF" />
          <stop offset="1" stopColor="#F6FBFF" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="560" height="440" rx="36" fill="url(#ls-sky)" />
      {/* sun */}
      <g transform="translate(450 90)">
        {[...Array(12)].map((_, i) => (
          <rect key={i} x="-4" y="-66" width="8" height="20" rx="4" fill={C.sun} transform={`rotate(${i * 30})`} />
        ))}
        <circle r="40" fill={C.sun} />
        <circle cx="-13" cy="-6" r="4" fill={C.ink} />
        <circle cx="13" cy="-6" r="4" fill={C.ink} />
        <path d="M-14 10 Q0 24 14 10" stroke={C.ink} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      {/* clouds */}
      <g fill="#fff">
        <ellipse cx="110" cy="80" rx="46" ry="22" />
        <ellipse cx="146" cy="70" rx="34" ry="24" />
        <ellipse cx="300" cy="120" rx="38" ry="17" />
        <ellipse cx="328" cy="110" rx="26" ry="18" />
      </g>
      {/* hills */}
      <path d="M0 330 Q140 260 290 320 T560 300 V440 H0z" fill="#9BE0B0" />
      <path d="M0 370 Q160 320 320 360 T560 350 V440 H0z" fill={C.leaf} />
      {/* schoolhouse */}
      <g transform="translate(170 190)">
        <rect x="0" y="60" width="200" height="130" rx="10" fill="#fff" />
        <path d="M-16 70 L100 -6 L216 70z" fill={C.coral} />
        <rect x="80" y="110" width="44" height="80" rx="8" fill={C.sky} />
        <circle cx="114" cy="152" r="3.5" fill={C.sun} />
        <rect x="22" y="92" width="40" height="36" rx="6" fill="#CFEAFF" stroke={C.sky} strokeWidth="4" />
        <rect x="140" y="92" width="40" height="36" rx="6" fill="#CFEAFF" stroke={C.sky} strokeWidth="4" />
        <circle cx="100" cy="40" r="18" fill="#fff" />
        <path d="M100 27l3.6 7.4 8.1 1-6 5.6 1.6 8L100 45l-7.3 4 1.6-8-6-5.6 8.1-1z" fill={C.sun} />
      </g>
      {/* blocks */}
      <g transform="translate(40 300)" fontFamily="Baloo 2, Nunito, sans-serif" fontWeight="800" fontSize="34" textAnchor="middle">
        <rect x="0" y="0" width="54" height="54" rx="8" fill={C.coral} />
        <text x="27" y="40" fill="#fff">A</text>
        <rect x="60" y="0" width="54" height="54" rx="8" fill={C.sky} />
        <text x="87" y="40" fill="#fff">B</text>
        <rect x="30" y="-58" width="54" height="54" rx="8" fill={C.sun} />
        <text x="57" y="-18" fill={C.ink}>C</text>
      </g>
      {/* ball */}
      <g transform="translate(470 360)">
        <circle r="28" fill="#fff" />
        <path d="M-28 0a28 28 0 0 1 56 0z" fill={C.coral} />
        <path d="M0 -28a28 28 0 0 1 0 56z" fill={C.sky} opacity=".85" />
      </g>
      {/* stars */}
      <g fill={C.sun}>
        <path d="M60 170l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" />
        <path d="M380 40l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
        <path d="M520 220l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
      </g>
    </svg>
  )
}

function Tile({ bg, label, children }) {
  return (
    <figure className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="aspect-[4/3]" style={{ background: bg }}>
        <svg viewBox="0 0 200 150" className="h-full w-full" aria-hidden="true">
          {children}
        </svg>
      </div>
      <figcaption className="px-4 py-3 text-sm font-semibold" style={{ color: C.ink }}>
        {label}
      </figcaption>
    </figure>
  )
}

const DAY = [
  ['06:30', 'Warm welcome & breakfast'],
  ['08:00', 'Morning ring: songs, weather and news'],
  ['08:30', 'Learning through play: numbers, letters, shapes'],
  ['10:00', 'Fruit snack and outdoor play'],
  ['11:30', 'Hot, healthy lunch'],
  ['12:30', 'Nap or quiet time'],
  ['14:00', 'Art, music and stories'],
  ['15:00', 'Afternoon snack'],
  ['15:30', 'Aftercare and home time (until 17:30)'],
]

const PROGRAMME_INFO = {
  toddlers: { blurb: 'Gentle routines, lots of cuddles and first words. We help little ones feel safe, settle and explore.', focus: ['Language and songs', 'Movement and sensory play', 'Potty-training support'], color: C.sky },
  prer: { blurb: 'Curious minds building friendships, independence and early numbers and letters through play.', focus: ['Early maths and phonics', 'Creative art and music', 'Social skills and sharing'], color: C.coral },
  grader: { blurb: 'A full CAPS-aligned Grade R year that gets children confident and ready for Grade 1.', focus: ['Reading and writing readiness', 'Problem-solving and maths', 'School-readiness assessment'], color: C.leaf },
}

const MONTHS = ['January 2027', 'February 2027', 'March 2027', 'April 2027', 'Later in 2027']

export default function Website({ state, setState, waNumber, back }) {
  useFont()
  const toast = useToast()
  const [menu, setMenu] = useState(false)
  const [sent, setSent] = useState(null)
  const [form, setForm] = useState({ child: '', dob: '', programme: 'prer', start: MONTHS[0], parent: '', phone: '', message: '', consent: false })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const go = (id) => {
    setMenu(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const whatsapp = () => {
    const text = `Hi ${CENTRE.name}! I'd like to find out about enrolling my child and book a visit.`
    if (isValidNumber(waNumber)) {
      const w = window.open(waLink(waNumber, text), '_blank')
      if (w) w.opener = null
      toast("WhatsApp opened. On the live site, this chats with the centre's own number.", 'whatsapp', 'WhatsApp us')
    } else {
      toast("On the live site this opens a WhatsApp chat with the centre. Turn on Test WhatsApp in the portal to try it with your number.", 'whatsapp', 'WhatsApp us')
    }
  }

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!form.child.trim()) err.child = "Please add your child's name"
    if (!form.dob) err.dob = 'Please add a date of birth'
    if (!form.parent.trim()) err.parent = 'Please add your name'
    if (!/^\+?\d[\d\s]{8,14}$/.test(form.phone.trim())) err.phone = 'Please add a valid phone number'
    if (!form.consent) err.consent = 'Please agree so we can contact you'
    setErrors(err)
    if (Object.keys(err).length) return
    const enquiry = { id: `E${Date.now()}`, at: new Date().toISOString(), ...form, programmeName: CLASSES.find((c) => c.id === form.programme).name }
    setState((st) => ({ ...st, enquiries: [enquiry, ...(st.enquiries || [])] }))
    setSent(enquiry)
    toast(`New enrolment enquiry for ${form.child} is now on the principal's Overview.`, 'success', 'Enquiry sent to the portal')
  }

  const field = 'w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-base outline-none transition focus:border-[#2E9BE6]'
  const nav = [
    ['ls-about', 'About'],
    ['ls-programmes', 'Programmes'],
    ['ls-day', 'Our day'],
    ['ls-fees', 'Fees'],
    ['ls-contact', 'Contact'],
  ]

  return (
    <div style={{ fontFamily: '"Nunito", ui-sans-serif, system-ui, sans-serif', color: C.ink, background: C.cream }} className="min-h-screen">
      {/* Demo bar */}
      <div className="sticky top-0 z-50 flex items-center justify-between gap-3 bg-slate-900 px-4 py-2 text-xs text-white sm:text-sm">
        <button onClick={back} className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20">
          <ArrowLeft size={14} /> Back to the portal
        </button>
        <p className="hidden text-slate-300 md:block">
          Sample website built by <b className="text-white">B Digital ECD</b> · Little Stars is a fictional centre
        </p>
        <a href="#playbook" className="rounded-lg px-3 py-1.5 font-semibold text-amber-300 hover:bg-white/10">
          Playbook
        </a>
      </div>

      {/* Site header */}
      <header className="sticky top-[44px] z-40 border-b border-black/5 bg-[#FFF9EC]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: C.sky }}>
              <Star size={28} />
            </span>
            <span className="text-left leading-none">
              <span className="block text-2xl font-extrabold" style={{ ...DISPLAY, color: C.ink }}>
                Little Stars
              </span>
              <span className="block text-xs font-semibold text-slate-500">Early Learning Centre · {CENTRE.area}</span>
            </span>
          </button>
          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            {nav.map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className="rounded-full px-3 py-2 text-[15px] font-semibold hover:bg-white">
                {l}
              </button>
            ))}
          </nav>
          <button
            onClick={() => go('ls-enrol')}
            className="ml-auto hidden rounded-full px-5 py-2.5 text-[15px] font-bold text-white shadow-md transition hover:-translate-y-0.5 sm:inline-flex lg:ml-2"
            style={{ background: C.coral }}
          >
            Enrol now
          </button>
          <button onClick={() => setMenu((m) => !m)} className="ml-auto rounded-xl p-2 hover:bg-white sm:ml-0 lg:hidden" aria-label="Menu">
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        {menu && (
          <div className="border-t border-black/5 px-5 pb-4 lg:hidden">
            {[...nav, ['ls-enrol', 'Enrol now']].map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className="block w-full rounded-xl px-3 py-3 text-left text-base font-semibold hover:bg-white">
                {l}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 pb-12 pt-10 lg:grid-cols-2 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-bold shadow-sm" style={{ color: C.leaf }}>
            <ShieldCheck size={16} /> Registered ECD programme · Enrolling for 2027
          </span>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.02] sm:text-6xl" style={DISPLAY}>
            Where little stars <span style={{ color: C.sky }}>learn to shine.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            A warm, play-based early learning centre in {CENTRE.area}, Alberton, for children aged 1 to 6. Small classes, caring teachers, healthy meals
            and a Grade R year that gets them ready for big school.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => go('ls-enrol')} className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-lg font-bold text-white shadow-lg transition hover:-translate-y-0.5" style={{ background: C.coral }}>
              Book a visit <ArrowRight size={20} />
            </button>
            <button onClick={whatsapp} className="inline-flex items-center justify-center gap-2 rounded-full border-2 bg-white px-7 py-4 text-lg font-bold transition hover:-translate-y-0.5" style={{ borderColor: '#25D366', color: '#128C4B' }}>
              <MessageCircle size={20} /> WhatsApp us
            </button>
          </div>
        </div>
        <div className="aspect-[56/44] w-full">
          <HeroArt />
        </div>
      </section>

      {/* Facts */}
      <section style={{ background: C.ink }} className="text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-8 lg:grid-cols-4">
          {[
            [Baby, 'Ages 1 to 6', 'Toddlers to Grade R'],
            [Clock, '06:30 – 17:30', 'Monday to Friday'],
            [Utensils, '3 healthy meals', 'Breakfast, lunch, snacks'],
            [ShieldCheck, 'Registered', `Programme no. ${CENTRE.regNo}`],
          ].map(([Icon, t, s]) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style={{ background: 'rgba(255,200,61,.15)', color: C.sun }}>
                <Icon size={22} />
              </span>
              <div>
                <p className="text-lg font-extrabold" style={DISPLAY}>
                  {t}
                </p>
                <p className="text-sm text-slate-300">{s}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="ls-about" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16">
        <div className="max-w-2xl">
          <p className="font-bold" style={{ color: C.coral }}>
            About us
          </p>
          <h2 className="mt-1 text-4xl font-extrabold leading-tight" style={DISPLAY}>
            A second home, full of play and learning
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Led by {CENTRE.principal}, Little Stars gives every child a safe, loving place to grow. We follow the National Curriculum Framework for
            children from birth to four and the CAPS Grade R curriculum, so learning happens naturally through play.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            [Sparkles, 'Learning through play', 'Blocks, paint, sand, stories and songs: every activity builds language, numbers and confidence.', C.sun],
            [ShieldCheck, 'Safe and registered', 'A registered ECD programme with first-aid trained staff, police-cleared teachers and a secure gate.', C.leaf],
            [Heart, 'Parents in the loop', 'Daily WhatsApp updates, online fee statements and instant payment receipts. No lost paper notes.', C.coral],
          ].map(([Icon, t, x, col]) => (
            <div key={t} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: `${col}22`, color: col === C.sun ? '#B57F00' : col }}>
                <Icon size={24} />
              </span>
              <h3 className="mt-4 text-xl font-extrabold" style={DISPLAY}>
                {t}
              </h3>
              <p className="mt-1 text-slate-600">{x}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Programmes */}
      <section id="ls-programmes" className="scroll-mt-32 bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <p className="font-bold" style={{ color: C.sky }}>
            Programmes
          </p>
          <h2 className="mt-1 text-4xl font-extrabold" style={DISPLAY}>
            A class for every age
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {CLASSES.map((c) => {
              const info = PROGRAMME_INFO[c.id]
              return (
                <div key={c.id} className="flex flex-col overflow-hidden rounded-3xl ring-1 ring-black/5" style={{ background: C.cream }}>
                  <div className="px-6 pb-5 pt-6" style={{ background: info.color }}>
                    <p className="text-sm font-bold text-white/80">{c.ages}</p>
                    <h3 className="text-3xl font-extrabold text-white" style={DISPLAY}>
                      {c.name}
                    </h3>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-slate-600">{info.blurb}</p>
                    <ul className="mt-4 flex-1 space-y-2">
                      {info.focus.map((f) => (
                        <li key={f} className="flex gap-2 font-semibold">
                          <CheckCircle2 size={19} className="mt-0.5 shrink-0" style={{ color: info.color }} /> {f}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 text-sm text-slate-500">
                      From <span className="text-2xl font-extrabold" style={{ ...DISPLAY, color: C.ink }}>{rand(c.fee)}</span> / month
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Day */}
      <section id="ls-day" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="font-bold" style={{ color: C.leaf }}>
              Our day
            </p>
            <h2 className="mt-1 text-4xl font-extrabold" style={DISPLAY}>
              A day at Little Stars
            </h2>
            <p className="mt-3 text-lg text-slate-600">Children thrive on routine. Here's what a normal day looks like for our Pre-Grade R class.</p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <Tile bg="#FFE9A8" label="Painting day">
                <circle cx="70" cy="70" r="34" fill={C.coral} />
                <circle cx="120" cy="60" r="26" fill={C.sky} />
                <circle cx="110" cy="100" r="22" fill={C.leaf} />
                <rect x="140" y="20" width="10" height="70" rx="5" fill="#8B5E3C" transform="rotate(25 145 55)" />
              </Tile>
              <Tile bg="#D6F3DF" label="Garden club">
                <rect x="0" y="110" width="200" height="40" fill="#8B5E3C" />
                {[40, 90, 140].map((x) => (
                  <g key={x}>
                    <rect x={x - 2} y="70" width="4" height="40" fill={C.leaf} />
                    <circle cx={x} cy="62" r="14" fill={x === 90 ? C.sun : C.coral} />
                    <circle cx={x} cy="62" r="5" fill="#fff" />
                  </g>
                ))}
              </Tile>
              <Tile bg="#DFF1FF" label="Story time">
                <path d="M40 40 h55 v80 h-55z" fill="#fff" stroke={C.sky} strokeWidth="4" />
                <path d="M105 40 h55 v80 h-55z" fill="#fff" stroke={C.sky} strokeWidth="4" />
                <path d="M95 40 v80 M105 40 v80" stroke={C.ink} strokeWidth="4" />
                {[58, 72, 86].map((y) => (
                  <g key={y}>
                    <rect x="50" y={y} width="36" height="5" rx="2.5" fill="#B9DDF7" />
                    <rect x="115" y={y} width="36" height="5" rx="2.5" fill="#B9DDF7" />
                  </g>
                ))}
              </Tile>
              <Tile bg="#FFE1DA" label="Music and movement">
                <circle cx="70" cy="100" r="16" fill={C.ink} />
                <rect x="82" y="40" width="6" height="62" fill={C.ink} />
                <circle cx="130" cy="90" r="16" fill={C.ink} />
                <rect x="142" y="30" width="6" height="62" fill={C.ink} />
                <rect x="82" y="30" width="66" height="12" fill={C.ink} transform="rotate(-8 115 36)" />
              </Tile>
            </div>
          </div>
          <ol className="relative space-y-1 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            {DAY.map(([t, x], i) => (
              <li key={t} className="flex items-center gap-4 rounded-2xl px-2 py-2.5 hover:bg-[#FFF9EC]">
                <span className="w-16 shrink-0 text-right text-lg font-extrabold" style={{ ...DISPLAY, color: [C.sky, C.coral, C.leaf][i % 3] }}>
                  {t}
                </span>
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: [C.sky, C.coral, C.leaf][i % 3] }} />
                <span className="font-semibold">{x}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Fees */}
      <section id="ls-fees" className="scroll-mt-32" style={{ background: C.sky }}>
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-16 text-white lg:grid-cols-2">
          <div>
            <p className="font-bold text-white/80">Fees for 2027</p>
            <h2 className="mt-1 text-4xl font-extrabold" style={DISPLAY}>
              Simple fees, no surprises
            </h2>
            <p className="mt-3 text-lg text-white/90">
              Fees include all meals, stationery and learning materials. Pay by EFT using your child's reference (for example ECD-001) and you'll get a
              WhatsApp receipt as soon as it arrives.
            </p>
            <ul className="mt-6 space-y-2 font-semibold">
              {['Once-off registration fee: R500', '10% sibling discount', 'Subsidised places available for qualifying families'].map((x) => (
                <li key={x} className="flex gap-2">
                  <Star size={20} /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-2 text-[#1D2B4F] shadow-xl">
            <table className="w-full text-left">
              <thead>
                <tr className="text-sm text-slate-500">
                  <th className="px-5 py-3 font-semibold">Class</th>
                  <th className="px-5 py-3 font-semibold">Ages</th>
                  <th className="px-5 py-3 text-right font-semibold">Per month</th>
                </tr>
              </thead>
              <tbody>
                {CLASSES.map((c) => (
                  <tr key={c.id} className="border-t border-slate-100">
                    <td className="px-5 py-4 text-lg font-extrabold" style={DISPLAY}>
                      {c.name}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{c.ages}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-xl font-extrabold" style={DISPLAY}>
                      {rand(c.fee)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-5 pb-4 pt-1 text-xs text-slate-500">Full day 06:30–17:30 including aftercare.</p>
          </div>
        </div>
      </section>

      {/* Enrol */}
      <section id="ls-enrol" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="font-bold" style={{ color: C.coral }}>
              Enrol
            </p>
            <h2 className="mt-1 text-4xl font-extrabold" style={DISPLAY}>
              Come and visit us
            </h2>
            <p className="mt-3 text-lg text-slate-600">Tell us a little about your child and we'll WhatsApp you within one working day to book a visit.</p>
            <ol className="mt-8 space-y-4">
              {['Send this form', 'We WhatsApp you to book a visit', 'Visit, meet the teachers and see the classes', 'Complete registration and start'].map((x, i) => (
                <li key={x} className="flex items-center gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg font-extrabold text-white" style={{ ...DISPLAY, background: [C.sky, C.coral, C.leaf, C.sun][i] }}>
                    {i + 1}
                  </span>
                  <span className="font-semibold">{x}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-lg ring-1 ring-black/5 sm:p-8">
            {sent ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full" style={{ background: '#E6F7EC', color: C.leaf }}>
                  <CheckCircle2 size={34} />
                </span>
                <h3 className="mt-4 text-3xl font-extrabold" style={DISPLAY}>
                  Thank you, {sent.parent.split(' ')[0]}!
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-slate-600">
                  We've received your enquiry for {sent.child}. {CENTRE.principal} will WhatsApp you within one working day.
                </p>
                <div className="mt-6 rounded-2xl border-2 border-dashed border-slate-200 p-4 text-left text-sm">
                  <p className="font-bold text-slate-500">Demo: what the principal sees</p>
                  <p className="mt-1 text-slate-600">This enquiry is now on the portal's Overview with a one-tap WhatsApp reply.</p>
                  <button onClick={back} className="mt-3 inline-flex items-center gap-1.5 font-bold" style={{ color: C.sky }}>
                    Open the principal's portal <ArrowRight size={16} />
                  </button>
                </div>
                <button
                  onClick={() => {
                    setSent(null)
                    setForm((f) => ({ ...f, child: '', dob: '', message: '', consent: false }))
                  }}
                  className="mt-5 text-sm font-semibold text-slate-500 underline"
                >
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="sm:col-span-1">
                  <span className="mb-1 block text-sm font-bold">Child's name</span>
                  <input className={field} value={form.child} onChange={set('child')} placeholder="e.g. Lwazi Dube" />
                  {errors.child && <span className="mt-1 block text-sm text-[#D9452E]">{errors.child}</span>}
                </label>
                <label>
                  <span className="mb-1 block text-sm font-bold">Date of birth</span>
                  <input type="date" className={field} value={form.dob} onChange={set('dob')} />
                  {errors.dob && <span className="mt-1 block text-sm text-[#D9452E]">{errors.dob}</span>}
                </label>
                <label>
                  <span className="mb-1 block text-sm font-bold">Programme</span>
                  <select className={field} value={form.programme} onChange={set('programme')}>
                    {CLASSES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.ages})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="mb-1 block text-sm font-bold">Preferred start</span>
                  <select className={field} value={form.start} onChange={set('start')}>
                    {MONTHS.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="mb-1 block text-sm font-bold">Your name</span>
                  <input className={field} value={form.parent} onChange={set('parent')} placeholder="Parent or guardian" autoComplete="name" />
                  {errors.parent && <span className="mt-1 block text-sm text-[#D9452E]">{errors.parent}</span>}
                </label>
                <label>
                  <span className="mb-1 block text-sm font-bold">WhatsApp number</span>
                  <input className={field} value={form.phone} onChange={set('phone')} placeholder="082 123 4567" inputMode="tel" autoComplete="tel" />
                  {errors.phone && <span className="mt-1 block text-sm text-[#D9452E]">{errors.phone}</span>}
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1 block text-sm font-bold">
                    Anything we should know? <span className="font-normal text-slate-400">(optional)</span>
                  </span>
                  <textarea className={`${field} min-h-24`} value={form.message} onChange={set('message')} placeholder="Allergies, special needs, questions…" />
                </label>
                <label className="flex items-start gap-3 sm:col-span-2">
                  <input type="checkbox" checked={form.consent} onChange={set('consent')} className="mt-1 h-5 w-5 accent-[#2E9BE6]" />
                  <span className="text-sm text-slate-600">
                    I agree that {CENTRE.name} may use these details to contact me about enrolment, including on WhatsApp, as set out in its privacy notice.
                    {errors.consent && <span className="mt-1 block text-[#D9452E]">{errors.consent}</span>}
                  </span>
                </label>
                <button type="submit" className="rounded-full py-4 text-lg font-bold text-white shadow-md transition hover:-translate-y-0.5 sm:col-span-2" style={{ background: C.coral }}>
                  Send enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="ls-contact" className="scroll-mt-32 bg-white py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 lg:grid-cols-2">
          <div>
            <p className="font-bold" style={{ color: C.leaf }}>
              Contact
            </p>
            <h2 className="mt-1 text-4xl font-extrabold" style={DISPLAY}>
              Find us in {CENTRE.area}
            </h2>
            <ul className="mt-6 space-y-4 text-lg">
              {[
                [MapPin, '12 Twinkle Street, Brackendowns, Alberton'],
                [Phone, '011 555 0123'],
                [Mail, 'hello@littlestars.example'],
                [Clock, 'Monday to Friday, 06:30 – 17:30'],
                [Users, `Principal: ${CENTRE.principal}`],
              ].map(([Icon, x]) => (
                <li key={x} className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" style={{ background: C.cream, color: C.sky }}>
                    <Icon size={20} />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-400">Sample details for a fictional centre.</p>
          </div>
          <div className="relative min-h-72 overflow-hidden rounded-3xl" style={{ background: '#E8F4EA' }} aria-label="Illustrated map">
            <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="400" height="300" fill="#E8F4EA" />
              <path d="M0 120 H400" stroke="#fff" strokeWidth="22" />
              <path d="M150 0 V300" stroke="#fff" strokeWidth="18" />
              <path d="M0 250 Q200 200 400 260" stroke="#fff" strokeWidth="14" fill="none" />
              <rect x="20" y="20" width="100" height="70" rx="10" fill="#CFE8D4" />
              <rect x="190" y="150" width="90" height="60" rx="10" fill="#CFE8D4" />
              <rect x="300" y="20" width="80" height="70" rx="10" fill="#CFE8D4" />
              <circle cx="330" cy="200" r="34" fill="#B5E0F5" />
            </svg>
            <div className="absolute left-[48%] top-[30%] -translate-x-1/2 -translate-y-full">
              <div className="rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg">Little Stars</div>
              <div className="mx-auto mt-1 grid h-10 w-10 place-items-center rounded-full shadow-lg" style={{ background: C.coral }}>
                <Star size={22} color="#fff" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: C.ink }} className="text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Star size={26} />
            <span className="text-xl font-extrabold" style={DISPLAY}>
              Little Stars ECD
            </span>
          </div>
          <p className="text-sm text-slate-300">
            Registered ECD programme {CENTRE.regNo} · Privacy notice (POPIA) · Website by <b className="text-white">B Digital ECD</b>
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <button
        onClick={whatsapp}
        className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full text-white shadow-xl transition hover:scale-105"
        style={{ background: '#25D366' }}
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={26} />
      </button>
    </div>
  )
}
