'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PHOTO_BUCKET } from '@/lib/items'
import { isCategory, isSeason } from '@/lib/types'

export type FormState = { error: string | null }

function text(formData: FormData, key: string): string | null {
  const raw = formData.get(key)
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  return trimmed.length > 0 ? trimmed : null
}

type ParsedItem = {
  name: string
  category: string
  season: string
  color: string | null
  brand: string | null
  size: string | null
  cost: number | null
  notes: string | null
  image_path: string | null
}

function parseItem(formData: FormData, userId: string): ParsedItem | string {
  const name = text(formData, 'name')
  if (!name) return 'Give the item a name.'
  if (name.length > 120) return 'That name is too long (120 characters max).'

  const category = text(formData, 'category') ?? 'other'
  if (!isCategory(category)) return 'Pick a valid category.'

  const season = text(formData, 'season') ?? 'all'
  if (!isSeason(season)) return 'Pick a valid season.'

  const costRaw = text(formData, 'cost')
  let cost: number | null = null
  if (costRaw !== null) {
    const parsed = Number(costRaw)
    if (!Number.isFinite(parsed) || parsed < 0) return 'Cost must be a positive number.'
    cost = Math.round(parsed * 100) / 100
  }

  // The client uploads photos directly to storage, so verify the returned path
  // really sits in this user's folder before trusting it.
  const imagePath = text(formData, 'image_path')
  if (imagePath !== null && !imagePath.startsWith(`${userId}/`)) {
    return 'That photo could not be attached.'
  }

  return {
    name,
    category,
    season,
    color: text(formData, 'color'),
    brand: text(formData, 'brand'),
    size: text(formData, 'size'),
    cost,
    notes: text(formData, 'notes'),
    image_path: imagePath,
  }
}

/** Best-effort cleanup; a stranded file is not worth failing the request over. */
async function removePhoto(
  supabase: Awaited<ReturnType<typeof createClient>>,
  path: string | null | undefined
) {
  if (!path) return
  await supabase.storage.from(PHOTO_BUCKET).remove([path])
}

export async function createItem(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Your session expired. Sign in again.' }

  const parsed = parseItem(formData, user.id)
  if (typeof parsed === 'string') return { error: parsed }

  const { error } = await supabase.from('items').insert({ ...parsed, user_id: user.id })
  if (error) return { error: error.message }

  revalidatePath('/wardrobe')
  redirect('/wardrobe')
}

export async function updateItem(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const id = formData.get('id')
  if (typeof id !== 'string' || !id) return { error: 'Missing item id.' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Your session expired. Sign in again.' }

  const parsed = parseItem(formData, user.id)
  if (typeof parsed === 'string') return { error: parsed }

  const { data: existing, error: readError } = await supabase
    .from('items')
    .select('image_path')
    .eq('id', id)
    .maybeSingle()
  if (readError) return { error: readError.message }
  if (!existing) return { error: 'That item no longer exists.' }

  const { error } = await supabase.from('items').update(parsed).eq('id', id)
  if (error) return { error: error.message }

  // Only drop the old file once the row no longer points at it.
  if (existing.image_path && existing.image_path !== parsed.image_path) {
    await removePhoto(supabase, existing.image_path)
  }

  revalidatePath('/wardrobe')
  redirect('/wardrobe')
}

export async function deleteItem(formData: FormData): Promise<void> {
  const id = formData.get('id')
  if (typeof id !== 'string' || !id) return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: existing } = await supabase
    .from('items')
    .select('image_path')
    .eq('id', id)
    .maybeSingle()

  // RLS scopes this to the signed-in user's own rows.
  const { error } = await supabase.from('items').delete().eq('id', id)
  if (error) return

  await removePhoto(supabase, existing?.image_path)

  revalidatePath('/wardrobe')
  redirect('/wardrobe')
}
