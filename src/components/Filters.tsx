'use client'

import { useEffect, useState, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { CATEGORIES, CATEGORY_LABELS, SEASONS, SEASON_LABELS } from '@/lib/types'

const CONTROL =
  'rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/25'

const SEARCH_DEBOUNCE_MS = 250

export function Filters({ total }: { total: number }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const queryParam = searchParams.get('q') ?? ''
  const [query, setQuery] = useState(queryParam)
  const [syncedParam, setSyncedParam] = useState(queryParam)

  // When `q` changes from outside the box — back button, "Clear filters" —
  // adopt it during render rather than in an effect.
  if (queryParam !== syncedParam) {
    setSyncedParam(queryParam)
    setQuery(queryParam)
  }

  function navigate(next: URLSearchParams) {
    const search = next.toString()
    startTransition(() => {
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false })
    })
  }

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    navigate(next)
  }

  // Debounce typing so each keystroke does not hit the database.
  useEffect(() => {
    if (query === queryParam) return

    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams.toString())
      if (query) next.set('q', query)
      else next.delete('q')

      const search = next.toString()
      startTransition(() => {
        router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false })
      })
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [query, queryParam, searchParams, pathname, router])

  const category = searchParams.get('category') ?? ''
  const season = searchParams.get('season') ?? ''
  const hasFilters = Boolean(queryParam || category || season)

  return (
    <div className="mb-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, brand, colour…"
          aria-label="Search your wardrobe"
          // Own row on a phone: sharing with both selects squeezed this to a
          // few characters. From sm up there is room for all three inline.
          className={`${CONTROL} min-w-0 basis-full sm:flex-1 sm:basis-auto`}
        />
        <select
          value={category}
          onChange={(e) => setParam('category', e.target.value)}
          aria-label="Filter by category"
          className={`${CONTROL} min-w-0 flex-1 sm:flex-none`}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {CATEGORY_LABELS[value]}
            </option>
          ))}
        </select>
        <select
          value={season}
          onChange={(e) => setParam('season', e.target.value)}
          aria-label="Filter by season"
          className={`${CONTROL} min-w-0 flex-1 sm:flex-none`}
        >
          <option value="">Any season</option>
          {SEASONS.map((value) => (
            <option key={value} value={value}>
              {SEASON_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-3 text-sm text-muted">
        <span aria-live="polite">
          {isPending ? 'Filtering…' : `${total} ${total === 1 ? 'item' : 'items'}`}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => navigate(new URLSearchParams())}
            className="text-accent underline-offset-4 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
