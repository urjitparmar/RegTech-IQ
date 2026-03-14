# RegTech IQ

AI-powered regulatory intelligence for financial institutions.

## Tech Stack
- Next.js 14 (App Router, TypeScript)
- Tailwind CSS + shadcn-style UI primitives
- Supabase (Auth + PostgreSQL)
- Recharts, Zustand, cmdk, Framer Motion

## Local Setup
1. Install dependencies:
```bash
npm install
```

2. Create `.env` with your Supabase and Anthropic keys:
```
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
ANTHROPIC_API_KEY=your_anthropic_key
```

3. Run the app:
```bash
npm run dev
```

Open `http://localhost:3000`.

## Scripts
- `npm run dev` - start dev server
- `npm run build` - production build
- `npm run start` - run production server
- `npm run lint` - lint the project

## Key Features
- Auth (Supabase) with demo access
- AI query interface (Claude)
- Regulatory feed with AI summaries
- Alerts management with bulk actions
- Tasks Kanban + list view (DnD)
- Reports with charts and export
- Global command palette (Cmd+K)
- Toast notifications + page transitions

## Database
Supabase schema is located at `lib/schema.sql`.

## Notes
- The UI uses mock data in `lib/mock-data.ts`.
- Real counts can be pulled via Supabase when env vars are provided.
