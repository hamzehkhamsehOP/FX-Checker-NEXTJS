'use client';

import { useHistory } from '@/context/HistoryContext';
import { cx } from '@/lib/cx';
import { formatRate, formatSigned, rateDecimals, TREND_ARROW, trendOf } from '@/lib/format';
import { Status } from '@/lib/status';
import styles from './HistoryStats.module.css';

export default function HistoryStats() {
  const { data, status } = useHistory();

  let stats;
  if (data) {
    const decimals = rateDecimals(data.last);
    stats = [
      { label: 'Open', value: formatRate(data.open, decimals) },
      { label: 'Last', value: formatRate(data.last, decimals) },
      { label: 'Change', value: formatSigned(data.change, decimals), trend: trendOf(data.change, decimals) },
      {
        label: '% Change',
        value: formatSigned(data.changePercent, 2, '%'),
        trend: trendOf(data.changePercent, 2),
        arrow: true,
      },
    ];
  } else {
    stats = ['Open', 'Last', 'Change', '% Change'].map((label) => ({ label, value: null }));
  }

  return (
    <dl className={styles.stats} data-busy={status === Status.LOADING || undefined}>
      {stats.map((stat) => (
        <div key={stat.label} className={styles.stat}>
          <dt className={styles.label}>{stat.label}</dt>
          <dd className={cx(styles.value, stat.trend && styles[stat.trend])}>
            {stat.value === null ? (
              <span className={styles.skeleton} />
            ) : (
              <>
                {stat.arrow && stat.trend && stat.trend !== 'flat' && (
                  <span>{TREND_ARROW[stat.trend]} </span>
                )}
                {stat.value}
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
