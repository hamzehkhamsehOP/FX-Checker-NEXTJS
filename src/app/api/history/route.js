import { startDateFor } from '@/lib/dates';
import { getRates, RANGES } from '@/lib/frankfurter';
import { badRequest, cachedJson, handleError, parseCode } from '@/lib/http';

export async function GET(req) {
  const params = req.nextUrl.searchParams;
  const from = parseCode(params.get('from'));
  const to = parseCode(params.get('to'));
  const range = params.get('range') ?? '1M';

  if (!from || !to) return badRequest('Missing or invalid currency code');
  if (from === to) return badRequest('From and To currency codes cannot be the same');
  if (!RANGES.includes(range)) return badRequest(`range must be one of ${RANGES.join(', ')}`);

  const upstream = new URLSearchParams({ base: from, quotes: to, from: startDateFor(range) });
  if (range === '5Y') upstream.set('group', 'week');

  try {
    const rows = await getRates(upstream);
    let points = rows
      .filter((r) => r.quote === to)
      .map((r) => ({ date: r.date, rate: r.rate }))
      .sort((a, b) => a.date.localeCompare(b.date));

    if (range === '1D') points = points.slice(-2);

    if (points.length === 0) {
      return Response.json({ error: 'No data for this range' }, { status: 404 });
    }

    const open = points[0].rate;
    const last = points[points.length - 1].rate;
    const change = last - open;

    const body = {
      base: from,
      quote: to,
      range,
      open,
      points,
      last,
      change,
      changePercent: (change / open) * 100,
    };
    return cachedJson(body);
  } catch (error) {
    return handleError(error);
  }
}
