
# Cashflow

Cashflow is a personal finance web app (built with Vite + React + TypeScript) that helps you track transactions, categories and get simple AI-generated insights. This repo contains the frontend and Supabase integration used by the app.

This README replaces the placeholder text and documents how to run and deploy this specific project.

## Quick facts

- Framework: Vite + React + TypeScript
- UI: shadcn-ui + Tailwind CSS
- Backend: Supabase (client-side usage for public/publishable keys)

## Repository structure (high level)

- `src/` — application source code
	- `integrations/supabase/` — Supabase client and types (`client.ts`, `types.ts`)
	- `components/` — UI components and dashboard pages
	- `components/dashboard/` — dashboard-specific components (charts, lists, dialogs)
	- `pages/` — top-level routes (Auth, Dashboard, Transactions, Reports, etc.)
	- `lib/` — utility helpers
	- `hooks/`, `contexts/` — React hooks and context providers
- `public/` — static assets
- `supabase/` — supabase functions and migrations
- `package.json`, `vite.config.ts`, `tsconfig.json` — build and project configs

## Contributing

- Use feature branches and open a PR. Keep secrets out of commits. Prefer environment variables or secret management in CI.

If you want, I can add more project-specific docs (feature map, architecture diagram, or deployment playbooks).
