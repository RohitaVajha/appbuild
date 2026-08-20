import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AppHeader } from '@/components/AppHeader'
import { Filters } from '@/components/Filters'
import { ItemCard } from '@/components/ItemCard'
import { createClient } from '@/lib/supabase/server'
import { attachPhotoUrls } from '@/lib/items'
import { isCategory, isSeason, type Item } from '@/lib/types'

/** Strip characters that would break PostgREST's `or` filter grammar. */
function sanitize(term: string) {
  return term.replace(/[,()*\\%]/g, ' ').trim().slice(0, 80)
}

export default async function WardrobePage({ searchParams }: PageProps<'/wardrobe'>) {
  const params = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const rawQuery = typeof params.q === 'string' ? params.q : ''
  const category = typeof params.category === 'string' ? params.category : ''
  const season = typeof params.season === 'string' ? params.season : ''

  let request = supabase.from('items').select('*').order('created_at', { ascending: false })

  const term = sanitize(rawQuery)
  if (term) {
    request = request.or(
      `name.ilike.%${term}%,brand.ilike.%${term}%,color.ilike.%${term}%`
    )
  }
  if (isCategory(category)) request = request.eq('category', category)
  if (isSeason(season)) request = request.eq('season', season)

  const { data, error } = await request
  const items = await attachPhotoUrls((data ?? []) as Item[])
  const isFiltered = Boolean(rawQuery || category || season)

  return (
    <>
      <AppHeader email={user.email} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-6">
        <Suspense fallback={<div className="mb-5 h-[104px]" />}>
          <Filters total={items.length} />
        </Suspense>

        {error ? (
          <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
            Could not load your wardrobe: {error.message}
          </p>
        ) : items.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <li key={item.id} className="contents">
                <ItemCard item={item} />
              </li>
            ))}
          </ul>
        ) : isFiltered ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <p className="font-medium">Nothing matches those filters.</p>
            <p className="mt-1 text-sm text-muted">Try a broader search.</p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <p className="text-lg font-medium">Your wardrobe is empty</p>
            <p className="mx-auto mt-1.5 max-w-xs text-sm text-muted">
              Add the things you actually reach for first — the rest can follow.
            </p>
            <Link
              href="/wardrobe/new"
              className="mt-5 inline-block rounded-lg bg-accent px-4 py-2.5 font-medium text-accent-contrast transition-opacity hover:opacity-90"
            >
              Add your first item
            </Link>
          </div>
        )}
      </main>
    </>
  )
}
