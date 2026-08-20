import Link from 'next/link'
import { CATEGORY_LABELS, type ItemWithPhoto } from '@/lib/types'

export function ItemCard({ item }: { item: ItemWithPhoto }) {
  const details = [CATEGORY_LABELS[item.category], item.color, item.brand]
    .filter(Boolean)
    .join(' · ')

  return (
    <Link
      href={`/wardrobe/${item.id}`}
      className="group overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow)] transition-transform hover:-translate-y-0.5"
    >
      <div className="aspect-square overflow-hidden bg-surface-muted">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed URLs rotate each render, so the optimizer would never cache-hit
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl text-muted/50">
            {item.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className="px-3 py-2.5">
        <p className="truncate text-sm font-medium">{item.name}</p>
        {details && <p className="mt-0.5 truncate text-xs text-muted">{details}</p>}
      </div>
    </Link>
  )
}
