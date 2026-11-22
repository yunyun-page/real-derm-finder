export function getCorsHeaders(request: Request, allowedOrigins?: string): Record<string, string> {
  const origin = request.headers.get('Origin') || '*';
  let allowOrigin = '*';

  if (allowedOrigins && allowedOrigins !== '*') {
    const list = allowedOrigins
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (list.includes(origin)) {
      allowOrigin = origin;
    } else if (list.length > 0) {
      allowOrigin = list[0];
    }
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Sync-Secret',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function handlePreflight(request: Request, allowedOrigins?: string): Response {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(request, allowedOrigins),
  });
}

export function jsonWithCors(
  data: unknown,
  init: ResponseInit,
  request: Request,
  allowedOrigins?: string
): Response {
  const headers = new Headers(init.headers);
  const cors = getCorsHeaders(request, allowedOrigins);
  for (const [key, value] of Object.entries(cors)) {
    headers.set(key, value);
  }
  headers.set('Content-Type', 'application/json; charset=utf-8');

  return new Response(JSON.stringify(data), {
    ...init,
    headers,
  });
}
