import { useEffect, useState } from 'react'
import { MessageCircle, Smartphone, Zap, Link2, CheckCircle2, Info } from 'lucide-react'
import { Modal, Button, Badge } from './ui'
import { formatNumber, getApiStatus, isValidNumber, normaliseSA, waLink } from '../lib/whatsapp'

export default function WhatsAppPanel({ open, onClose, number, setNumber }) {
  const [value, setValue] = useState(number || '')
  const [status, setStatus] = useState({ live: false, checked: false })
  useEffect(() => {
    if (open) {
      setValue(number || '')
      getApiStatus().then(setStatus)
    }
  }, [open, number])

  const valid = isValidNumber(value)
  const save = () => {
    setNumber(valid ? normaliseSA(value) : '')
    onClose()
  }
  const testText = 'Hi! This is a test message from the B Digital ECD Portal demo. Fee reminders and payment receipts will look like this.'

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Test WhatsApp on your own phone"
      subtitle="Enter your number to receive the demo's reminders and receipts for real"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          {number ? (
            <Button
              variant="ghost"
              onClick={() => {
                setNumber('')
                onClose()
              }}
            >
              Turn off test
            </Button>
          ) : (
            <span />
          )}
          <Button variant="whatsapp" onClick={save} disabled={!!value && !valid}>
            <CheckCircle2 size={16} /> {value ? 'Save my number' : 'Close'}
          </Button>
        </div>
      }
    >
      <label className="block text-sm font-semibold text-ink" htmlFor="wa-number">
        Your WhatsApp number
      </label>
      <div className="relative mt-1.5">
        <Smartphone size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id="wa-number"
          inputMode="tel"
          autoComplete="tel"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="082 123 4567"
          className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-base outline-none focus:border-[#25D366] focus:ring-2 focus:ring-emerald-100"
        />
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        {value && !valid ? 'Enter a full number, e.g. 082 123 4567 or +27 82 123 4567.' : valid ? `Messages go to ${formatNumber(value)}.` : 'Saved only in this browser. Never shared.'}
      </p>

      <div className="mt-5 rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">How messages are sent</p>
          {status.live ? (
            <Badge tone="green">
              <Zap size={12} /> Automatic sending on
            </Badge>
          ) : (
            <Badge tone="blue">
              <Link2 size={12} /> Click-to-chat
            </Badge>
          )}
        </div>
        {status.live ? (
          <p className="mt-2 text-sm text-slate-600">
            This site is connected to the WhatsApp Business API. Tapping <b>Send WhatsApp Reminder</b> or <b>Approve & Receipt</b> sends a real message to your
            number automatically. Only numbers on the site's approved test list can receive messages.
          </p>
        ) : (
          <p className="mt-2 text-sm text-slate-600">
            Tapping <b>Send WhatsApp Reminder</b> or <b>Approve & Receipt</b> opens WhatsApp with the real message already typed, addressed to your number.
            Press send in WhatsApp. This works on any phone or computer with WhatsApp and costs nothing.
          </p>
        )}
        <p className="mt-3 flex gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
          <Info size={14} className="mt-0.5 shrink-0" />
          In the demo, every message goes to your number instead of the fictional parents. Bulk actions send you one sample.
        </p>
      </div>

      {valid && !status.live && (
        <a
          href={waLink(value, testText)}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
        >
          <MessageCircle size={16} /> Send myself a test message now
        </a>
      )}
    </Modal>
  )
}
