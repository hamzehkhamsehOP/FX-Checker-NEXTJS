const BASE_URL = 'https://api.frankfurter.dev/v2';
const TIMEOUT_MS = 10_000;

const ONE_HOUR = 60 * 60;
const ONE_DAY = 24 * ONE_HOUR;

export const RANGES = ['1D', '1W', '1M', '3M', '1Y', '5Y'];

/** A failure on Frankfurter's side, or reaching it. `status` is the HTTP status to report. */
export class UpstreamError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'UpstreamError';
    this.status = status;
  }
}

async function get(path, revalidate) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    // fetch only throws when no response arrived: a timeout, DNS failure or refused connection.
    if (error.name === 'TimeoutError') {
      throw new UpstreamError('The exchange-rate service took too long to respond', 504);
    }
    throw new UpstreamError('The exchange-rate service is unreachable', 502);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new UpstreamError(body?.message ?? `Frankfurter API error: ${res.statusText}`, res.status);
  }
  return res.json();
}

export function getCurrencies() {
  return get('/currencies', ONE_DAY);
}

export function getPairRate(base, quote) {
  return get(`/rate/${base}/${quote}`, ONE_HOUR);
}

export function getRates(params) {
  return get(`/rates?${params}`, ONE_HOUR);
}
