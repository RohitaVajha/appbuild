const HELP =
  'Locally: copy .env.example to .env.local and fill it in from Supabase → Project Settings → Data API. ' +
  'On Vercel: add it under Settings → Environment Variables, then redeploy.'

/**
 * Read at call time rather than module load: Next inlines NEXT_PUBLIC_* at
 * build time, and throwing during module evaluation would fail the build
 * instead of surfacing a readable error to whoever is running the app.
 */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url) throw new Error(`Missing NEXT_PUBLIC_SUPABASE_URL. ${HELP}`)
  if (!key) throw new Error(`Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. ${HELP}`)

  return { url, key }
}
