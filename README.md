# NIKHIL PAHARIA — LIFE OS

> **"Design Your Life. Build Your Future. Own Your Freedom."**

A private, offline-first, mobile-first Progressive Web App (PWA) built exclusively for **Nikhil Paharia** (Assam, India) to manage education, full-stack web dev & freelancing, personal finance (INR ₹), fitness & self-defence, YouTube creation, travel & life goals, and daily-to-yearly reviews — with **zero subscriptions, zero paid APIs, and zero mandatory cloud dependency**.

---

## Core Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (custom design tokens `#1266F1`, `#38A1FF`, `#0B1F4D`, `#F7F9FC` + full Dark Mode)
- **Lucide Icons**
- **Dexie.js + IndexedDB** (30+ local reactive tables, zero external database needed)
- **Recharts** (live analytics computed strictly from your own data)
- **vite-plugin-pwa + Workbox Service Worker** (full offline precaching & standalone Android installation)

---

## Honest Data

A new install holds only real information: your profile, goals, tasks, habits, subjects, exam dates and the exercise list. Marks, money, clients, weight and other records start empty and fill up as you log them.

If you ran an older build that showed sample clients and income, open **Settings → Reset to Starting Data** (export a backup first).

---

## Modules Included

1. **Command Centre (Home Dashboard)** — Greeting, date, Today's Big 3, Most Important Task (MIT), daily progress ring, financial snapshot (INR), Chemistry readiness, weekly productivity chart, upcoming events, active goals, quick actions.
2. **Task Management** — Single central task database with Today, Upcoming, Overdue, Completed, By Category, All views, MIT/Big 3 pins, goal & project links.
3. **Goals Tracker** — Priorities aligned with Education, Career & Dev, Fitness, YouTube, Finance, and Travel & Life.
4. **Education (B.Sc Chemistry 4th Sem)** — Semesters, subjects, unit-wise syllabus tracker (`GREEN` Strong / `YELLOW` Needs Revision / `RED` Weak), revision counter, live study timer & logs, PYQs, study notes, practical records, exam timetable, mock test marks & study-hours chart.
5. **Skills & Business HQ** — Real practical achievement skill tracker (no fake percentages), learning roadmap, projects & portfolio manager, Freelancing CRM (leads → active clients), quotations & invoices in INR with one-tap **"Mark Paid & Sync to Finance"**.
6. **Finance Manager (INR ₹)** — Income, expenses, savings, 6-month analytics chart, category expense donut, monthly budgets with overspend warnings, financial goals (including ₹1 Crore milestone), Net Worth tracker (Assets vs Liabilities), and Business Profit view.
7. **Health, Fitness & openGym** — Integrated **DuarteSantos8/openGym** starter routines (CC-BY-4.0: Bodyweight at Home, PPL, Upper/Lower, 5×5, Full Body, Dumbbells, Resistance Bands, Travel/Hotel), 45-exercise catalogue with step-by-step form guides, **Live Workout Player** (W/N/D/F sets, automatic rest timer with Android vibration, volume & Epley 1RM), interactive **MIT MuscleMap** front/back 7-day heat map, automatic PR leaderboard, Strong/Hevy/FitNotes CSV import, self-defence logs, weight & body measurements + trend chart, nutrition/water/sleep logs, fitness goals.
8. **YouTube & Content Studio** — Pipeline (`Idea → Published`), editing & thumbnail checklists, research & full script editor, content calendar, published video metrics, channel subscriber growth chart.
9. **Life & Freedom** — Travel bucket list, travel expenses (INR), books & learning resources with takeaways, long-term dreams & life achievements.
10. **Daily Log & Reviews** — Daily, Weekly, Monthly, Quarterly & Yearly reflections with all 5 core prompts + Decision Journal.
11. **Settings, Security & Backup** — Editable profile, theme switcher (Light / Dark / System), salted SHA-256 **PIN Lock**, full **JSON Export & Import** (replace or merge), optional future cloud-sync adapter (`src/db/syncAdapter.ts`), and double-confirmed Delete All Data.

---

## Step-by-Step Guide (Run, Build, Host Free & Install on Android)

### 1. Run Locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually `http://localhost:5173`).

### 2. Build the Production Version
```bash
npm run build
npm run preview
```
This compiles TypeScript, bundles React/Dexie/Recharts into `dist/`, and generates the Service Worker (`sw.js`) and Web App Manifest (`manifest.webmanifest`).

### 3. Host for FREE (HTTPS Required for Android PWA Install)

#### Option A: Cloudflare Pages (Recommended — fastest & free forever)
1. Push this folder to a **private** GitHub repository (since it is your personal app).
2. Log in to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your repository and configure:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**. You will get a free HTTPS URL (`https://your-app.pages.dev`).
   - *Tip*: Your personal data is NEVER stored on Cloudflare's servers — it lives solely in IndexedDB on your Android phone.

#### Option B: GitHub Pages (Free)
1. Because `vite.config.ts` already sets `base: './'`, the built `dist/` folder works on any subpath!
2. In your GitHub repo → **Settings → Pages → Source: GitHub Actions**, add a standard Vite deploy workflow that runs `npm ci && npm run build` and deploys `./dist`.

### 4. Open on Your Android Phone
1. Open **Google Chrome** on your Android smartphone.
2. Navigate to your free HTTPS URL (e.g., `https://nikhil-life-os.pages.dev`).

### 5. Install Using "Add to Home Screen" (Free — No Play Store!)
1. In Chrome on Android, tap the **⋮ (three dots)** menu in the top-right corner.
2. Tap **Install app** (or **Add to Home screen** → **Install**).
3. You can also tap the in-app **Install** button shown on the Command Centre or inside Settings.
4. Launch **Life OS** from your Android home screen — it opens in full-screen standalone mode like a native app!

### 6. Use It 100% Offline
- After opening the installed app once while online, the Service Worker precaches all HTML, JS, CSS, SVG, and PNG icons on your phone.
- Turn on **Airplane Mode** and open Life OS: every dashboard, chart, form, timer, and database query works instantaneously offline.
- A subtle **Offline Mode** indicator appears in the header when disconnected.

### 7. Backup & Restore Your Data (Important for 10–20 Years!)
- Open **Settings & Backup → Export Full JSON**.
- This downloads a timestamped file such as `nikhil-life-os-backup-2026-12-31.json` containing every single table.
- Store copies in your Google Drive, laptop, or external USB drive once a week or month.
- To restore on a new phone or browser, open **Settings & Backup → Import JSON Backup**, choose **Replace** or **Merge**, and select your JSON file.

---

## Optional Future Cloud-Sync Architecture

`src/db/syncAdapter.ts` provides a clean `SyncAdapter` interface (`localOnlySyncAdapter` is active by default). Whenever you want multi-device sync in the future, you can plug in an encrypted WebDAV server, self-hosted CouchDB, Google Drive AppData, or Cloudflare R2 without changing any module or Dexie query.
