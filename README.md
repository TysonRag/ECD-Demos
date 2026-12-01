# B Digital ECD Portal — Sales Demo

An interactive demo of the B Digital ECD Portal (an initiative by Bereshith Academy) for South African Early Childhood Development centres. It runs entirely in the browser with fictional data, so it can be shown to a principal on a laptop or phone with no login.

## What's in the demo

| Tab | What to show |
| --- | --- |
| **Principal's Overview** | Today's attendance, fees collected vs expected, deposits waiting for review, subsidy readiness, overdue-fee WhatsApp reminders and children absent 2+ days |
| **Attendance & Subsidy** | 1-tap Present / Absent / Late register by class, notes ("Sick", "Transport delay"), and the monthly subsidy attendance report (print to PDF or export CSV) |
| **Bank Reconciliation** | Drag in a bank CSV or press **Load Sample FNB / Capitec Bank Statement**. Payments with a child code or unique surname match automatically; cash deposits and vague references are flagged for a 1-tap assignment |
| **Plans & Pricing** | The three monthly plans and the sponsored-centres option |

Press **Reset Demo Data** (top right) before every pitch. Data is kept in the browser's `localStorage` between visits.

## Suggested 5-minute pitch flow

1. **Overview**: "This is what you see at 7:30 every morning." Tap **Send WhatsApp Reminder** on one overdue parent.
2. **Register**: Mark a child absent, add the "Sick" note, watch the percentage change. Open the **monthly subsidy report** and show the claim value.
3. **Bank Recon** (the wow moment): **Load Sample Statement**, then **Approve all**. Assign the cash deposit to a child with the search box.
4. Go back to **Overview**: fees collected has gone up and the overdue list is shorter.
5. **Plans**: close on Growth (R1,750/month) with a 30-day free trial.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Deploy

`netlify.toml` is included: build command `npm run build`, publish directory `dist`. Connect this repository to the Netlify project and every push to `main` deploys.

## Stack

Vite, React 19, Tailwind CSS v4, lucide-react. No backend.
