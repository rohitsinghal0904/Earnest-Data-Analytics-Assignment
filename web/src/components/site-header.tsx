import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          Taskboard
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm font-medium">
          <Link
            href="/login"
            className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-white hover:bg-emerald-500"
          >
            Sign up
          </Link>
        </nav>
      </div>
    </header>
  );
}
