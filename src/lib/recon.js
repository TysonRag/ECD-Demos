// Bank statement parsing and matching for ECD fee reconciliation.

function splitCsvLine(line) {
  const out = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') {
      if (q && line[i + 1] === '"') {
        cur += '"'
        i++
      } else q = !q
    } else if ((c === ',' || c === ';') && !q) {
      out.push(cur.trim())
      cur = ''
    } else cur += c
  }
  out.push(cur.trim())
  return out
}

const toNumber = (v) => {
  if (v == null) return NaN
  const s = String(v).replace(/[R\s]/g, '').replace(/,(\d{2})$/, '.$1').replace(/,/g, '')
  return Number(s)
}

// Accepts common SA bank exports: Date, Description, Amount (+ optional Balance).
// Also handles separate Debit/Credit columns.
export function parseStatement(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (!lines.length) return []
  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase())
  const idx = (...names) => header.findIndex((h) => names.some((n) => h.includes(n)))
  let di = idx('date')
  let desc = idx('description', 'reference', 'narrative', 'details')
  let amt = idx('amount')
  const cr = idx('credit')
  const dr = idx('debit')
  let start = 1
  if (di === -1 && desc === -1) {
    // no header row: assume Date, Description, Amount
    di = 0
    desc = 1
    amt = 2
    start = 0
  }
  const rows = []
  for (let i = start; i < lines.length; i++) {
    const c = splitCsvLine(lines[i])
    let amount = amt >= 0 ? toNumber(c[amt]) : NaN
    if (Number.isNaN(amount) && (cr >= 0 || dr >= 0)) {
      const credit = toNumber(c[cr]) || 0
      const debit = toNumber(c[dr]) || 0
      amount = credit - Math.abs(debit)
    }
    if (Number.isNaN(amount)) continue
    rows.push({
      id: `L${i}`,
      date: c[di] || '',
      description: (c[desc] || '').toUpperCase(),
      amount,
    })
  }
  return rows
}

const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

// Returns rows with { status: 'matched' | 'review' | 'ignored', childId?, reason }
export function matchStatement(rows, children) {
  return rows.map((r) => {
    if (r.amount <= 0) {
      return { ...r, status: 'ignored', reason: 'Bank charge / debit — not a fee payment' }
    }
    const text = norm(r.description)

    const code = text.match(/ECD\s?(\d{3})/)
    if (code) {
      const child = children.find((c) => c.code === `ECD-${code[1]}`)
      if (child) {
        return { ...r, status: 'matched', childId: child.id, reason: `Child code ${child.code} in reference` }
      }
    }

    const bySurname = children.filter((c) => {
      const ln = norm(c.last)
      return new RegExp(`(^| )${ln}( |$)`).test(text)
    })
    const unpaidBySurname = bySurname.filter((c) => c.balance > 0)
    if (bySurname.length === 1) {
      return { ...r, status: 'matched', childId: bySurname[0].id, reason: `Parent surname "${bySurname[0].last}" in reference` }
    }
    if (bySurname.length > 1) {
      return {
        ...r,
        status: 'review',
        suggestedId: unpaidBySurname[0]?.id,
        reason: `${bySurname.length} children with surname ${bySurname[0].last} — confirm which one`,
      }
    }
    const generic = /SCHOOL FEES|FEES|CASH DEPOSIT|DEPOSIT/.test(text)
    return {
      ...r,
      status: 'review',
      reason: generic ? 'No child code or surname in reference' : 'Unrecognised payment',
    }
  })
}
