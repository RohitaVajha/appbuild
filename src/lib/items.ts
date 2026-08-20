import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { Item, ItemWithPhoto } from '@/lib/types'

export const PHOTO_BUCKET = 'wardrobe'
const SIGNED_URL_TTL_SECONDS = 60 * 60

/**
 * Photos live in a private bucket, so every render mints short-lived signed
 * URLs. Signed in one batch to keep this to a single round trip.
 */
export async function attachPhotoUrls(items: Item[]): Promise<ItemWithPhoto[]> {
  const paths = items
    .map((item) => item.image_path)
    .filter((path): path is string => Boolean(path))

  if (paths.length === 0) {
    return items.map((item) => ({ ...item, imageUrl: null }))
  }

  const supabase = await createClient()
  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS)

  // A failure here should degrade to "no photo", never break the page.
  const urlByPath = new Map<string, string>()
  if (!error && data) {
    for (const entry of data) {
      if (entry.path && entry.signedUrl) urlByPath.set(entry.path, entry.signedUrl)
    }
  }

  return items.map((item) => ({
    ...item,
    imageUrl: item.image_path ? (urlByPath.get(item.image_path) ?? null) : null,
  }))
}
