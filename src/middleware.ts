import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const PUBLIC_PATHS = ['/login', '/api/auth/login', '/_next', '/favicon.ico', '/logo'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Allow API routes that don't need auth (add as needed)
  if (pathname.startsWith('/api/') && !pathname.startsWith('/api/auth/logout')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('afm-session')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const user = await verifyToken(token);

  if (!user) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('afm-session');
    return response;
  }

  // Admin-only routes
  if (pathname.startsWith('/admin') && user.role !== 'admin') {
    return NextResponse.redirect(new URL(`/dashboard/${user.slug}`, request.url));
  }

  // Client dashboard — redirect to their own slug
  if (pathname === '/dashboard' && user.role === 'client') {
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
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg|.*\\.svg).*)'],
};
