import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
            Track A · Next.js
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            Your tasks, synced with a secure API
          </h1>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
            Sign in to manage tasks with filtering, search, and full CRUD backed by
            JWT access and refresh tokens.
          </p>
          <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/register"
              className="rounded-xl bg-emerald-600 px-6 py-3 text-center font-semibold text-white shadow-sm hover:bg-emerald-500"
            >
              Create account
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-zinc-300 bg-white px-6 py-3 text-center font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Log in
            </Link>
            <Link
              href="/tasks"
              className="rounded-xl border border-transparent px-6 py-3 text-center font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
            >
              Open dashboard →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
