'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const MAX_EDGE = 1600
const JPEG_QUALITY = 0.85

/**
 * Shrinks a phone photo before upload. A 4 MB camera shot lands around 200 KB,
 * which keeps the free storage tier going a very long way. Falls back to the
 * original file if the browser cannot decode it (e.g. an exotic HEIC).
 */
async function downscale(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return file

    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
    )
    return blob ?? file
  } catch {
    return file
  }
}

type Props = {
  userId: string
  /** Existing photo path, when editing. */
  initialPath?: string | null
  /** Signed URL for the existing photo. */
  initialUrl?: string | null
}

export function PhotoInput({ userId, initialPath = null, initialUrl = null }: Props) {
  const inputId = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const [path, setPath] = useState<string | null>(initialPath)
  const [preview, setPreview] = useState<string | null>(initialUrl)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  // Release any blob: URL we created for the local preview.
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  function setLocalPreview(blob: Blob) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(blob)
    objectUrlRef.current = url
    setPreview(url)
  }

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError(null)

    try {
      const blob = await downscale(file)
      setLocalPreview(blob)

      const objectPath = `${userId}/${crypto.randomUUID()}.jpg`
      const supabase = createClient()
      const { error: uploadError } = await supabase.storage
        .from('wardrobe')
        .upload(objectPath, blob, { contentType: 'image/jpeg', upsert: false })

      if (uploadError) {
        setError(uploadError.message)
        setUploading(false)
        return
      }

      setPath(objectPath)
    } catch {
      setError('That photo could not be read. Try another one.')
    } finally {
      setUploading(false)
    }
  }

  function clearPhoto() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setPath(null)
    setPreview(null)
    setError(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium">Photo</span>

      {/* The saved storage path travels with the form; the file itself never
          passes through the server. */}
      <input type="hidden" name="image_path" value={path ?? ''} />

      <div className="flex items-start gap-4">
        <label
          htmlFor={inputId}
          className="relative flex h-32 w-32 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-surface-muted text-center text-xs text-muted transition-colors hover:border-accent"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- signed URLs rotate each render, so the optimizer would never cache-hit
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="px-2">
              {uploading ? 'Uploading…' : 'Tap to add a photo'}
            </span>
          )}
          {uploading && preview && (
            <span className="absolute inset-0 flex items-center justify-center bg-background/70 text-xs">
              Uploading…
            </span>
          )}
        </label>

        <div className="flex flex-col gap-2 pt-1">
          <input
            ref={fileRef}
            id={inputId}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleChange}
            className="sr-only"
          />
          <label
            htmlFor={inputId}
            className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-center text-sm transition-colors hover:bg-surface-muted"
          >
            {preview ? 'Replace' : 'Choose photo'}
          </label>
          {preview && (
            <button
              type="button"
              onClick={clearPhoto}
              className="rounded-lg px-3 py-1.5 text-sm text-muted transition-colors hover:text-danger"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
