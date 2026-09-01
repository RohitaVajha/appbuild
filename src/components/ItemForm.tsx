'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { PhotoInput } from '@/components/PhotoInput'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  COLOR_SWATCHES,
  SEASONS,
  SEASON_LABELS,
  type ItemWithPhoto,
} from '@/lib/types'
import type { FormState } from '@/app/wardrobe/actions'

const FIELD =
  'w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-accent focus:ring-2 focus:ring-accent/25'

type Props = {
  userId: string
  action: (state: FormState, formData: FormData) => Promise<FormState>
  item?: ItemWithPhoto
  submitLabel: string
}

export function ItemForm({ userId, action, item, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {
    error: null,
  })
  const [color, setColor] = useState(item?.color ?? '')

  return (
    <form action={formAction} className="space-y-6">
      {item && <input type="hidden" name="id" value={item.id} />}

      <PhotoInput
        userId={userId}
        initialPath={item?.image_path ?? null}
        initialUrl={item?.imageUrl ?? null}
      />

      <div>
        {/* Every other field is labelled "(optional)", so an unmarked Name gave
            no clue it was the one that blocks submitting. Leaving it empty only
            raised a native tooltip, which is easy to miss on a phone. */}
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
          Name <span className="font-normal text-muted">(required)</span>
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={120}
          defaultValue={item?.name}
          placeholder="Blue linen shirt"
          className={FIELD}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={item?.category ?? 'top'}
            className={FIELD}
          >
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {CATEGORY_LABELS[value]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="season" className="mb-1.5 block text-sm font-medium">
            Season
          </label>
          <select
            id="season"
            name="season"
            defaultValue={item?.season ?? 'all'}
            className={FIELD}
          >
            {SEASONS.map((value) => (
              <option key={value} value={value}>
                {SEASON_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="color" className="mb-1.5 block text-sm font-medium">
          Colour
        </label>
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {COLOR_SWATCHES.map((swatch) => {
            const selected = color.toLowerCase() === swatch.name.toLowerCase()
            return (
              <button
                key={swatch.name}
                type="button"
                title={swatch.name}
                aria-label={swatch.name}
                aria-pressed={selected}
                onClick={() => setColor(selected ? '' : swatch.name)}
                style={{ background: swatch.hex }}
                className={`h-8 w-8 rounded-full border transition-transform ${
                  selected
                    ? 'scale-110 border-accent ring-2 ring-accent/40'
                    : 'border-border hover:scale-105'
                }`}
              />
            )
          })}
        </div>
        <input
          id="color"
          name="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          maxLength={40}
          placeholder="Or type a colour"
          className={FIELD}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="brand" className="mb-1.5 block text-sm font-medium">
            Brand <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="brand"
            name="brand"
            maxLength={60}
            defaultValue={item?.brand ?? ''}
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor="size" className="mb-1.5 block text-sm font-medium">
            Size <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="size"
            name="size"
            maxLength={20}
            defaultValue={item?.size ?? ''}
            className={FIELD}
          />
        </div>
      </div>

      <div>
        <label htmlFor="cost" className="mb-1.5 block text-sm font-medium">
          Cost <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="cost"
          name="cost"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          defaultValue={item?.cost ?? ''}
          placeholder="0.00"
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="notes" className="mb-1.5 block text-sm font-medium">
          Notes <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={2000}
          defaultValue={item?.notes ?? ''}
          placeholder="Dry clean only. Gift from Amma."
          className={`${FIELD} resize-y`}
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-lg bg-accent px-4 py-2.5 font-medium text-accent-contrast transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? 'Saving…' : submitLabel}
        </button>
        <Link
          href="/wardrobe"
          className="rounded-lg border border-border px-4 py-2.5 transition-colors hover:bg-surface-muted"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}
