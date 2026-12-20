import { getCurrencies } from '@/lib/frankfurter';
import { cachedJson, handleError } from '@/lib/http';

export async function GET() {
  try {
    const raw = await getCurrencies();
    const currencies = raw
      .filter((c) => c.type === 'currency')
      .map((c) => ({ code: c.iso_code, name: c.name, symbol: c.symbol }))
      .sort((a, b) => a.code.localeCompare(b.code));

    return cachedJson(currencies, 3600);
  } catch (error) {
    return handleError(error);
  }
}
