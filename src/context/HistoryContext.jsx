'use client';

import { errorMessage, fetchJson, isAbortError } from '@/lib/api';
import { Status } from '@/lib/status';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useConverter } from './ConverterContext';

const HistoryContext = createContext(null);

export function HistoryProvider({ children }) {
  const { from, to } = useConverter();
  const [range, setRange] = useState('1M');
  const [result, setResult] = useState(null);

  const key = `${from}/${to}/${range}`;

  const value = useMemo(() => {
    let status = Status.LOADING;
    let error = null;
    if (result && result.key === key) {
      status = result.error ? Status.ERROR : Status.SUCCESS;
      error = result.error;
    }

    return {
      range,
      setRange,
      data: result?.data ?? null,
      status,
      error,
    };
  }, [range, result, key]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ from, to, range });

    fetchJson(`/api/history?${params}`, controller.signal)
      .then((data) => setResult({ key, data, error: null }))
      .catch((error) => {
        if (isAbortError(error)) return;
        setResult({ key, data: null, error: errorMessage(error) });
      });

    return () => controller.abort();
  }, [key, from, to, range]);

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const context = useContext(HistoryContext);
  if (!context) throw new Error('useHistory must be used inside <HistoryProvider>');
  return context;
}
