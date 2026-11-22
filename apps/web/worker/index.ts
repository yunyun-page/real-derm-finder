export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    try {
      if (url.pathname.startsWith('/api/')) {
        return await env.API.fetch(request);
      }

      return await env.ASSETS.fetch(request);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: 'web_gateway_error',
          path: url.pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return Response.json({ error: 'Upstream service error' }, { status: 502 });
    }
  },
} satisfies ExportedHandler<Env>;
