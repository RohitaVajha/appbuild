import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ItemForm } from '@/components/ItemForm'
import { createClient } from '@/lib/supabase/server'
import { createItem } from '@/app/wardrobe/actions'

export default async function NewItemPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-5 py-6">
      <Link href="/wardrobe" className="text-sm text-muted hover:text-foreground">
        ← Wardrobe
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-semibold tracking-tight">Add an item</h1>
      <ItemForm userId={user.id} action={createItem} submitLabel="Save item" />
    </main>
  )
}
