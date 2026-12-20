import { daysAgo } from '@/lib/dates';
import { getRates } from '@/lib/frankfurter';
import { cachedJson, handleError } from '@/lib/http';

const PAIRS = [
  ['EUR', 'USD'],
  ['USD', 'JPY'],
  ['GBP', 'USD'],
  ['USD', 'CHF'],
  ['EUR', 'GBP'],
  ['AUD', 'USD'],
  ['USD', 'CAD'],
  ['NZD', 'USD'],
  ['USD', 'CNY'],
  ['EUR', 'JPY'],
  ['USD', 'INR'],
  ['USD', 'MXN'],
];

const PIVOT = 'USD';
const LOOKBACK_DAYS = 10;

function cross(quotes, base, quote) {
  return quotes.get(quote) / quotes.get(base);
}

export async function GET() {
  const codes = [...new Set(PAIRS.flat())].filter((code) => code !== PIVOT);
  const params = new URLSearchParams({
    base: PIVOT,
    quotes: codes.join(','),
    from: daysAgo(LOOKBACK_DAYS),
  });

  try {
    const rows = await getRates(params);

    const byDate = new Map();
    for (const row of rows) {
      let quotes = byDate.get(row.date);
      if (!quotes) {
        quotes = new Map([[PIVOT, 1]]);
        byDate.set(row.date, quotes);
      }
      quotes.set(row.quote, row.rate);
    }

    const complete = [...byDate.entries()]
      .filter(([, quotes]) => codes.every((code) => quotes.has(code)))
      .sort(([a], [b]) => a.localeCompare(b));

    if (complete.length < 2) {
      return Response.json({ error: 'Not enough recent data for the ticker' }, { status: 502 });
    }

    const [, previous] = complete[complete.length - 2];
    const [date, latest] = complete[complete.length - 1];

    const items = PAIRS.map(([base, quote]) => {
      const rate = cross(latest, base, quote);
      const before = cross(previous, base, quote);
      const change = rate - before;
      return { base, quote, rate, change, changePercent: (change / before) * 100 };
    });

    const body = { date, items };
    return cachedJson(body);
  } catch (error) {
    return handleError(error);
  }
}
