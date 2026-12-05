# DevTrack

A responsive React and TypeScript task manager built with Vite, Tailwind CSS, and Lucide React. The preview uses temporary in-memory sample data; task changes last only for the current browser session. The task service is isolated in `src/services/taskService.ts` so it can be replaced with Supabase queries later.

## Run locally

Install Node.js (which includes npm), then from this directory run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`; to preview it, run `npm run preview`.

## Project structure

```text
src/
  components/   Sidebar, task table, status badges, task form dialog
  data/         Temporary sample tasks
  services/     CRUD adapter, ready to replace with Supabase calls
  types/        Shared task and form types
  App.tsx       Dashboard, task list, filters, and CRUD state
  main.tsx      React entry point
  styles.css    Tailwind directives and responsive dashboard styles
index.html
vite.config.ts
tailwind.config.js
tsconfig*.json
```
