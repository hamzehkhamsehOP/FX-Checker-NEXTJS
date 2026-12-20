'use client';

import { useCurrencies } from '@/context/CurrenciesContext';
import { Status } from '@/lib/status';
import { LogoMark } from '../icons';
import styles from './Header.module.css';

export default function Header() {
  const { currencies, status } = useCurrencies();
  const count = status === Status.SUCCESS ? currencies.length : '—';

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.logo}>
          <LogoMark />
        </span>
        <span className={styles.name}>FX_CHECKER</span>
      </div>

      <p className={styles.meta}>
        <span>{count} currencies</span>
        <span className={styles.optional}>·</span>
        <span className={styles.optional}>EOD</span>
        <span className={styles.optional}>·</span>
        <span className={styles.optional}>Frankfurter data</span>
      </p>
    </header>
  );
}
