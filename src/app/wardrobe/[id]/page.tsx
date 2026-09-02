import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ItemForm } from '@/components/ItemForm'
import { createClient } from '@/lib/supabase/server'
import { attachPhotoUrls } from '@/lib/items'
import { updateItem, deleteItem } from '@/app/wardrobe/actions'
import type { Item } from '@/lib/types'

export default async function EditItemPage({ params }: PageProps<'/wardrobe/[id]'>) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // RLS keeps this scoped to the signed-in user, so a miss is a genuine 404.
  const { data } = await supabase.from('items').select('*').eq('id', id).maybeSingle()
  if (!data) notFound()

  const [item] = await attachPhotoUrls([data as Item])

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-5 py-6">
      <Link href="/wardrobe" className="text-sm text-muted hover:text-foreground">
        ← Wardrobe
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-semibold tracking-tight">Edit item</h1>

      <ItemForm userId={user.id} action={updateItem} item={item} submitLabel="Save changes" />

      <form action={deleteItem} className="mt-8 border-t border-border pt-6">
        <input type="hidden" name="id" value={item.id} />
        <button
          type="submit"
          className="text-sm text-muted transition-colors hover:text-danger"
        >
          Delete this item
        </button>
        <p className="mt-1 text-xs text-muted">
          Removes the item and its photo for good.
        </p>
      </form>
    </main>
  )
}
