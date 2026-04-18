/**
 * Middleware for session management and Supabase auth refresh
 * 
 * NOTE: The "middleware" file convention is deprecated in Next.js 16+.
 * Future versions should migrate to the "proxy" convention pattern.
 * See: https://nextjs.org/docs/messages/middleware-to-proxy
 * 
 * For now, this pattern continues to work for session refresh and auth flows.
 */
import { updateSession } from '@/lib/supabase/middleware'
import { type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
