const MAX_INTEGER_DIGITS = 12;
const MAX_DECIMALS = 2;

export function sanitizeAmount(input) {
  const cleaned = input.replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');

  let integer = (dot === -1 ? cleaned : cleaned.slice(0, dot))
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_INTEGER_DIGITS);
  if (dot === -1) return integer;

  const decimals = cleaned
    .slice(dot + 1)
    .replace(/\./g, '')
    .slice(0, MAX_DECIMALS);
  if (integer === '') integer = '0';
  return `${integer}.${decimals}`;
}

export function formatAmountInput(raw) {
  if (!raw) return '';
  const [integer, decimals] = raw.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decimals === undefined ? grouped : `${grouped}.${decimals}`;
}

export function parseAmount(raw) {
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function caretAfter(formatted, count) {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (formatted[i] !== ',') seen++;
    if (seen === count) return i + 1;
  }
  return formatted.length;
}
