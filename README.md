# DOKLE, BRE? UNLIMITED 🇷🇸

**Od Subotice do Vranja, kroz znanje, Srbiju i domaći internet humor.**

Independent, new repository for an unlimited Serbian road-trip quiz. Existing projects are not part of this repository.

## Current implementation
- React + TypeScript + Vite responsive frontend.
- Playable eight-question demo round, 25-second timer, free-text answers and dynamic score calculation.
- Hybrid fleet with 11 vehicles and distance thresholds.
- Initial Supabase/PostgreSQL schema for questions, players, games, vehicles, answer claims and globally reserved questions.
- Atomic question reservation function using row locks and `SKIP LOCKED`.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

The current UI uses a small local demonstration question set. It is **not** the production 10,000-question bank, and game history/leaderboard are not yet globally persisted. Configure Supabase and implement server-side game orchestration before treating the game as a shared live service.

## Supabase setup
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Copy the project URL and anon key into `.env.local`.
4. Keep service-role credentials server-side only.

## Content quality and non-repetition
Questions should be approved only with a reliable source or a documented editorial rationale. Do not bulk-generate a claimed 10,000-question pool and label it verified. Global no-repeat requires all game starts and answer claims to pass through transactional database functions; client-side filtering is not sufficient.

## Deployment
Import this repository into Vercel. Build command: `npm run build`; output directory: `dist`.
