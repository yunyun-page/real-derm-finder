export function getCorsHeaders(request: Request, allowedOrigins?: string): Record<string, string> {
  const origin = request.headers.get('Origin')?.trim() || null;
  const list = (allowedOrigins ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };

  if (origin) {
    if (list.includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin;
    } else if (list.includes('*')) {
      headers['Access-Control-Allow-Origin'] = '*';
    }
  }

  return headers;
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
