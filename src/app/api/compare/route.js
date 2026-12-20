import { getRates } from '@/lib/frankfurter';
import { badRequest, cachedJson, handleError, parseCode } from '@/lib/http';

const MAX_QUOTES = 10;

export async function GET(req) {
  const params = req.nextUrl.searchParams;
  const from = parseCode(params.get('from'));
  const requested = (params.get('to') ?? '').split(',').filter(Boolean).map(parseCode);

  if (!from || requested.length === 0 || requested.includes(null)) {
    return badRequest('Missing or invalid currency code');
  }

  const quotes = [...new Set(requested)].filter((code) => code !== from);
  if (quotes.length > MAX_QUOTES) {
    return badRequest(`At most ${MAX_QUOTES} currencies can be compared`);
  }
  if (quotes.length === 0) {
    return cachedJson({ base: from, date: null, rates: [] });
  }

  try {
    const rows = await getRates(new URLSearchParams({ base: from, quotes: quotes.join(',') }));
    const rateByQuote = new Map(rows.map((row) => [row.quote, row.rate]));

    const rates = quotes
      .filter((quote) => rateByQuote.has(quote))
      .map((quote) => ({ quote, rate: rateByQuote.get(quote) }));

    return cachedJson({ base: from, date: rows[0]?.date ?? null, rates });
  } catch (error) {
    return handleError(error);
  }
}
