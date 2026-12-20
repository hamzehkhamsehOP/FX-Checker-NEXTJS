import { getPairRate } from '@/lib/frankfurter';
import { badRequest, cachedJson, handleError, parseCode } from '@/lib/http';

export async function GET(req) {
  const params = req.nextUrl.searchParams;
  const from = parseCode(params.get('from'));
  const to = parseCode(params.get('to'));

  if (!from || !to) {
    return badRequest('Missing or invalid currency code');
  }

  try {
    const rate = await getPairRate(from, to);
    return cachedJson(rate);
  } catch (error) {
    return handleError(error);
  }
}
