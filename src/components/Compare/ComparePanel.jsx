'use client';

import { useConverter } from '@/context/ConverterContext';
import { useCurrencies } from '@/context/CurrenciesContext';
import { parseAmount } from '@/lib/amount';
import { errorMessage, fetchJson, isAbortError } from '@/lib/api';
import { formatAmount, formatFullDate, formatRate } from '@/lib/format';
import { Status } from '@/lib/status';
import { useEffect, useState } from 'react';
import CurrencyPicker from '../CurrencySelect/CurrencyPicker';
import Flag from '../Flag/Flag';
import { CloseIcon } from '../icons';
import Modal from '../Modal/Modal';
import styles from './ComparePanel.module.css';

const DEFAULT_CODES = ['EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD'];
const MAX_CODES = 10;

export default function ComparePanel() {
  const { amount, from, to, setTo } = useConverter();
  const { currencies } = useCurrencies();
  const [codes, setCodes] = useState(DEFAULT_CODES);
  const [picking, setPicking] = useState(false);
  const [result, setResult] = useState(null);

  // The send currency is the base, so comparing it with itself is skipped.
  const quotes = codes.filter((code) => code !== from);
  const quotesParam = quotes.join(',');
  const key = `${from}:${quotesParam}`;

  useEffect(() => {
    if (!quotesParam) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ from, to: quotesParam });

    fetchJson(`/api/compare?${params}`, controller.signal)
      .then((data) => setResult({ key, data, error: null }))
      .catch((error) => {
        if (isAbortError(error)) return;
        setResult({ key, data: null, error: errorMessage(error) });
      });

    return () => controller.abort();
  }, [key, from, quotesParam]);

  let status = Status.LOADING;
  if (result?.key === key) status = result.error ? Status.ERROR : Status.SUCCESS;

  // While a new request runs, keep showing the last rates if they are for the same base.
  const data = result?.data?.base === from ? result.data : null;
  const rates = new Map(data?.rates.map((row) => [row.quote, row.rate]));
  const names = new Map(currencies.map((currency) => [currency.code, currency.name]));
  const numeric = parseAmount(amount);

  function handleAdd(code) {
    setPicking(false);
    if (code === from || codes.includes(code)) return;
    setCodes([...codes, code]);
  }

  function handleRemove(code) {
    setCodes(codes.filter((c) => c !== code));
  }

  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <p className={styles.summary}>
          <span className={styles.amount}>{numeric === null ? '0.00' : formatAmount(numeric)}</span> {from} in{' '}
          {quotes.length} {quotes.length === 1 ? 'currency' : 'currencies'}
        </p>
        <button
          type="button"
          className={styles.add}
          onClick={() => setPicking(true)}
          disabled={codes.length >= MAX_CODES}
        >
          + Add currency
        </button>
      </div>

      {status === Status.ERROR && <p className={styles.message}>{result.error}</p>}

      {quotes.length === 0 ? (
        <p className={styles.message}>Add a currency to compare against {from}.</p>
      ) : (
        <ul className={styles.list} data-busy={status === Status.LOADING || undefined}>
          {quotes.map((code) => {
            const rate = rates.get(code);
            return (
              <li key={code} className={styles.row} data-active={code === to || undefined}>
                <button
                  type="button"
                  className={styles.use}
                  onClick={() => setTo(code)}
                  title={`Convert ${from} to ${code}`}
                >
                  <Flag code={code} size={28} />
                  <span className={styles.currency}>
                    <span className={styles.code}>{code}</span>
                    <span className={styles.name}>{names.get(code) ?? ''}</span>
                  </span>
                  <span className={styles.figures}>
                    <span className={styles.value}>
                      {rate === undefined ? (
                        <span className={styles.skeleton} />
                      ) : numeric === null ? (
                        '—'
                      ) : (
                        formatAmount(numeric * rate)
                      )}
                    </span>
                    {rate !== undefined && (
                      <span className={styles.rate}>
                        1 {from} = {formatRate(rate)} {code}
                      </span>
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => handleRemove(code)}
                  title={`Remove ${code}`}
                >
                  <CloseIcon />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {data?.date && <p className={styles.date}>As of {formatFullDate(data.date)}</p>}

      <Modal open={picking} onClose={() => setPicking(false)} title="Add currency">
        <CurrencyPicker onSelect={handleAdd} />
      </Modal>
    </div>
  );
}
