'use client';

import { useHistory } from '@/context/HistoryContext';
import { RANGES } from '@/lib/frankfurter';
import styles from './RangeSelector.module.css';

export default function RangeSelector() {
  const { range, setRange } = useHistory();

  return (
    <div className={styles.group} role="group">
      {RANGES.map((option) => (
        <button
          key={option}
          type="button"
          className={styles.option}
          data-active={option === range || undefined}
          onClick={() => setRange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
