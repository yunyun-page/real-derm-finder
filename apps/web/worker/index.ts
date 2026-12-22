import apiWorker from './api/index';

const STRICT_TRANSPORT_SECURITY = 'max-age=31536000; includeSubDomains';
const APP_CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://tile.openstreetmap.org https://yunyun.page",
  "connect-src 'self' https://nominatim.openstreetmap.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');
const API_CONTENT_SECURITY_POLICY = "default-src 'none'; frame-ancestors 'none'";

function withSecurityHeaders(response: Response, contentSecurityPolicy: string): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
  headers.set('Strict-Transport-Security', STRICT_TRANSPORT_SECURITY);
  headers.set('Content-Security-Policy', contentSecurityPolicy);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    try {
      if (url.pathname.startsWith('/api/')) {
        return withSecurityHeaders(await apiWorker.fetch(request, env), API_CONTENT_SECURITY_POLICY);
      }

      return withSecurityHeaders(await env.ASSETS.fetch(request), APP_CONTENT_SECURITY_POLICY);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: 'web_gateway_error',
          path: url.pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return withSecurityHeaders(
        Response.json({ error: 'Upstream service error' }, { status: 502 }),
        API_CONTENT_SECURITY_POLICY
      );
    }
  },
} satisfies ExportedHandler<Env>;
