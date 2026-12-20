'use client';

import { errorMessage, fetchJson, isAbortError } from '@/lib/api';
import { Status } from '@/lib/status';
import { createContext, useContext, useEffect, useState } from 'react';

const CurrenciesContext = createContext(null);

export function CurrenciesProvider({ children }) {
  const [result, setResult] = useState(null);

  let status = Status.LOADING;
  let error = null;
  if (result) {
    status = result.error ? Status.ERROR : Status.SUCCESS;
    error = result.error;
  }

  const value = {
    currencies: result?.currencies ?? [],
    status,
    error,
  };

  useEffect(() => {
    const controller = new AbortController();

    fetchJson('/api/currencies', controller.signal)
      .then((currencies) => setResult({ currencies, error: null }))
      .catch((error) => {
        if (isAbortError(error)) return;
        setResult({ currencies: [], error: errorMessage(error) });
      });

    return () => controller.abort();
  }, []);

  return <CurrenciesContext.Provider value={value}>{children}</CurrenciesContext.Provider>;
}

export function useCurrencies() {
  const context = useContext(CurrenciesContext);
  if (!context) throw new Error('useCurrencies must be used inside <CurrenciesProvider>');
  return context;
}
