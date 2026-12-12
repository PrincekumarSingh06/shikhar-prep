# Shikhar Prep

**Same dream. Better direction.**

Shikhar Prep is a mobile-first exam-preparation platform for **NEET UG**
aspirants in India (Physics, Chemistry, Biology) and **JEE Main / JEE
Advanced** aspirants (Maths). Its centrepiece is an **NCERT Reader** that
shows the official NCERT chapter PDF on the left and, on the right, the
previous-year questions (PYQs) asked from the exact paragraph you are
reading — with that paragraph **highlighted in amber inside the PDF itself**,
labelled with the exam it came from.

> All copy, icons and illustrations are original. NCERT PDFs are loaded
> directly from `ncert.nic.in` and are never copied, stored or re-hosted.
> Previous-year questions are real questions, briefly paraphrased, each with
> its exam/year and a source link.

---

## Table of contents

- [Features](#features)
- [The NCERT Reader in detail](#the-ncert-reader-in-detail)
- [Subjects and content](#subjects-and-content)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [How to run](#how-to-run)
- [Firebase sync](#firebase-sync)
- [Database](#database)
- [Roadmap](#roadmap)
- [Disclaimer](#disclaimer)
- [License](#license)

---

## Features

### NCERT Reader (the flagship)
- Pick a subject and chapter; the **official NCERT chapter PDF** renders
  inside the app on the left, and the chapter map + PYQs sit on the right.
- **Paragraph-level PYQ highlighting:** the exact paragraph a PYQ was asked
  from is highlighted in amber on the rendered page, with a small label such
  as `NEET UG 2024`. Tap a PYQ and the PDF jumps to and spotlights its
  highlight.
- **Two-way sync:** turn a PDF page and the right side marks “You are here”
  and lights up that page's PYQs; tap a section/PYQ (or scroll the right
  side) and the PDF follows. A “Sync both sides” toggle pauses auto-follow.
- Section-by-section chapter map with printed NCERT page numbers and a PYQ
  count badge per section; PYQs grouped in reading order.
- Works on phone WebViews (Android/iOS) where embedded PDF frames and
  third-party previewers fail — pages are rendered to canvas in-app.
- An **Open PDF** link to the original file on `ncert.nic.in` is always
  available, plus Retry if NCERT's server is having a bad day.

### Study tools
- **Resources library** — official NCERT chapter PDFs and official portals
  (NTA NEET, NTA JEE Main, JEE Advanced, MCC counselling), filterable by
  subject/chapter/type, with save-for-later.
- **Syllabus maps** — chapter/topic checklists per subject, including Maths
  for JEE Main & JEE Advanced as a full fourth subject.
- **Lectures** — each lecture opens the matching NCERT chapter in the Reader.
- **Timed PYQ mocks** — real previous-year questions with NEET-style marking
  (+4 / −1), a Maths Sprint for JEE, instant scoring, accuracy, weak-area
  detection and attempt history.
- **Exam calendar** — official portals and confirmed dates (e.g. JEE
  Advanced 2027, organised by IIT Delhi, exam on 23 May 2027).
- **College tracker** — real medical colleges (AIIMS New Delhi, MAMC Delhi,
  Madras Medical College, Grant Government Medical College Mumbai, BMCRI
  Bengaluru, KGMU Lucknow) with reported MBBS intakes, official-site links,
  an interactive map with a static fallback image, and a personal shortlist.
- **Community board** — post doubts and discussions by subject.
- **Student dashboard** — profile (name/email/target year/goal college),
  saved resources, shortlisted colleges, mock history and weak areas.
- **Admin panel** — add resources, questions, team members and
  announcements; view Firebase sync status and push the public catalog.
- **Three themes** (light, dark, midnight), responsive phone-first layout,
  keyboard-accessible controls, reduced-motion support.

## The NCERT Reader in detail

Phone WebViews have no built-in PDF plugin, so a plain `<iframe>` stays
blank, and hosted previewers (e.g. Google Docs viewer) proved unreliable on
students' phones. The Reader therefore renders the PDF itself:

1. **Fetch (server action `getNcertPdf`)** — the server downloads the
   official chapter file live from `ncert.nic.in` (allowlisted NCERT book
   codes only: `kebo1`, `lebo1`, `keph1/2`, `leph1/2`, `kech1/2`, `lech1/2`,
   `kemh1`, `lemh1/2`). NCERT's server throttles single connections to a
   trickle, so the chapter is downloaded in **parallel byte-range chunks**
   and reassembled, then validated (`%PDF` header). Bytes are returned
   transiently and kept only in a small in-memory cache (max 8 chapters,
   6 hours) — never written to disk or the database, never re-hosted.
2. **Text extraction (server, `unpdf`/PDF.js)** — each page's text lines are
   extracted with positions and returned alongside the bytes, so the client
   knows where every line sits on the page.
3. **Render (client, PDF.js canvas)** — pages render in-app with a pager;
   the client paints the amber highlight and exam label over the paragraph
   each PYQ came from. Matching uses short verbatim anchor phrases checked
   against the official chapter PDFs, with keyword and section-heading
   fallbacks for chapters whose text layer is garbled.
4. **Sync** — one shared reading position drives both panes: page turns
   update the right side (“Reading NCERT p.X · n PYQs from this page”),
   and tapping/scrolling the right side moves the PDF. Echo suppression
   prevents feedback loops; far jumps remount the viewer at the target page.

The PYQ index currently covers **53 real previous-year questions across 14
indexed chapters** (Biology 11 Ch. 8/10/14, Biology 12 Ch. 4/5, Physics 11
Ch. 6, Physics 12 Ch. 3/10, Chemistry 11 Ch. 4, Chemistry 12 Ch. 7/8,
Maths 12 Ch. 3/7/13), each anchored to NCERT section + paragraph and
printed page where verified. Chapters not yet indexed show an honest empty
state with jumps to indexed chapters — no invented questions.

## Subjects and content

| Subject | Exam | Notes |
| --- | --- | --- |
| Biology | NEET UG | Class 11 & 12 NCERT, highest weightage |
| Physics | NEET UG | Class 11 & 12 NCERT |
| Chemistry | NEET UG | Physical, Organic, Inorganic |
| Maths | JEE Main / JEE Advanced | Full subject: syllabus, resources, lectures, PYQ mocks, calendar |

Content rules the project follows:

- **Original only** — no copied text, images, logos, icons or code from
  existing websites; fresh copy and original illustrations.
- **Real data, no dummies** — official NCERT PDFs, real PYQs with
  exam/year/source, real colleges with official links. Anything unverified
  is labelled or left out, never guessed.
- **Verify officially** — seat intakes are reported figures; students are
  told in-app to confirm against the current MCC/state counselling seat
  matrix before choice filling.

## Tech stack

- **React 19 + TypeScript** client, **Tailwind CSS v4**, Poppins/Inter.
- **Typed server actions** (`server/src/actions.ts`) — the only
  client↔server boundary; requests/responses validated with **Zod**.
- **Drizzle ORM + SQLite** for structured state; SQL migrations in
  `drizzle/`.
- **PDF.js** for in-app PDF rendering; **`unpdf`** server-side for text-line
  extraction used by the PYQ highlighter.
- **TanStack Query** for server state; **Recharts** for dashboard charts.
- **Firebase Realtime Database** (REST API, no extra SDK dependency) for the
  owner's synced copy of public data — see [Firebase sync](#firebase-sync).
- **Bun** as package manager/runtime.
- Built and hosted as a **Muse Spaces** TypeScript web artifact
  (`@hatch/space-sdk` is provided by that runtime — see
  [How to run](#how-to-run)).

## Project structure

```
shikhar-prep/
├── client/
│   ├── index.html              # entry page + meta/OG tags
│   ├── build.mjs               # client bundle (SDK-owned config)
│   └── src/
│       ├── App.tsx             # the whole UI: home, reader shell, resources,
│       │                       #   syllabus, lectures, mocks, calendar,
│       │                       #   colleges, community, dashboard, admin
│       ├── data.ts             # syllabus, NCERT chapter catalogue, PYQ index
│       │                       #   (53 PYQs anchored to section/paragraph)
│       ├── ncert-pdf.tsx       # in-app PDF renderer + PYQ highlight overlay
│       ├── firebase.ts         # Firebase RTDB sync (config placeholders here)
│       ├── api.ts              # typed RPC client for server actions
│       ├── theme.css           # design tokens, 3 themes, animations
│       ├── main.tsx            # React root
│       └── assets/             # hero illustration + map fallback (see its README)
├── server/
│   └── src/
│       ├── actions.ts          # server actions: getNcertPdf, catalog seed,
│       │                       #   state, saves, shortlist, attempts, profile,
│       │                       #   community, contact, admin
│       └── schema.ts           # Drizzle schema (profiles, resources,
│                               #   questions, mock_attempts, colleges, …)
├── drizzle/                    # SQL migrations + journal
├── package.json
├── space.json                  # Muse Spaces artifact metadata
└── README.md
```

## How to run

Shikhar Prep is built for the **Muse Spaces** runtime, which provides
`@hatch/space-sdk` (typed actions, database, PDF viewer, bundling) and hosts
the app. That SDK is intentionally **not** in `package.json` here — it is
supplied by the runtime, so a plain `bun install` outside Muse will not
resolve it.

To work on the code:

```bash
bun install          # installs the public dependencies
bun run typecheck    # tsc --noEmit for client and server
```

Notes for running it elsewhere:

- `client/src/assets/hero-peak.webp` and `india-colleges-map.png` are binary
  images not included in this snapshot — see `client/src/assets/README.md`.
- Fill in your own Firebase web config in `client/src/firebase.ts`
  (placeholders are committed; real keys never are).
- The NCERT Reader needs a server that can reach `ncert.nic.in`; chapter
  PDFs are fetched live per open and are never stored.

## Firebase sync

The live deployment syncs public data to the owner's Firebase project
**`memories-prince`**, kept fully separate from that project's other apps
under the **`shikharPrep/`** namespace in the Realtime Database:

```
shikharPrep/
├── connection          # heartbeat / connection record
├── catalog/            # resources, questions, colleges, team,
│                       #   announcements, meta (Admin → Sync catalog)
├── announcements
├── communityPosts
└── mockAttempts        # anonymous score summaries only
```

- Only public/catalog data syncs. **Profile emails and passwords never
  sync** (passwords are never stored anywhere).
- The app database remains the source of truth; Firebase is the owner's
  synced copy. Connection status and live record counts show in the footer
  and Admin → Firebase.
- Sign-in is currently a local demo profile. Switching to Firebase
  Authentication needs a Web app registered in the Firebase Console plus
  Email/Password enabled, after which the database rules should be tightened
  to authenticated-only (the Admin panel shows the rules to apply).
- **No API keys, secrets or user data are committed in this repository.**
  `client/src/firebase.ts` contains placeholders — use your own project
  config.

## Database

SQLite via Drizzle (`server/src/schema.ts`, migrations in `drizzle/`):

| Table | Purpose |
| --- | --- |
| `profiles` | student profile (name, email, target year, goal college) |
| `resources` | NCERT PDFs + official portals |
| `questions` | PYQ bank for mocks |
| `mock_attempts` | scores, accuracy, weak areas, time used |
| `colleges` | real colleges, seats, coordinates |
| `shortlists` / `saved_resources` | student bookmarks |
| `announcements`, `team_members`, `community_posts`, `contact_messages` | content & community |

The real catalog (official NCERT resources, PYQs, colleges, announcements)
is seeded once by `seedRealCatalog` / `ensureSeed`; student data is never
rewritten on read.

## Roadmap

- [ ] Register a Firebase Web app, enable Email/Password sign-in, tighten
      Realtime Database rules to authenticated-only.
- [ ] Expand the PYQ paragraph index beyond the first 14 chapters toward the
      full Class 11 & 12 NCERT set.
- [ ] More PYQs per chapter, re-checked against official NTA papers.
- [ ] Shikhar Prep Pro founding offer (paid tier) with web payments.
- [ ] Android app wrapping the same content and Reader.
- [ ] Spaced-repetition revision queue from mock weak areas.

## Disclaimer

Shikhar Prep is an independent study aid, not affiliated with NCERT, NTA,
IIT Delhi, MCC or any college listed. Exam dates, patterns, cut-offs, seat
intakes and counselling rules change — **always verify against the official
sources** before making decisions:

- NEET UG: <https://neet.nta.nic.in/>
- JEE Main: <https://jeemain.nta.nic.in/>
- JEE Advanced: <https://jeeadv.ac.in/>
- MCC counselling & seat matrix: <https://mcc.nic.in/>
- NCERT textbooks: <https://ncert.nic.in/textbook.php>

NCERT textbooks are © NCERT; chapter PDFs are loaded from NCERT's site for
personal study and are not redistributed by this project.

## License

No open-source license has been chosen yet — all rights reserved by the
project owner. NCERT content remains © NCERT and previous-year questions
remain the property of their respective exam bodies.
