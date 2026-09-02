import Link from 'next/link'

export function AppHeader({ email }: { email?: string }) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
        <Link href="/wardrobe" className="text-lg font-semibold tracking-tight">
          Wardrobe
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/wardrobe/new"
            className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-contrast transition-opacity hover:opacity-90"
          >
            Add item
          </Link>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              title={email ? `Signed in as ${email}` : 'Sign out'}
              className="rounded-lg border border-border px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
