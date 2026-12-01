import type { Config } from '@netlify/functions'

// Sends real WhatsApp messages through Meta's WhatsApp Cloud API for the demo.
//
// Environment variables (Netlify > Project configuration > Environment variables, scope: Functions):
//   WHATSAPP_TOKEN                Meta access token (temporary or system-user token)      [secret]
//   WHATSAPP_PHONE_NUMBER_ID      Phone number ID of the sending number (Meta's test number works)
//   WHATSAPP_ALLOWED_TO           Comma-separated numbers allowed to receive demo messages,
//                                 international format without + (e.g. 27821234567)
//   WHATSAPP_TEMPLATE_REMINDER    Approved template for fee reminders (default: hello_world)
//   WHATSAPP_TEMPLATE_RECEIPT     Approved template for payment receipts (default: hello_world)
//   WHATSAPP_TEMPLATE_LANG        Template language code (default: en_US)
//
// GET  /api/whatsapp  -> { live: boolean, allowed: string[] (masked) }
// POST /api/whatsapp  -> body { to, kind: 'reminder' | 'receipt' | 'checkin', params: string[] }

const GRAPH_VERSION = 'v23.0'

const digits = (s: unknown) => String(s ?? '').replace(/\D/g, '')

const normalise = (s: unknown) => {
  let d = digits(s)
  if (d.startsWith('0') && d.length === 10) d = `27${d.slice(1)}` // South African local format
  return d
}

const mask = (n: string) => (n.length > 4 ? `${'•'.repeat(n.length - 4)}${n.slice(-4)}` : n)

function settings() {
  const token = Netlify.env.get('WHATSAPP_TOKEN') ?? ''
  const phoneId = Netlify.env.get('WHATSAPP_PHONE_NUMBER_ID') ?? ''
  const allowed = (Netlify.env.get('WHATSAPP_ALLOWED_TO') ?? '')
    .split(',')
    .map(normalise)
    .filter(Boolean)
  return {
    token,
    phoneId,
    allowed,
    lang: Netlify.env.get('WHATSAPP_TEMPLATE_LANG') || 'en_US',
    templates: {
      reminder: Netlify.env.get('WHATSAPP_TEMPLATE_REMINDER') || 'hello_world',
      receipt: Netlify.env.get('WHATSAPP_TEMPLATE_RECEIPT') || 'hello_world',
      checkin: Netlify.env.get('WHATSAPP_TEMPLATE_REMINDER') || 'hello_world',
    } as Record<string, string>,
  }
}

export default async (req: Request) => {
  const s = settings()
  const live = Boolean(s.token && s.phoneId && s.allowed.length)

  if (req.method === 'GET') {
    return Response.json({ live, allowed: s.allowed.map(mask) })
  }

  if (!live) {
    return Response.json({ ok: false, error: 'WhatsApp API is not configured on this site.' }, { status: 503 })
  }

  let body: { to?: string; kind?: string; params?: unknown[] }
  try {
    body = await req.json()
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON body.' }, { status: 400 })
  }

  const to = normalise(body.to)
  if (!s.allowed.includes(to)) {
    // The demo is public, so only pre-approved test numbers can receive messages.
    return Response.json({ ok: false, error: 'This number is not on the demo allow-list.' }, { status: 403 })
  }

  const kind = ['reminder', 'receipt', 'checkin'].includes(String(body.kind)) ? String(body.kind) : 'reminder'
  const templateName = s.templates[kind]
  const template: Record<string, unknown> = { name: templateName, language: { code: s.lang } }

  // Custom templates take the message details as body parameters; hello_world takes none.
  const params = Array.isArray(body.params) ? body.params.slice(0, 6).map((p) => String(p).slice(0, 200)) : []
  if (templateName !== 'hello_world' && params.length) {
    template.components = [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text })) }]
  }

  const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${s.phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${s.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'template', template }),
  })
  const data = (await res.json().catch(() => ({}))) as {
    messages?: { id: string }[]
    error?: { message?: string; code?: number }
  }

  if (!res.ok) {
    return Response.json(
      { ok: false, error: data.error?.message ?? `WhatsApp API error (${res.status})`, code: data.error?.code },
      { status: 502 },
    )
  }
  return Response.json({ ok: true, id: data.messages?.[0]?.id, template: templateName })
}

export const config: Config = {
  path: '/api/whatsapp',
  method: ['GET', 'POST'],
  rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 10 },
}
