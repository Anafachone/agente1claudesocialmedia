import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Edge-compatible JWT verification (cannot import from auth.ts which uses next/headers)
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback-secret-change-this-in-production'
);

const PUBLIC_PATHS = ['/login', '/api/auth/login', '/_next', '/favicon.ico', '/logo'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow all API routes (auth handled inside each route)
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('afm-session')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const user = payload as { id: string; role: string; slug?: string; name: string };

    // Admin-only routes
    if (pathname.startsWith('/admin') && user.role !== 'admin') {
      return NextResponse.redirect(new URL(`/dashboard/${user.slug}`, request.url));
    }

    // Clients can only see their own dashboard
    if (pathname.startsWith('/dashboard/') && user.role === 'client') {
      const slugInPath = pathname.split('/')[2];
      if (slugInPath && slugInPath !== user.slug) {
        return NextResponse.redirect(new URL(`/dashboard/${user.slug}`, request.url));
      }
    }

    return NextResponse.next();
  } catch {
    // Invalid token — clear cookie and redirect to login
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('afm-session');
    return response;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg|.*\\.svg).*)'],
};
