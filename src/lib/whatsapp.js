// WhatsApp delivery for the demo.
// 1. API mode: when the site's /api/whatsapp function is configured, messages are sent automatically
//    through Meta's WhatsApp Cloud API to the test number.
// 2. Click-to-chat mode: otherwise, WhatsApp opens with the message typed out, ready to send (free).
// 3. Simulated: no test number set, so only the on-screen toast is shown.

export const normaliseSA = (s) => {
  let d = String(s || '').replace(/\D/g, '')
  if (d.startsWith('0') && d.length === 10) d = `27${d.slice(1)}`
  return d
}

export const isValidNumber = (s) => /^\d{10,15}$/.test(normaliseSA(s))

export const formatNumber = (s) => {
  const d = normaliseSA(s)
  if (d.startsWith('27') && d.length === 11) return `+27 ${d.slice(2, 4)} ${d.slice(4, 7)} ${d.slice(7)}`
  return d ? `+${d}` : ''
}

let statusPromise = null
let apiStatus = { live: false, allowed: [], checked: false }
export function getApiStatus() {
  if (!statusPromise) {
    statusPromise = fetch('/api/whatsapp', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : { live: false }))
      .then((j) => ({ live: !!j.live, allowed: j.allowed || [], checked: true }))
      .catch(() => ({ live: false, allowed: [], checked: true }))
      .then((st) => (apiStatus = st))
  }
  return statusPromise
}

export const waLink = (number, text) => `https://wa.me/${normaliseSA(number)}?text=${encodeURIComponent(text)}`

/**
 * Deliver one message to the demo test number.
 * Returns { mode: 'api' | 'link' | 'simulated', ok, error? }
 */
export function deliver({ number, text, kind, params }) {
  if (!isValidNumber(number)) return Promise.resolve({ mode: 'simulated', ok: true })
  if (!apiStatus.live) {
    // Opened synchronously inside the click so pop-up blockers allow it.
    const w = window.open(waLink(number, text), '_blank')
    if (w) w.opener = null
    return Promise.resolve({ mode: 'link', ok: true, blocked: !w })
  }
  return (async () => {
    try {
      const r = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ to: normaliseSA(number), kind, params }),
      })
      const j = await r.json().catch(() => ({}))
      if (r.ok && j.ok) return { mode: 'api', ok: true }
      return { mode: 'api', ok: false, error: j.error || `Send failed (${r.status})` }
    } catch {
      return { mode: 'api', ok: false, error: 'Could not reach the WhatsApp service.' }
    }
  })()
}
