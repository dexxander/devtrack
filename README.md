# DevTrack (Interview Projects)

A responsive React and TypeScript task manager built with Vite, Tailwind CSS, Lucide React, and Supabase. Authentication protects the dashboard, and task records are stored in Supabase PostgreSQL under row level security. No local sample or mock records are used.

## Supabase setup

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. In the project dashboard, open **SQL Editor**, create a query, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `public.tasks` table, checks, indexes, grants, and per-user RLS policies. It is safe to run again.
3. In **Authentication → Providers**, enable Email. Choose whether new users must confirm their email. If confirmation is enabled, add the local app URL (usually `http://localhost:5173`) to the allowed redirect URLs if your project requires it.
4. In **Project Settings → API**, copy the Project URL and the publishable key (or legacy anon key). Do not use a `service_role` key in the frontend.
5. Copy `.env.example` to `.env.local` and fill in the values:

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```

   These are public client settings; database access is restricted by RLS. Keep service-role credentials server-side and never put them in a `VITE_` variable.

## Run locally

Install Node.js (including npm), then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Build the production app with `npm run build`, or preview it with `npm run preview`. If the environment variables are missing, the app shows a setup message instead of trying to access the database.

## Deploy with GitHub and Vercel

1. Push this repository to GitHub. Confirm `.env.local` is ignored with `git check-ignore .env.local`; commit `.env.example`, never a real `.env` file.
2. In Vercel, choose **Add New → Project**, import the GitHub repository, and keep the project root at the repository root. Vercel detects Vite; use `npm run build` as the build command and `dist` as the output directory. The committed `pnpm-lock.yaml` lets Vercel select pnpm for dependency installation.
3. In **Project Settings → Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Production and Preview (and Development if desired). These must be the project URL and public publishable/anon key; do not add a service-role key. Redeploy after changing environment variables because Vite embeds public `VITE_` values into the build.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to the production Vercel domain and add the production domain plus any preview domains you will use to the allowed redirect URLs. Keep Email enabled.
5. Deploy. `/` opens the dashboard after login and `/tasks` opens the task list. `vercel.json` rewrites `/tasks` to the Vite entry document, while the app reads the path and restores the correct view after refresh.

Before sharing a deployment, verify both the production deployment's `/` and `/tasks` URLs and sign in with a test account. Vercel variables are configured in the project dashboard; they are not committed to this repository.

## Authentication and data security

Email/password registration and sign-in use Supabase Auth. The Supabase client persists and restores the auth session; the dashboard is rendered only when a session exists. Signing out clears the current task view.

The tasks table references `auth.users`, and `user_id` defaults to `auth.uid()`. The client also assigns the authenticated user ID on inserts. RLS is enabled with separate SELECT, INSERT, UPDATE, and DELETE policies; each policy restricts rows to `auth.uid() = user_id`. Thus, a client can only read or change its own rows, even if it alters a request. Priority and status are checked against the supported values in PostgreSQL.

## Project structure

```text
src/
  components/   Auth screen, sidebar, task table, dialogs, badges
  lib/          Reusable Supabase client
  services/     Supabase Auth and task database operations
  types/        Shared task and form types
  App.tsx       Session gate, dashboard, list, and CRUD state
  main.tsx      React entry point
  styles.css    Tailwind directives and responsive dashboard styles
supabase/
  schema.sql    SQL Editor-ready table, indexes, grants, and RLS policies
.env.example   Supabase browser configuration template
vercel.json    SPA route rewrite for Vercel
```
