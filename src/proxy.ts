import { getToken } from 'next-auth/jwt'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * El Score OS — Route protection middleware.
 *
 * Strategy: DENY by default.
 * - Only /login is public.
 * - Every other route requires an authenticated session.
 * - getToken() validates the JWT locally — no extra network call.
 */
export async function proxy(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET ?? 'dev-secret-change-in-production',
  })
  const isAuthenticated = !!token

  const { pathname } = request.nextUrl
  const isLoginRoute = pathname === '/login'
  // NextAuth internal API routes must be accessible without auth
  const isNextAuthRoute = pathname.startsWith('/api/auth/')
  // ui-preview is a developer page — only bypass auth in development environments
  const isPreviewRoute = process.env.NODE_ENV === 'development' && pathname.startsWith('/ui-preview')

  // Authenticated user hitting /login → send to dashboard
  if (isAuthenticated && isLoginRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  // Allow NextAuth internal routes through (login flow, session, etc.)
  if (isNextAuthRoute) {
    return NextResponse.next({ request })
  }

  // Unauthenticated user hitting any protected route → send to login
  if (!isAuthenticated && !isLoginRoute && !isPreviewRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return NextResponse.next({ request })
}

export const config = {
  matcher: [
    /*
     * Run on all paths except:
     * - _next/static  (static assets)
     * - _next/image   (image optimisation)
     * - favicon.ico and common static file extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
  ],
}