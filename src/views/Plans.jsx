import { Check, Star, HeartHandshake, MessageCircle } from 'lucide-react'
import { Card, Badge, Button, useToast } from '../components/ui'
import { rand } from '../lib/store'

export const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    tag: 'Register & compliance',
    price: 1000,
    limit: 'Up to 60 children · 2 users',
    blurb: 'For centres moving off paper registers and getting subsidy-ready.',
    features: [
      '1-tap daily attendance register',
      'Monthly subsidy attendance report (PDF & CSV)',
      'Child, parent & emergency contact records',
      'Compliance checklist & document reminders',
      'Fee list with manual payment capture',
      'WhatsApp & email support',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    tag: 'Smart fees',
    price: 1750,
    limit: 'Up to 150 children · 5 users',
    blurb: 'For centres that need to collect fees on time and see the money clearly.',
    popular: true,
    features: [
      'Everything in Starter',
      'Bank statement reconciliation (all major SA banks)',
      'WhatsApp fee reminders & payment receipts',
      'Principal dashboard & parent statements',
      'Absence follow-up alerts',
      'Free onboarding: we load your children & fees',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    tag: 'Complete centre',
    price: 2500,
    limit: 'Unlimited children · up to 3 sites',
    blurb: 'For established and multi-site centres that want a full digital front office.',
    features: [
      'Everything in Growth',
      'Branded website with online enrolment form, hosted & maintained',
      'Multi-centre switching & combined reports',
      'Monthly finance pack for committee or funders',
      'Staff records & leave tracking',
      'Priority support & quarterly compliance check-in',
    ],
  },
]

export default function Plans() {
  const toast = useToast()
  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <Badge tone="blue">Simple monthly pricing · cancel anytime</Badge>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Less admin. <em className="text-brand-600">More time with children.</em>
        </h1>
        <p className="mt-2 text-slate-500">
          Every plan includes free training, South African support and POPIA-aware data handling. Pay annually and get 2 months free.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PLANS.map((p) => (
          <Card
            key={p.id}
            className={`relative flex flex-col p-6 ${p.popular ? 'border-2 border-brand-600 shadow-lg shadow-brand-600/10 lg:-translate-y-2' : ''}`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                <Star size={12} className="fill-white" /> Most popular
              </span>
            )}
            <p className="text-sm font-semibold text-brand-600">{p.tag}</p>
            <h2 className="text-xl font-extrabold text-ink">{p.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{p.blurb}</p>
            <div className="mt-5 flex items-end gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-ink">{rand(p.price)}</span>
              <span className="pb-1 text-slate-500">/ month</span>
            </div>
            <p className="text-xs text-slate-500">
              or {rand(p.price * 10)} / year · {p.limit}
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2 text-sm text-slate-700">
                  <Check size={17} className="mt-0.5 shrink-0 text-emerald-600" /> {f}
                </li>
              ))}
            </ul>
            {p.id === 'premium' && (
              <a href="#website" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                See a sample centre website →
              </a>
            )}
            <Button
              variant={p.popular ? 'primary' : 'outline'}
              className="mt-6 w-full"
              onClick={() => toast(`A B Digital consultant will WhatsApp you to set up the ${p.name} plan.`, 'whatsapp', 'Request received')}
            >
              Start 30-day free trial
            </Button>
          </Card>
        ))}
      </div>

      <Card className="flex flex-col gap-4 bg-gradient-to-br from-amber-50 to-white p-6 sm:flex-row sm:items-center">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
          <HeartHandshake size={24} />
        </span>
        <div className="flex-1">
          <h3 className="font-bold text-ink">Sponsored centres programme</h3>
          <p className="text-sm text-slate-600">
            Community and subsidised centres can get Starter funded by a corporate or CSI sponsor at a reduced rate of R750 per centre. Sponsors receive a quarterly impact
            report: centres supported, children reached and attendance trends.
          </p>
        </div>
        <Button variant="amber" onClick={() => toast('Thank you! Our partnerships team will be in touch.', 'success', 'Sponsorship enquiry sent')}>
          <MessageCircle size={16} /> Ask about sponsorship
        </Button>
      </Card>

      <p className="text-center text-xs text-slate-400">
        Prices per centre per month. Premium includes a once-off R2 500 website setup, waived on annual plans. Prices exclude VAT where applicable.
      </p>
    </div>
  )
}
