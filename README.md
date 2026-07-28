# OmniContact PRD Studio

Turns a messy feature idea into a structured PRD, tuned for OmniContact's
omnichannel, multilingual contact-center operations. This version adds full
user accounts and cloud-synced PRDs via Supabase — log in from any device
and your PRDs are there.

## Stack
- **Frontend**: React + Vite + Tailwind CSS + React Router
- **Auth & Database**: Supabase (Postgres + Auth)
- **AI generation**: Supabase Edge Function (`supabase/functions/generate-prd`) —
  holds the Anthropic API key server-side, never exposed to the browser
- **PDF export**: html2canvas + jsPDF (client-side)

---

## Part 1 — Set up Supabase

### 1. Create the project
1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Pick a name (e.g. `omnicontact-prd-studio`), a database password (save it
   somewhere safe), and a region close to your users.
3. Wait ~2 minutes for provisioning.

### 2. Run the database schema
1. In your project, open **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` from this project, paste its entire contents in,
   and click **Run**.
3. This creates:
   - `public.profiles` — first name, last name, email, and a lifetime AI-generation counter, one row per user
   - `public.prds` — every PRD, scoped to its owner
   - Row Level Security policies so users can only ever see their own data
   - A trigger that auto-creates a profile row the moment someone signs up
   - An `increment_total_generations()` function the app calls after each AI draft

### 3. Configure email confirmation (recommended for a quick start)
By default, Supabase requires users to click a confirmation link before they
can log in. For fast local testing:
1. Go to **Authentication → Providers → Email**.
2. Turn **Confirm email** OFF.

Leave it ON for a real deployment — the app already handles both cases (if
confirmation is required, new users see a "check your email" screen after
signing up).

### 4. Get your API keys
1. Go to **Project Settings → API**.
2. Copy the **Project URL** and the **anon public** key.
3. In this project, run:
   ```bash
   cp .env.example .env
   ```
   and paste those two values into `.env`.

### 5. Deploy the Edge Function (the AI-generation code)
This holds your Anthropic API key and does the actual PRD drafting.

1. Install the Supabase CLI if you don't have it:
   ```bash
   npm install -g supabase
   ```
2. Log in and link this project:
   ```bash
   supabase login
   supabase link --project-ref your-project-ref
   ```
   (Your project ref is the subdomain in your Project URL, e.g. `abcdxyz`
   from `https://abcdxyz.supabase.co`.)
3. Set your Anthropic API key as a secret (never goes in `.env` or git):
   ```bash
   supabase secrets set ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```
4. Deploy the function:
   ```bash
   supabase functions deploy generate-prd
   ```

That's the entire backend — no server to host, no Express app to keep running.

---

## Part 2 — Run the app

```bash
npm install
npm run dev
```

Open http://localhost:5173. You'll land on the sign-up page.

---

## How auth works here
- **Sign up**: collects first name, last name, email, password → `supabase.auth.signUp()`,
  with first/last name passed as user metadata. The database trigger copies
  that into `profiles` automatically.
- **Log in**: `supabase.auth.signInWithPassword()`.
- **Route protection**: every page except `/login` and `/signup` is wrapped in
  `ProtectedRoute` (`src/components/ProtectedRoute.jsx`) — if there's no
  active session, you're redirected to `/login` before the dashboard ever
  renders.
- **"Hello, {first_name}"**: pulled from the `profiles` table via `AuthContext`
  once logged in.
- **Logout**: in Settings → signs out, then redirects to `/signup` (per your spec).
- **Change password**: requires the current password — the app re-authenticates
  with it first (`supabase.auth.signInWithPassword`) to confirm it's correct,
  then calls `supabase.auth.updateUser({ password })`.

## How the dashboard numbers work
All start at **zero** for a new account and grow from real data:
- **Total PRDs** — live count of rows in `prds` for this user
- **Generated Today** — count of those rows created today
- **AI Generations** — `profiles.total_generations`, a lifetime counter that
  increments on every successful AI draft and does **not** decrease if you
  later delete a PRD
- **Hours Saved** — `AI Generations × 2`, a stated estimate (assumes ~2 hours
  saved per AI-drafted PRD vs. writing one manually) — adjust the multiplier
  in `src/pages/Dashboard.jsx` if you have a better number

## Where things live
- **AI generation prompt**: `supabase/functions/generate-prd/index.ts` (`DRAFT_SYSTEM`)
- **Frontend call to that function**: `src/lib/ai.js`
- **All PRD CRUD (create/read/update/delete)**: `src/lib/prds.js`
- **Auth state across the app**: `src/context/AuthContext.jsx`
- **Sidebar / mobile menu / page headers**: `src/components/`

## About the visual design
The layout (sidebar, stat cards, "Recent PRDs" rows, avatar) matches the
mockup you provided. The blue accent and "PRD Studio" wordmark are read
directly from that image. The coral CTA color and teal accents are carried
over from earlier design work on this project — swap them in
`tailwind.config.js` (the `omni` color tokens) if you'd like a different
accent palette.

## Responsive behavior
- **Desktop (`md` and up)**: sidebar is always visible, fixed to the left.
- **Mobile**: sidebar is hidden by default and slides in from a hamburger
  icon in a slim top bar (`src/components/MobileBar.jsx`). That same bar
  keeps a **New PRD** button visible at all times, so creating a PRD never
  requires opening the menu first.

## Scaling past this version
- **Prompt tuning**: feed the tool a few real past PRDs and adjust
  `DRAFT_SYSTEM` in the Edge Function to match your team's actual persona
  names, KPI conventions, and standing "always out of scope" items.
- **Roles/permissions**: everything here is single-user-owns-their-data. If
  PMs need to share PRDs with each other, that's a bigger RLS policy change
  (e.g. a `team_id` column) worth doing deliberately.
- **Re-run `supabase functions deploy generate-prd`** any time you edit the
  Edge Function — changes aren't live until redeployed.
