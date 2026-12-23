# DevTrack (Interview Projects)

A responsive React and TypeScript task manager built with Vite, Tailwind CSS, Lucide React, and Supabase. Authentication protects the dashboard, and task records are stored in Supabase PostgreSQL under row level security. No local sample or mock records are used.

## Supabase setup

### Fresh installation

For new installations, use the updated database schema
included in this repository.

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).

2. In the project dashboard, open **SQL Editor**, create
   a new query, paste the complete contents of
   [`supabase/schema.sql`](supabase/schema.sql), and run it.

   The schema creates the `public.tasks` table, indexes,
   constraints, grants, and per-user Row Level Security
   (RLS) policies.

   Under CR-DT-001, the task table includes the
   `is_favorite` Boolean column with a default value
   of `false`. This allows favourite status to be stored
   independently of task priority and status.

   A separate migration is unnecessary for a fresh
   installation using this updated schema.
3. In **Authentication â†’ Providers**, enable Email. Choose whether new users must confirm their email. If confirmation is enabled, add the local app URL (usually `http://localhost:5173`) to the allowed redirect URLs if your project requires it.
4. In **Project Settings â†’ API**, copy the Project URL and the publishable key (or legacy anon key). Do not use a `service_role` key in the frontend.
5. Copy `.env.example` to `.env.local` and fill in the values:

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```

   These are public client settings; database access is restricted by RLS. Keep service-role credentials server-side and never put them in a `VITE_` variable.

### Upgrading an existing database (CR-DT-001)

Existing DevTrack v1.0 installations require a database
migration to support Task Favourites.

Running the updated `schema.sql` alone will not add
the new column to an existing table because
`CREATE TABLE IF NOT EXISTS` skips table creation
when the table already exists.

#### Migration procedure

1. Back up the existing database before applying changes.

2. Before applying the migration, open **SQL Editor** in the Supabase
   project dashboard. Run this query and save the results privately as
   a CSV. Record the total task count and include all rows in the export.

   ```sql
   SELECT COUNT(*) OVER () AS total_tasks,
          id, user_id, title, description, priority, status, due_date, created_at
   FROM public.tasks
   ORDER BY id;
   ```

   If the query returns no rows, record zero tasks. Use a populated test
   database to verify that the migration preserves existing records.

3. Keep the original export for comparison. Do not commit it or post it
   on GitHub because it contains task details and account identifiers.

4. Create a new SQL query in the same project.

5. Open the following migration file:

   [`20261222000100_add_task_favorite.sql`](supabase/migrations/20261222000100_add_task_favorite.sql)

6. Copy the complete migration script into the SQL Editor.

7. Execute the migration and confirm successful execution.

The migration applies the following database modification:

```sql
ALTER TABLE public.tasks
ADD COLUMN IF NOT EXISTS is_favorite
BOOLEAN NOT NULL DEFAULT FALSE;
```

This migration introduces persistent favourite status
for task records. Existing tasks receive a default
value of `false` when the column is introduced.

The migration does not modify existing task IDs,
ownership relationships, task attributes, indexes
or Row Level Security policies.

The database migration must be applied before deploying
the updated application client.

#### Database verification

After applying the migration, execute the following
query in the Supabase SQL Editor:

```sql
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'tasks'
  AND column_name = 'is_favorite';
```

Expected column configuration:

| Property | Expected value |
| -------- | -------------- |
| Column name | is_favorite |
| Data type | boolean |
| Nullable | NO |
| Default value | false |

Verify the favourite status of existing tasks immediately
after the first migration using:

```sql
SELECT
    COUNT(*) AS total_tasks,
    COUNT(*) FILTER (
        WHERE is_favorite = FALSE
    ) AS unmarked_tasks,
    COUNT(*) FILTER (
        WHERE is_favorite = TRUE
    ) AS favourite_tasks
FROM public.tasks;
```

Before any user marks a task as a favourite, the number
of unmarked tasks should equal the total number of tasks.

Run the query from step 2 again using the same database role. Compare
the count and each row by ID with the original export. Check for missing
or added IDs, changed owners and changes to any original task field.
On a populated test database, run the migration a second time and
repeat the checks. Existing favourite values should also stay unchanged.

Confirm that existing Row Level Security policies
remain active and that users retain access only
to their own tasks.

#### Rollback procedure

If the upgraded application experiences unexpected
behaviour after deployment, perform the following
recovery procedure:

1. Stop the deployment of the updated application.

2. Restore the application client from the verified
   DevTrack v1.0 release baseline.

3. Retain the `is_favorite` column in the database.

4. Verify that existing tasks can still be created,
   viewed, edited and deleted.

5. Confirm that existing task records, ownership
   relationships and stored favourite values
   remain intact.

6. Record the failure and complete corrective
   testing before attempting redeployment.

The original v1.0 application does not depend on the
`is_favorite` column. Retaining the column supports
backward compatibility and avoids unnecessary loss
of favourite data.

The original v1.0 release tag must remain unchanged
to preserve the verified configuration baseline.

## Run locally

Install Node.js and pnpm, then run:

```sh
pnpm install --frozen-lockfile
pnpm run dev
pnpm run build
pnpm run preview

```

Open the local URL printed by Vite. Build the production app with `pnpm run build`, or preview it with `pnpm run preview`. If the environment variables are missing, the app shows a setup message instead of trying to access the database.

## Deploy with GitHub and Vercel

1. Push this repository to GitHub. Confirm `.env.local` is ignored with `git check-ignore .env.local`; commit `.env.example`, never a real `.env` file.
2. In Vercel, choose **Add New â†’ Project**, import the GitHub repository, and keep the project root at the repository root. Vercel detects Vite; use `pnpm run build` as the build command and `dist` as the output directory. The committed `pnpm-lock.yaml` lets Vercel select pnpm for dependency installation.
3. In **Project Settings â†’ Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Production and Preview (and Development if desired). These must be the project URL and public publishable/anon key; do not add a service-role key. Redeploy after changing environment variables because Vite embeds public `VITE_` values into the build.
4. In Supabase **Authentication â†’ URL Configuration**, set the Site URL to the production Vercel domain and add the production domain plus any preview domains you will use to the allowed redirect URLs. Keep Email enabled.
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
  schema.sql    Database schema for fresh installations
  migrations/
    20261222000100_add_task_favorite.sql
                CR-DT-001 favourite column migration for existing databases
.env.example   Supabase browser configuration template
vercel.json    SPA route rewrite for Vercel
```
