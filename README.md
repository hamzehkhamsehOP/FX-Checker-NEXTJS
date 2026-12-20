# FX Checker (JavaScript)

Currency converter with rate history, built on Next.js (App Router) and the
[Frankfurter API](https://frankfurter.dev) (end-of-day reference rates, no API key).
Plain JavaScript.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
npm test         # unit tests for the pure helpers (Node's built-in test runner)
```

## How it's built

- **API routes** (`src/app/api/*`) proxy Frankfurter, validate input and cache upstream
  responses (`next.revalidate`) plus a short browser cache.
  - `GET /api/currencies`: fiat currencies, sorted by code
  - `GET /api/rate?from=USD&to=EUR`: latest rate for a pair
  - `GET /api/history?from=USD&to=EUR&range=1M`: points plus open / last / change for
    `1D 1W 1M 3M 1Y 5Y` (5Y uses weekly points)
  - `GET /api/ticker`: major pairs and their change since the previous close
- **State** lives in React Context (`src/context`), wired up in `src/app/providers.jsx`:
  - `CurrenciesContext`: the currency list
  - `ConverterContext`: amount, pair, rate (a reducer; requests are aborted when the pair changes)
  - `HistoryContext`: selected range and history data for the converter's pair
- **Modals** render through a React portal into `#modal-root` (see `app/layout.jsx` and
  `components/Modal`): focus moves in and is trapped, Escape or a backdrop click closes,
  and page scroll is locked while open.
- **Styling** uses CSS Modules per component; design tokens are CSS variables in
  `src/app/globals.css`.
- **Chart** is a small hand-written SVG (`components/History/RateChart.jsx`), with no chart
  library. Hover, or focus it and use the arrow keys, to read individual days.

Flags come from [flagcdn.com](https://flagcdn.com); shared currencies (XAF, XOF, XDR…) show
their initial instead.
