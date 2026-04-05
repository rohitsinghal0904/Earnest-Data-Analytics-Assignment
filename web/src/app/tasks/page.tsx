"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Protected } from "@/components/protected";
import { TaskModal } from "@/components/task-modal";
import { TaskStatusBadge } from "@/components/task-status-badge";
import { useAuth } from "@/contexts/auth-context";
import { ApiError, apiRequest } from "@/lib/api";
import type { Task, TaskListResponse, TaskStatus } from "@/lib/types";

const LIMIT = 10;
const STATUS_FILTERS: { value: "" | TaskStatus; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

function formatShortDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function TasksPage() {
  return (
    <Protected>
      <TasksDashboard />
    </Protected>
  );
}

function TasksDashboard() {
  const { user, logout } = useAuth();
  const [list, setList] = useState<TaskListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"" | TaskStatus>("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 320);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, debouncedSearch]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(LIMIT));
      if (statusFilter) params.set("status", statusFilter);
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      const res = await apiRequest<TaskListResponse>(`/tasks?${params.toString()}`);
      setList(res);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        toast.error("Session expired. Please sign in again.");
        return;
      }
      toast.error(e instanceof Error ? e.message : "Could not load tasks");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, debouncedSearch]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreateOrUpdate(payload: {
    title: string;
    description: string | null;
    status: TaskStatus;
  }) {
    if (editing) {
      await apiRequest<Task>(`/tasks/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: payload.title,
          description: payload.description,
          status: payload.status,
        }),
      });
      toast.success("Task updated");
    } else {
      await apiRequest<Task>("/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: payload.title,
          description: payload.description,
          status: payload.status,
        }),
      });
      toast.success("Task created");
    }
    await loadTasks();
  }

  async function handleToggle(task: Task) {
    try {
      await apiRequest<Task>(`/tasks/${task.id}/toggle`, { method: "POST" });
      toast.success("Status updated");
      await loadTasks();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Toggle failed");
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try {
      await apiRequest<void>(`/tasks/${task.id}`, { method: "DELETE" });
      toast.success("Task deleted");
      await loadTasks();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  }

  const totalPages = list ? Math.max(1, Math.ceil(list.meta.total / LIMIT)) : 1;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <Link
              href="/"
              className="text-xs font-medium uppercase tracking-wide text-emerald-600 dark:text-emerald-400"
            >
              Taskboard
            </Link>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Signed in as{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-200">
                {user?.email}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Add task
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                toast.success("Signed out");
              }}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Search by title
            <input
              type="search"
              placeholder="Type to filter…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>
          <label className="flex w-full flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300 sm:w-48">
            Status
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "" | TaskStatus)
              }
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {STATUS_FILTERS.map((o) => (
                <option key={o.label} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          {loading && !list ? (
            <p className="p-8 text-center text-zinc-500">Loading tasks…</p>
          ) : list && list.data.length === 0 ? (
            <p className="p-8 text-center text-zinc-500">
              No tasks yet. Add one to get started.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {list?.data.map((task) => (
                  <li
                    key={task.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
                          {task.title}
                        </h3>
                        <TaskStatusBadge status={task.status} />
                      </div>
                      {task.description ? (
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                          {task.description}
                        </p>
                      ) : null}
                      <p className="mt-2 text-xs text-zinc-400">
                        Updated {formatShortDate(task.updatedAt)}
                      </p>
                    </div>
                    <div className="flex flex-shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggle(task)}
                        className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
                      >
                        Toggle status
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(task);
                          setModalOpen(true);
                        }}
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(task)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col items-stretch justify-between gap-3 border-t border-zinc-100 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center">
                <span>
                  Page {list?.meta.page ?? page} of {totalPages} ·{" "}
                  {list?.meta.total ?? 0} tasks
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages || loading}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <TaskModal
        open={modalOpen}
        task={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleCreateOrUpdate}
      />
    </div>
  );
}
