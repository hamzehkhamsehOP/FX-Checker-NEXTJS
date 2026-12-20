'use client';

import { useConverter } from '@/context/ConverterContext';
import { cx } from '@/lib/cx';
import { formatAmount, formatFullDate, formatRate } from '@/lib/format';
import { Status } from '@/lib/status';
import CurrencySelect from '../CurrencySelect/CurrencySelect';
import { SwapIcon } from '../icons';
import AmountInput from './AmountInput';
import styles from './Converter.module.css';

export default function Converter() {
  const {
    amount,
    from,
    to,
    rate,
    rateDate,
    status,
    error,
    convertedAmount,
    setAmount,
    setFrom,
    setTo,
    swap,
  } = useConverter();

  let received;
  let receivedState;
  if (convertedAmount !== null) {
    received = formatAmount(convertedAmount);
    receivedState = status === Status.LOADING ? 'pending' : 'value';
  } else if (rate !== null || status === Status.ERROR) {
    received = status === Status.ERROR ? '—' : formatAmount(0);
    receivedState = 'empty';
  } else {
    received = '—';
    receivedState = 'pending';
  }

  return (
    <div className={styles.card}>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="send-amount" className={styles.label}>
            Send
          </label>
          <div className={styles.fieldRow}>
            <AmountInput
              id="send-amount"
              className={cx(styles.amount, styles.input)}
              value={amount}
              onChange={setAmount}
            />
            <CurrencySelect value={from} otherValue={to} onChange={setFrom} label="Send currency" />
          </div>
        </div>

        <button type="button" className={styles.swap} onClick={swap}>
          <SwapIcon />
        </button>

        <div className={styles.field}>
          <span className={styles.label}>
            Receive
          </span>
          <div className={styles.fieldRow}>
            <output
              className={cx(styles.amount, styles.output)}
              htmlFor="send-amount"
              data-state={receivedState}
              title={receivedState === 'value' ? `${received} ${to}` : undefined}
            >
              {received}
            </output>
            <CurrencySelect value={to} otherValue={from} onChange={setTo} label="Receive currency" />
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        {status === Status.ERROR ? (
          <p className={cx(styles.rate, styles.error)} role="alert">
            {error ?? 'Could not load the rate.'}
          </p>
        ) : (
          <p className={styles.rate}>
            1 {from} = {rate !== null ? formatRate(rate) : '…'} {to}
          </p>
        )}
        {rateDate && status !== Status.ERROR && (
          <p className={styles.asOf}>
            <span className={styles.asOfLabel}>As of </span>
            {formatFullDate(rateDate)}
          </p>
        )}
      </div>
    </div>
  );
}
