// Demo data for "Little Stars ECD — Brackendowns". All people and numbers are fictional.

export const CENTRE = {
  name: 'Little Stars ECD',
  area: 'Brackendowns',
  regNo: 'ECD-GP-0427',
  registration: 'Silver (Bana Pele)',
  principal: 'Mrs Nomsa Sithole',
}

export const CLASSES = [
  { id: 'toddlers', name: 'Toddlers', ages: '1–2 yrs', fee: 1800, color: 'bg-sky-100 text-sky-800' },
  { id: 'prer', name: 'Pre-Grade R', ages: '3–4 yrs', fee: 1500, color: 'bg-violet-100 text-violet-800' },
  { id: 'grader', name: 'Grade R', ages: '5–6 yrs', fee: 1200, color: 'bg-amber-100 text-amber-800' },
]

export const SUBSIDY_RATE = 24 // Rand per eligible child per day (national ECD subsidy rate, 2025/26)
export const MONTH_LABEL = 'November 2026'
export const MONTH_KEY = '2026-11'

// School days in November 2026 (weekdays)
export const SCHOOL_DAYS = (() => {
  const days = []
  for (let d = 1; d <= 30; d++) {
    const dt = new Date(2026, 10, d)
    const wd = dt.getDay()
    if (wd !== 0 && wd !== 6) days.push(d)
  }
  return days
})()

// [code, first, last, class, parent, paid, subsidyEligible, absentDaysInMonth, todayStatus, absentStreak, note]
const RAW = [
  ['ECD-001', 'Amahle', 'Ndlovu', 'toddlers', 'Sibusiso Ndlovu', false, true, 2, 'present', 0, ''],
  ['ECD-002', 'Lwazi', 'Dube', 'toddlers', 'Precious Dube', true, true, 1, 'present', 0, ''],
  ['ECD-003', 'Mia', 'Botha', 'toddlers', 'Carla Botha', true, false, 0, 'present', 0, ''],
  ['ECD-004', 'Lethabo', 'Maseko', 'toddlers', 'Kgomotso Maseko', true, true, 3, 'present', 0, ''],
  ['ECD-005', 'Naledi', 'Mahlangu', 'toddlers', 'Thandiwe Mahlangu', true, true, 4, 'absent', 2, 'Sick'],
  ['ECD-006', 'Kiara', 'Naidoo', 'toddlers', 'Priya Naidoo', false, false, 1, 'present', 0, ''],
  ['ECD-007', 'Owethu', 'Cele', 'toddlers', 'Zanele Cele', true, true, 2, 'present', 0, ''],
  ['ECD-008', 'Ayanda', 'Mthembu', 'toddlers', 'Lindiwe Mthembu', true, true, 0, 'present', 0, ''],
  ['ECD-009', 'Karabo', 'Mabena', 'prer', 'Neo Mabena', true, true, 1, 'present', 0, ''],
  ['ECD-010', 'Thabo', 'Mokoena', 'prer', 'Lerato Mokoena', false, true, 2, 'present', 0, ''],
  ['ECD-011', 'Ava', 'Pretorius', 'prer', 'Jolene Pretorius', true, false, 0, 'present', 0, ''],
  ['ECD-012', 'Zinhle', 'Khumalo', 'prer', 'Busisiwe Khumalo', false, true, 1, 'late', 0, 'Transport delay'],
  ['ECD-013', 'Sipho', 'Dlamini', 'prer', 'Themba Dlamini', true, true, 5, 'absent', 3, 'Sick'],
  ['ECD-014', 'Onalerona', 'Tau', 'prer', 'Mpho Tau', true, true, 0, 'present', 0, ''],
  ['ECD-015', 'Lerato', 'Molefe', 'prer', 'Palesa Molefe', false, true, 2, 'present', 0, ''],
  ['ECD-016', 'Yusuf', 'Patel', 'prer', 'Fatima Patel', true, false, 1, 'present', 0, ''],
  ['ECD-017', 'Iminathi', 'Zwane', 'prer', 'Nomvula Zwane', true, true, 0, 'present', 0, ''],
  ['ECD-018', 'Ethan', 'Naidoo', 'grader', 'Priya Naidoo', true, false, 0, 'present', 0, ''],
  ['ECD-019', 'Refilwe', 'Nkosi', 'grader', 'Dineo Nkosi', true, true, 1, 'present', 0, ''],
  ['ECD-020', 'Liam', 'van der Merwe', 'grader', 'Annelie van der Merwe', false, false, 0, 'present', 0, ''],
  ['ECD-021', 'Khanyisile', 'Shabalala', 'grader', 'Ntombi Shabalala', true, true, 2, 'present', 0, ''],
  ['ECD-022', 'Tumi', 'Radebe', 'grader', 'Kabelo Radebe', true, true, 1, 'present', 0, ''],
  ['ECD-023', 'Chloé', 'Smith', 'grader', 'Megan Smith', true, false, 0, 'present', 0, ''],
  ['ECD-024', 'Bongani', 'Zulu', 'grader', 'Sizwe Zulu', false, true, 3, 'present', 0, ''],
  ['ECD-025', 'Neo', 'Mashaba', 'grader', 'Kamogelo Mashaba', true, true, 1, 'present', 0, ''],
]

const feeFor = (cls) => CLASSES.find((c) => c.id === cls).fee

export function buildSeed() {
  const children = RAW.map(([code, first, last, cls, parent, paid, subsidy, absentDays, status, streak, note], i) => ({
    id: code,
    code,
    first,
    last,
    name: `${first} ${last}`,
    classId: cls,
    parent,
    phone: `082 555 ${String(1000 + i * 37).slice(-4)}`,
    fee: feeFor(cls),
    balance: paid ? 0 : feeFor(cls),
    subsidyEligible: subsidy,
    absentDays,
    absentStreak: streak,
  }))
  const attendance = Object.fromEntries(RAW.map((r) => [r[0], { status: r[8], note: r[10] }]))
  return {
    version: 3,
    children,
    attendance,
    statement: null, // loaded bank lines
    receipts: [],
    remindersSent: {},
  }
}

// Sample bank statement (FNB / Capitec style CSV)
export const SAMPLE_STATEMENT_CSV = `Date,Description,Amount,Balance
2026-11-28,FNB EFT REF: ECD-001 NDLOVU,1800.00,41250.00
2026-11-28,CAPITEC IMMEDIATE PMT ECD-010 MOKOENA,1500.00,42750.00
2026-11-29,ABSA DIGITAL PMT ECD-012 KHUMALO NOV,1500.00,44250.00
2026-11-30,FNB APP PAYMENT VAN DER MERWE FEES,1200.00,45450.00
2026-11-30,CAPITEC PMT SCHOOL FEES,1500.00,46950.00
2026-11-30,CASH DEPOSIT JOHANNESBURG,1200.00,48150.00
2026-12-01,NEDBANK EFT NAIDOO NOV FEES,1800.00,49950.00
2026-12-01,#MONTHLY ACCOUNT FEE,-69.00,49881.00`

export const COMPLIANCE = [
  { item: 'Partial care registration certificate', done: true, weight: 12 },
  { item: 'ECD programme registration (Silver)', done: true, weight: 12 },
  { item: 'Municipal health & zoning clearance', done: true, weight: 12 },
  { item: 'Staff police clearances & Form 30 checks', done: true, weight: 12 },
  { item: 'Daily attendance register up to date', done: true, weight: 10 },
  { item: 'Menu plan & nutrition records', done: true, weight: 10 },
  { item: 'Emergency & evacuation plan', done: true, weight: 10 },
  { item: 'First-aid trained staff on site', done: true, weight: 10 },
  { item: 'Fire extinguisher service (due 15 Dec)', done: false, weight: 2 },
  { item: 'Monthly subsidy claim submitted', done: true, weight: 10 },
]
