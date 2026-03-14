# RegTech IQ Codebase Snapshot

## Project Root
`D:\RegTech-Intelligence-Hub\regtech-iq`

## Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (client helper in codebase)
- Zustand (UI state)
- Recharts, lucide-react

## Quick Start
```bash
npm install
npm run dev
```

## Build & Lint
```bash
npm run lint
npm run build
```

## Env Vars (Supabase)
Create a `.env.local` with:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```
If not set, UI count badges fall back to mock data.

## App Routes
- `/dashboard`
- `/regulations`
- `/alerts`
- `/tasks`
- `/ai-query`
- `/reports`
- `/risk-matrix`
- `/impact-scoring`
- `/policies`
- `/audit-trail`
- `/auth`
- `/auth/login`
- `/auth/signup`

## Layout & State
- Persistent sidebar + navbar layout
- Responsive mobile drawer
- Zustand store for active route, counts, and AI query input

## Supabase Schema
`lib/schema.sql`

## Core Structure
```
app/
  layout.tsx
  globals.css
  page.tsx
  dashboard/page.tsx
  regulations/page.tsx
  alerts/page.tsx
  tasks/page.tsx
  ai-query/page.tsx
  reports/page.tsx
  risk-matrix/page.tsx
  impact-scoring/page.tsx
  policies/page.tsx
  audit-trail/page.tsx
  auth/page.tsx
  auth/login/page.tsx
  auth/signup/page.tsx

components/
  layout/
    app-shell.tsx
    sidebar.tsx
    navbar.tsx
    page-wrapper.tsx
  ui/
    badge.tsx
    button.tsx
    card.tsx
    input.tsx
    textarea.tsx
  dashboard/
    kpi-card.tsx
    alert-row.tsx
    risk-badge.tsx
    bar-chart.tsx
  regulations/
    reg-card.tsx
    filter-bar.tsx
    jurisdiction-tag.tsx
  tasks/
    task-card.tsx
    task-form.tsx
    status-badge.tsx

lib/
  app-store.ts
  constants.ts
  mock-data.ts
  schema.sql
  supabase.ts
  types.ts
  utils.ts
```

## Tailwind Theme Tokens
Defined in `app/globals.css` and used in `tailwind.config.ts`:
- Background: `#0a0f1e`
- Surface: `#111827`
- Accent Green: `#00e5b0`
- Accent Blue: `#0066ff`
- Danger: `#ff4560`
- Warning: `#ef9f27`
- Fonts: DM Sans + DM Serif Display

## Notes
- `PageWrapper` handles layout, overlay, and polling for Supabase counts every 30s.
- `Navbar` search input syncs with AI query page via Zustand.
- `Sidebar` badges show unread alerts and pending tasks.

```
