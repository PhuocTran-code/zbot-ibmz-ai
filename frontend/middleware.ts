import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'

const PUBLIC_PATHS = ['/login', '/api/login']

function expectedToken(): string {
  const pwd = process.env.SITE_PASSWORD ?? ''
  return createHash('sha256').update(pwd).digest('hex')
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (PUBLIC_PATHS.some(p => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  const token = req.cookies.get('zbot_auth')?.value
  if (token && token === expectedToken()) {
    return NextResponse.next()
  }

  const loginUrl = req.nextUrl.clone()
  loginUrl.pathname = '/login'
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
