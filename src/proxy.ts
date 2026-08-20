import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { supabaseEnv } from '@/lib/supabase/env'

/** Routes reachable without a session. Everything else redirects to /login. */
const PUBLIC_ROUTES = ['/login', '/auth']

export async function proxy(request: NextRequest) {
  // Start from a passthrough response so refreshed auth cookies land on both
  // the outgoing request (for this render) and the browser (for the next one).
  let response = NextResponse.next({ request })
  const { url: supabaseUrl, key: supabaseKey } = supabaseEnv()

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value)
          }
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
        },
      },
    }
  )

  // Do not run code between createServerClient and getUser(): getUser()
  // revalidates the token with Supabase and is what keeps the session alive.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  const isPublic = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )

  if (!user && !isPublic) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    return NextResponse.redirect(url)
  }

  if (user && pathname === '/login') {
    const url = request.nextUrl.clone()
    url.pathname = '/wardrobe'
    url.search = ''
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Every path except Next internals and static assets, so the session is
     * refreshed on normal navigations but not on every image request.
     */
    '/((?!_next/static|_next/image|favicon.ico|icon-.*\\.png|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
