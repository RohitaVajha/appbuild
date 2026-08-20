export const CATEGORIES = [
  'top',
  'bottom',
  'dress',
  'outerwear',
  'footwear',
  'accessory',
  'other',
] as const

export const SEASONS = ['all', 'summer', 'winter', 'monsoon'] as const

export type Category = (typeof CATEGORIES)[number]
export type Season = (typeof SEASONS)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  top: 'Top',
  bottom: 'Bottom',
  dress: 'Dress',
  outerwear: 'Outerwear',
  footwear: 'Footwear',
  accessory: 'Accessory',
  other: 'Other',
}

export const SEASON_LABELS: Record<Season, string> = {
  all: 'All seasons',
  summer: 'Summer',
  winter: 'Winter',
  monsoon: 'Monsoon',
}

/** Swatches offered in the colour picker; free text is also allowed. */
export const COLOR_SWATCHES = [
  { name: 'Black', hex: '#1c1c1e' },
  { name: 'White', hex: '#f7f7f5' },
  { name: 'Grey', hex: '#9a9a9e' },
  { name: 'Beige', hex: '#d9c7ab' },
  { name: 'Brown', hex: '#7a5236' },
  { name: 'Red', hex: '#c0392b' },
  { name: 'Pink', hex: '#e79ab4' },
  { name: 'Orange', hex: '#e2703a' },
  { name: 'Yellow', hex: '#e8c33f' },
  { name: 'Green', hex: '#4f7a4a' },
  { name: 'Blue', hex: '#3a6ea5' },
  { name: 'Navy', hex: '#25334d' },
  { name: 'Purple', hex: '#7a5aa3' },
  { name: 'Multi', hex: 'linear-gradient(135deg,#c0392b,#e8c33f,#4f7a4a,#3a6ea5)' },
] as const

export type Item = {
  id: string
  user_id: string
  name: string
  category: Category
  color: string | null
  season: Season
  brand: string | null
  size: string | null
  cost: number | null
  notes: string | null
  image_path: string | null
  times_worn: number
  last_worn_at: string | null
  created_at: string
  updated_at: string
}

/** An item plus a short-lived signed URL for its photo. */
export type ItemWithPhoto = Item & { imageUrl: string | null }

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

export function isSeason(value: unknown): value is Season {
  return typeof value === 'string' && (SEASONS as readonly string[]).includes(value)
}
