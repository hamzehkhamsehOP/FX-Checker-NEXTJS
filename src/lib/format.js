const numberFormats = new Map();

function fixed(decimals) {
  let format = numberFormats.get(decimals);
  if (!format) {
    format = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    numberFormats.set(decimals, format);
  }
  return format;
}

export function rateDecimals(rate) {
  const abs = Math.abs(rate);
  if (abs >= 100) return 2;
  if (abs >= 0.01) return 4;
  return 6;
}

export function formatRate(rate, decimals = rateDecimals(rate)) {
  return fixed(decimals).format(rate);
}

export function formatAmount(value) {
  return fixed(2).format(value);
}

function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function trendOf(value, decimals) {
  const rounded = roundTo(value, decimals);
  if (rounded > 0) return 'up';
  if (rounded < 0) return 'down';
  return 'flat';
}

export function formatSigned(value, decimals, suffix = '') {
  const rounded = roundTo(value, decimals);
  const sign = rounded > 0 ? '+' : rounded < 0 ? '-' : '';
  return `${sign}${fixed(decimals).format(Math.abs(rounded))}${suffix}`;
}

export const TREND_ARROW = { up: '▲', down: '▼', flat: '' };

function parseDay(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`);
}

const dayMonth = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDay(isoDate) {
  return dayMonth.format(parseDay(isoDate));
}

export function formatMonth(isoDate) {
  return monthYear.format(parseDay(isoDate));
}

export function formatFullDate(isoDate) {
  return fullDate.format(parseDay(isoDate));
}
