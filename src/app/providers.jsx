'use client';

import { ConverterProvider } from '@/context/ConverterContext';
import { CurrenciesProvider } from '@/context/CurrenciesContext';
import { HistoryProvider } from '@/context/HistoryContext';

export default function Providers({ children }) {
  return (
    <CurrenciesProvider>
      <ConverterProvider>
        <HistoryProvider>{children}</HistoryProvider>
      </ConverterProvider>
    </CurrenciesProvider>
  );
}
