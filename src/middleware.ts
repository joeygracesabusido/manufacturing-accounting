export { default } from 'next-auth/middleware'

export const config = {
  matcher: ['/dashboard/:path*', '/accounts/:path*', '/transactions/:path*', '/inventory/:path*', '/customers/:path*', '/vendors/:path*', '/projects/:path*', '/reports/:path*', '/settings/:path*'],
}