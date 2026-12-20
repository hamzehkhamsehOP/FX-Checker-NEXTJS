'use client';

import { fetchJson, isAbortError } from '@/lib/api';
import { cx } from '@/lib/cx';
import { formatRate, formatSigned, TREND_ARROW, trendOf } from '@/lib/format';
import { Status } from '@/lib/status';
import { useEffect, useState } from 'react';
import styles from './Ticker.module.css';

const SECONDS_PER_ITEM = 4;

function TickerEntry({ item }) {
  const trend = trendOf(item.changePercent, 2);
  return (
    <li className={styles.item}>
      <span className={styles.pair}>
        {item.base}/{item.quote}
      </span>
      <span className={styles.rate}>{formatRate(item.rate)}</span>
      <span className={cx(styles.change, styles[trend])}>
        {trend !== 'flat' && <span>{TREND_ARROW[trend]} </span>}
        {formatSigned(item.changePercent, 2, '%')}
      </span>
    </li>
  );
}

export default function Ticker() {
  const [state, setState] = useState({ status: Status.LOADING, items: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetchJson('/api/ticker', controller.signal)
      .then((data) => setState({ status: Status.SUCCESS, items: data.items }))
      .catch((error) => {
        if (!isAbortError(error)) setState({ status: Status.ERROR, items: [] });
      });
    return () => controller.abort();
  }, []);

  const { status, items } = state;

  return (
    <section className={styles.ticker}>
      <span className={styles.tag}>
        <span className={styles.dot} />
        Live markets
      </span>

      <div className={styles.viewport}>
        {status === Status.SUCCESS && items.length > 0 ? (
          <div className={styles.track} style={{ animationDuration: `${items.length * SECONDS_PER_ITEM}s` }}>
            <ul className={styles.list}>
              {items.map((item) => (
                <TickerEntry key={`${item.base}${item.quote}`} item={item} />
              ))}
            </ul>
            <ul className={styles.list} data-duplicate>
              {items.map((item) => (
                <TickerEntry key={`${item.base}${item.quote}`} item={item} />
              ))}
            </ul>
          </div>
        ) : (
          <p className={styles.placeholder}>
            {status === Status.LOADING ? 'Loading market rates…' : 'Market rates are unavailable right now.'}
          </p>
        )}
      </div>
    </section>
  );
}
