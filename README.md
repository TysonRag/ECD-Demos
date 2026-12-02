# B Digital ECD Portal — Sales Demo

An interactive demo of the B Digital ECD Portal (an initiative by Bereshith Academy) for South African Early Childhood Development centres. It runs entirely in the browser with fictional data, so it can be shown to a principal on a laptop or phone with no login.

## What's in the demo

| Tab | What to show |
| --- | --- |
| **Principal's Overview** | Today's attendance, fees collected vs expected, deposits waiting for review, subsidy readiness, overdue-fee WhatsApp reminders and children absent 2+ days |
| **Attendance & Subsidy** | 1-tap Present / Absent / Late register by class, notes ("Sick", "Transport delay"), and the monthly subsidy attendance report (print to PDF or export CSV) |
| **Bank Reconciliation** | Drag in a bank CSV or press **Load Sample FNB / Capitec Bank Statement**. Payments with a child code or unique surname match automatically; cash deposits and vague references are flagged for a 1-tap assignment |
| **Plans & Pricing** | The three monthly plans and the sponsored-centres option |
| **Playbook** (`#playbook`) | How the portal works, demo vs live, the build plan, onboarding, POPIA, team rhythm and the demo script |
| **Website demo** (`#website`) | A full sample website for Little Stars. Its enrolment form sends enquiries to the portal Overview |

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

## WhatsApp test (send the demo's messages to your own phone)

Click **Test WhatsApp** in the header and enter your number. The number is stored only in that browser.

**Click-to-chat mode (default, free).** *Send WhatsApp Reminder*, *Check in with parent* and *Approve & Receipt* open WhatsApp with the real message already typed and addressed to your number. You press send. No account or setup needed.

**Automatic mode (WhatsApp Business API).** When the environment variables below are set in Netlify, the same buttons send the message automatically through Meta's WhatsApp Cloud API, using `netlify/functions/whatsapp.mts` (`/api/whatsapp`).

1. Go to developers.facebook.com → **Create app** → type **Business** → add the **WhatsApp** product.
2. In **WhatsApp → API Setup**, Meta gives you a free test sender number. Under **To**, add your own WhatsApp number and enter the code Meta sends you.
3. Copy the **Phone number ID** and the **temporary access token** (lasts about 24 hours; create a System User token for a permanent one).
4. In Netlify → **Project configuration → Environment variables**, add (scope: Functions):

| Variable | Value |
| --- | --- |
| `WHATSAPP_TOKEN` | the access token (mark as secret) |
| `WHATSAPP_PHONE_NUMBER_ID` | the Phone number ID |
| `WHATSAPP_ALLOWED_TO` | your number, e.g. `27821234567` (comma-separate up to 5) |

5. Redeploy (Deploys → Trigger deploy). The WhatsApp panel in the demo will show **Automatic sending on**.

With Meta's test number you can only send approved templates, so the message you receive is Meta's `hello_world` template. To send the real reminder wording, create and get approval for two Utility templates in WhatsApp Manager (for example `fee_reminder` with body variables {{1}} parent, {{2}} child, {{3}} amount, {{4}} reference, and `payment_receipt` with {{1}} parent, {{2}} amount, {{3}} child, {{4}} balance), then set `WHATSAPP_TEMPLATE_REMINDER` and `WHATSAPP_TEMPLATE_RECEIPT` to their names.

Only numbers listed in `WHATSAPP_ALLOWED_TO` can receive messages from the public demo, and the endpoint is rate-limited.
