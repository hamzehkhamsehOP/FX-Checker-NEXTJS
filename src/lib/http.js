import { UpstreamError } from './frankfurter';

export function parseCode(value) {
  if (!value) return null;
  const code = value.trim().toUpperCase();

  return /^[A-Z]{3}$/.test(code) ? code : null;
}

export function badRequest(message) {
  return Response.json({ error: message }, { status: 400 });
}

export function cachedJson(body, maxAge = 300) {
  return Response.json(body, {
    headers: { 'Cache-Control': `public, max-age=${maxAge}, stale-while-revalidate=3600` },
  });
}

function clientStatus(upstreamStatus) {
  if (upstreamStatus === 422) return 400;
  if (upstreamStatus >= 500 && upstreamStatus !== 504) return 502;
  return upstreamStatus;
}

export function handleError(err) {
  if (err instanceof UpstreamError) {
    return Response.json({ error: err.message }, { status: clientStatus(err.status) });
  }
  console.error(err);
  return Response.json({ error: 'Internal Server Error' }, { status: 500 });
}
