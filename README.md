# MomNatal AI

**Antenatal care follow-up for pregnant women and primary health care clinics in Nigeria, with a browser-based VR training clinic.**

Built by **Ugwu Tochi Peace**, a Health Information Management professional in Enugu, Nigeria. Started 22 November 2026.

![MomNatal AI dashboard](screenshots/dashboard.png)

## The problem

Many pregnant women in Nigeria miss antenatal visits, tests and danger signs because nobody tracks or reminds them, and many primary health care staff have little time for hands-on training. As a health records professional, I have seen what happens when visits and results are not recorded or followed up.

## Who it helps

- **Pregnant women:** a simple page with their next visit date, what to bring and the danger signs, in English, Igbo or Nigerian Pidgin.
- **Records officers (HIM):** register mothers, keep the register complete, export it as CSV.
- **Midwives and nurses:** record visits, see danger-sign alerts, create referrals.
- **Doctors:** review high-risk mothers and close referrals with an outcome note.

## Features

- **EDD and gestational age** calculated from the last menstrual period (LMP + 280 days).
- **The 8 WHO antenatal contacts** scheduled at 12, 20, 26, 30, 34, 36, 38 and 40 weeks, with missed contacts flagged after a 7-day grace period.
- **Dashboard:** mothers due this week, missed visits, high-risk mothers, referrals open/closed, data-quality issues, and the share of mothers with 4+ and all 8 contacts.
- **Transparent risk rules:** blood pressure 140/90 or more, haemoglobin below 10 g/dL, or any danger sign (bleeding, severe headache, swelling of face/hands, fever, reduced baby movement, leaking fluid) turns the mother **RED** with "Refer now". Age under 18 or over 35, or a previous C-section, shows **AMBER**.
- **Referral flow:** sent, received, seen, closed. Only the doctor role closes a referral, with an outcome note.
- **Reminders to copy** in English, Igbo and Nigerian Pidgin (the Igbo and Pidgin drafts are marked for native-speaker review).
- **Mother's view** in English, Igbo or Pidgin.
- **Data-quality checks:** missing or invalid phone numbers, LGA, LMP, blood group and next-of-kin details.
- **Offline-first:** all data is saved on the device (browser storage), so the app keeps working without internet.
- **CSV register export** and 12 fictional demo mothers, with a "Reset demo" link.
- Every summary carries the line: *"AI support only. Not a diagnosis. Follow your clinician."*

![Mother record with risk alert and reminders](screenshots/mother-record-risk-reminders.png)

## AI helper

"Explain this record" writes a short, plain-language summary of a mother's record. If the browser offers the built-in on-device **Prompt API** (`window.LanguageModel`, available in some Chromium browsers), the summary is written on the device. Otherwise the app falls back to a clear rule-based summary built from the same risk rules. The app works fully with no AI at all.

## MomNatal VR Clinic

`momnatal-vr-clinic.html` is a low-poly antenatal clinic built with **A-Frame (WebXR)**. It has three training scenarios:

1. **First antenatal visit:** register the mother, take BP and weight, and answer an EDD quiz.
2. **Spot the danger sign:** BP 160/110 with headache and swelling, decide to refer now.
3. **Missed visit follow-up:** find the mother who missed her contact, reach her and rebook.

It keeps a score and works with touch, mouse or VR controllers; the VR button appears only on devices that support it.

## Architecture

```
momnatal-ai.html          Core app: single static page, plain HTML, CSS and JavaScript (no build step)
momnatal-vr-clinic.html   VR training clinic (A-Frame 1.5.0 loaded from cdnjs)
src/lib/anc.ts            Core antenatal rules as pure TypeScript functions (EDD, gestation, contact dates, missed contacts, risk)
src/lib/anc.test.ts       Vitest unit tests for those rules (18 tests)
sample-anc-register.csv   Example of the CSV register export (fictional demo data)
screenshots/              App screenshots
docs/DEMO_SCRIPT.md       Walkthrough script
LICENSE                   Apache-2.0
```

Data flow: registration and visit entries are stored in the browser's `localStorage`. Risk level, missed contacts and dashboard figures are recalculated from that data every time a screen is drawn. Nothing is sent to a server.

## Tech stack

- HTML, CSS and vanilla JavaScript (mobile-first, offline-first, no framework, no build step)
- Browser `localStorage` for on-device storage
- Browser Prompt API (`LanguageModel`) for optional on-device AI summaries, with a rule-based fallback
- A-Frame 1.5.0 / WebXR for the VR clinic
- TypeScript and Vitest for the core rules and their unit tests
- Built with an AI coding assistant (Claude)

## Run locally

The app is two static files. Open `momnatal-ai.html` or `momnatal-vr-clinic.html` directly in a browser, or serve the folder:

```bash
npx serve .
```

Then open the address it prints (for example `http://localhost:3000/momnatal-ai.html`). The VR clinic loads A-Frame from the internet the first time.

## Run the tests

```bash
npm install
npm test
```

## Screenshots

| Mother's view (Igbo) | Referrals |
|---|---|
| ![Mother's view in Igbo](screenshots/mother-view-igbo.png) | ![Referral tracking](screenshots/referrals.png) |

## Safety and data

All demo data is fictional. MomNatal AI is decision support for health workers, not a diagnosis, and the clinical rules and translations should be reviewed by a clinician and native speakers before any real use.

## License

Apache-2.0. See [LICENSE](LICENSE).
