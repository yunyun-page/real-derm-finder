import apiWorker from './api/index';

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    try {
      if (url.pathname.startsWith('/api/')) {
        return withSecurityHeaders(await apiWorker.fetch(request, env, ctx));
      }

      return withSecurityHeaders(await env.ASSETS.fetch(request));
    } catch (err) {
      console.error(
        JSON.stringify({
          message: 'web_gateway_error',
          path: url.pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return withSecurityHeaders(
        Response.json({ error: 'Upstream service error' }, { status: 502 })
      );
    }
  },
} satisfies ExportedHandler<Env>;
