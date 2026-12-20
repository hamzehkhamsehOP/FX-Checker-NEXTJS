const RANGE_DAYS = {

  '1D': 4,
  '1W': 7,
  '1M': 31,
  '3M': 92,
  '1Y': 366,
  '5Y': 1827,
};

export function daysAgo(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

export function startDateFor(range) {
  return daysAgo(RANGE_DAYS[range]);
}
