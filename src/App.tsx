import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  ListTodo,
  LoaderCircle,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { AuthScreen } from "./components/AuthScreen";
import { Sidebar } from "./components/Sidebar";
import { PriorityBadge, StatusBadge } from "./components/StatusBadge";
import { TaskDialog } from "./components/TaskDialog";
import { TaskTable } from "./components/TaskTable";
import { authService } from "./services/authService";
import { taskService } from "./services/taskService";
import {
  isSupabaseConfigured,
  supabaseConfigurationError,
} from "./lib/supabase";
import type { Task, TaskInput } from "./types/task";

type Page = "dashboard" | "tasks";
const pageFromPath = (): Page =>
  window.location.pathname.replace(/\/+$/, "") === "/tasks"
    ? "tasks"
    : "dashboard";
const dayLabel = () =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
const prettyDate = (value: string) =>
  value
    ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "No due date";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState<Page>(pageFromPath);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [dialog, setDialog] = useState<{ open: boolean; task?: Task | null }>({
    open: false,
  });
  const [selected, setSelected] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sort, setSort] = useState<"createdAt" | "dueDate">("createdAt");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }
    try {
      return authService.subscribe((_event, nextSession) => {
        setSession(nextSession);
        setAuthLoading(false);
        setAuthError("");
        setTasks([]);
        setLoadError("");
        if (nextSession) setLoading(true);
        else setLoading(false);
      });
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : "Could not initialize authentication.",
      );
      setAuthLoading(false);
    }
  }, []);
  useEffect(() => {
    const syncPage = () => setPage(pageFromPath());
    window.addEventListener("popstate", syncPage);
    return () => window.removeEventListener("popstate", syncPage);
  }, []);
  const navigateTo = (nextPage: Page) => {
    const path = nextPage === "tasks" ? "/tasks" : "/";
    if (window.location.pathname !== path)
      window.history.pushState({}, "", path);
    setPage(nextPage);
  };
  const refresh = async () => {
    try {
      setTasks(await taskService.list());
      setLoadError("");
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "We couldn’t load your tasks. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    setFavoritesOnly(false);
    if (session) {
      setLoading(true);
      void refresh();
    }
  }, [session?.user.id]);
  const counts = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((t) => t.status === "Pending").length,
      progress: tasks.filter((t) => t.status === "In Progress").length,
      completed: tasks.filter((t) => t.status === "Completed").length,
    }),
    [tasks],
  );
  const filtered = useMemo(
    () =>
      tasks
        .filter(
          (task) =>
            task.title.toLowerCase().includes(query.toLowerCase()) &&
            (statusFilter === "All statuses" || task.status === statusFilter) &&
            (priorityFilter === "All priorities" ||
              task.priority === priorityFilter) &&
            (!favoritesOnly || task.isFavorite),
        )
        .sort((a, b) =>
          direction === "desc"
            ? b[sort].localeCompare(a[sort])
            : a[sort].localeCompare(b[sort]),
        ),
    [
      tasks,
      query,
      statusFilter,
      priorityFilter,
      favoritesOnly,
      sort,
      direction,
    ],
  );
  const saveTask = async (input: TaskInput) => {
    if (dialog.task) await taskService.update(dialog.task.id, input);
    else await taskService.create(input);
    await refresh();
  };
  const deleteTask = async () => {
    if (!deleting || deletePending) return;
    setDeletePending(true);
    try {
      await taskService.remove(deleting.id);
      if (selected?.id === deleting.id) setSelected(null);
      setDeleting(null);
      await refresh();
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not delete this task.",
      );
    } finally {
      setDeletePending(false);
    }
  };
  const sortBy = (column: "createdAt" | "dueDate") => {
    if (sort === column) setDirection(direction === "asc" ? "desc" : "asc");
    else {
      setSort(column);
      setDirection("asc");
    }
  };
  const openCreate = () => {
    navigateTo("tasks");
    setDialog({ open: true, task: null });
  };
  const openTask = async (task: Task) => {
    setSelected(task);
    try {
      setSelected(await taskService.get(task.id));
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load this task.",
      );
    }
  };
  const signOut = async () => {
    try {
      await authService.signOut();
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not sign out.",
      );
    }
  };

  if (authLoading)
    return (
      <main className="auth-loading">
        <LoaderCircle size={22} className="auth-spinner" />
        <span>Checking your session…</span>
      </main>
    );
  if (!session)
    return (
      <AuthScreen
        configurationError={
          authError ||
          (!isSupabaseConfigured
            ? supabaseConfigurationError || "Supabase configuration is missing."
            : undefined)
        }
      />
    );
  const userEmail = session.user.email || "user";
  const userName = userEmail.split("@")[0];
  const initials =
    userName
      .split(/[._-]/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        userEmail={userEmail}
        onNavigate={navigateTo}
        onLogout={() => void signOut()}
      />
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>{page === "dashboard" ? "Overview" : "All tasks"}</strong>
          </div>
          <div className="topbar-right">
            <span className="today-label">{dayLabel()}</span>
            <div className="avatar small-avatar">{initials}</div>
          </div>
        </header>
        <div className="content">
          {loadError && (
            <div className="error-banner">
              {loadError}
              <button
                onClick={() => {
                  setLoading(true);
                  void refresh();
                }}
              >
                Retry
              </button>
            </div>
          )}
          {page === "dashboard" ? (
            <>
              <section className="welcome">
                <div>
                  <span className="eyebrow">
                    <Sparkles size={13} /> YOUR WORKSPACE
                  </span>
                  <h1>
                    Welcome, {userName} <span className="wave">✳</span>
                  </h1>
                  <p>Here’s what’s happening with your tasks today.</p>
                </div>
                <button className="button primary" onClick={openCreate}>
                  <Plus size={16} />
                  New task
                </button>
              </section>
              <section className="stats-grid" aria-label="Task summary">
                <StatCard
                  label="Total tasks"
                  value={counts.total}
                  icon={<ListTodo size={17} />}
                  tone="violet"
                  note="Across your workspace"
                />
                <StatCard
                  label="Pending"
                  value={counts.pending}
                  icon={<Clock3 size={17} />}
                  tone="amber"
                  note="Waiting to get started"
                />
                <StatCard
                  label="In progress"
                  value={counts.progress}
                  icon={<SlidersHorizontal size={17} />}
                  tone="blue"
                  note="Currently in motion"
                />
                <StatCard
                  label="Completed"
                  value={counts.completed}
                  icon={<CheckCircle2 size={17} />}
                  tone="green"
                  note="Nicely done"
                />
              </section>
              <section className="dashboard-grid">
                <div className="panel recent-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Recent tasks</h2>
                      <p>Your latest tasks at a glance</p>
                    </div>
                    <button
                      className="text-link"
                      onClick={() => navigateTo("tasks")}
                    >
                      View all <ArrowRight size={14} />
                    </button>
                  </div>
                  {loading ? (
                    <div className="loading-state">
                      <span className="spinner" />
                      Loading tasks…
                    </div>
                  ) : tasks.length === 0 ? (
                    <EmptyDashboard onCreate={openCreate} />
                  ) : (
                    <div className="recent-list">
                      {[...tasks]
                        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                        .slice(0, 5)
                        .map((task) => (
                          <button
                            className="recent-row"
                            key={task.id}
                            onClick={() => void openTask(task)}
                          >
                            <span
                              className={`task-check ${task.status === "Completed" ? "checked" : ""}`}
                            >
                              {task.status === "Completed" ? "✓" : ""}
                            </span>
                            <span className="recent-title">
                              <strong>{task.title}</strong>
                              <small>
                                <PriorityBadge priority={task.priority} />
                              </small>
                            </span>
                            <StatusBadge status={task.status} />
                            <span className="recent-due">
                              {prettyDate(task.dueDate)}
                            </span>
                          </button>
                        ))}
                    </div>
                  )}
                </div>
                <div className="panel focus-panel">
                  <div className="focus-icon">
                    <Check size={17} />
                  </div>
                  <span className="eyebrow">A LITTLE MOMENTUM</span>
                  <h2>Progress adds up.</h2>
                  <p>
                    You’ve completed <strong>{counts.completed}</strong>{" "}
                    {counts.completed === 1 ? "task" : "tasks"} so far. Keep the
                    focus on one clear next step.
                  </p>
                  <button
                    className="focus-link"
                    onClick={() => {
                      navigateTo("tasks");
                      setStatusFilter("Pending");
                    }}
                  >
                    See pending tasks <ArrowRight size={14} />
                  </button>
                  <div className="focus-decoration" />
                </div>
              </section>
            </>
          ) : (
            <>
              <section className="page-heading">
                <div>
                  <span className="eyebrow">WORKSPACE / TASKS</span>
                  <h1>All tasks</h1>
                  <p>Keep track of everything on your plate.</p>
                </div>
                <button
                  className="button primary"
                  onClick={() => setDialog({ open: true, task: null })}
                >
                  <Plus size={16} />
                  New task
                </button>
              </section>
              <section className="panel tasks-panel">
                <div className="task-toolbar">
                  <div className="search-box">
                    <Search size={16} />
                    <input
                      aria-label="Search tasks"
                      placeholder="Search tasks..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        aria-label="Clear search"
                        onClick={() => setQuery("")}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <div className="filter-group">
                    <select
                      aria-label="Filter by status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option>All statuses</option>
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                    <select
                      aria-label="Filter by priority"
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                      <option>All priorities</option>
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                    <label className="favorite-filter">
                      <input
                        type="checkbox"
                        checked={favoritesOnly}
                        onChange={(e) => setFavoritesOnly(e.target.checked)}
                      />
                      Favourites only
                    </label>
                  </div>
                </div>
                {loading ? (
                  <div className="loading-state">
                    <span className="spinner" />
                    Loading tasks…
                  </div>
                ) : (
                  <TaskTable
                    tasks={filtered}
                    onSelect={(task) => void openTask(task)}
                    onEdit={(task) => setDialog({ open: true, task })}
                    onDelete={setDeleting}
                    sort={sort}
                    direction={direction}
                    onSort={sortBy}
                  />
                )}
                <div className="table-footer">
                  <span>
                    Showing <strong>{filtered.length}</strong> of{" "}
                    <strong>{tasks.length}</strong> tasks
                  </span>
                  <span>
                    Sorted by{" "}
                    {sort === "createdAt" ? "creation date" : "due date"}
                  </span>
                </div>
              </section>
            </>
          )}
          <footer className="footer">
            <span>© 2026 DevTrack</span>
            <span>
              Made for focused work <span className="footer-dot">·</span> All
              caught up?
            </span>
          </footer>
        </div>
      </main>
      {dialog.open && (
        <TaskDialog
          task={dialog.task}
          onClose={() => setDialog({ open: false })}
          onSave={saveTask}
        />
      )}
      {selected && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <section className="dialog detail-dialog">
            <div className="dialog-head">
              <div>
                <span className="eyebrow">TASK DETAILS</span>
                <h2>{selected.title}</h2>
                <p>
                  Created{" "}
                  {new Date(selected.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <button
                className="icon-button"
                aria-label="Close details"
                onClick={() => setSelected(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="detail-badges">
              <StatusBadge status={selected.status} />
              <PriorityBadge priority={selected.priority} />
            </div>
            <div className="detail-description">
              <span className="eyebrow">DESCRIPTION</span>
              <p>{selected.description || "No description added."}</p>
            </div>
            <div className="detail-date">
              <span className="eyebrow">DUE DATE</span>
              <strong>
                {selected.dueDate
                  ? new Date(`${selected.dueDate}T12:00:00`).toLocaleDateString(
                      "en-US",
                      { month: "long", day: "numeric", year: "numeric" },
                    )
                  : "No due date"}
              </strong>
            </div>
            <div className="dialog-actions">
              <button
                className="button danger-action"
                onClick={() => {
                  setDeleting(selected);
                  setSelected(null);
                }}
              >
                Delete task
              </button>
              <button
                className="button secondary"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
              <button
                className="button primary"
                onClick={() => {
                  setDialog({ open: true, task: selected });
                  setSelected(null);
                }}
              >
                Edit task
              </button>
            </div>
          </section>
        </div>
      )}
      {deleting && (
        <div className="modal-backdrop">
          <section className="dialog confirm-dialog">
            <div className="confirm-icon">
              <X size={18} />
            </div>
            <h2>Delete this task?</h2>
            <p>
              <strong>{deleting.title}</strong> will be permanently removed.
              This action can’t be undone.
            </p>
            <div className="dialog-actions">
              <button
                className="button secondary"
                onClick={() => setDeleting(null)}
                disabled={deletePending}
              >
                Cancel
              </button>
              <button
                className="button delete-button"
                onClick={() => void deleteTask()}
                disabled={deletePending}
              >
                {deletePending ? "Deleting…" : "Delete task"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
  note,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: string;
  note: string;
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value.toString().padStart(2, "0")}</div>
      <div className="stat-note">{note}</div>
    </article>
  );
}
function EmptyDashboard({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="empty-state dashboard-empty">
      <div className="empty-icon">
        <ListTodo size={21} />
      </div>
      <h3>A clear slate</h3>
      <p>Create a task to get your workspace moving.</p>
      <button className="button secondary" onClick={onCreate}>
        <Plus size={15} />
        Create your first task
      </button>
    </div>
  );
}
