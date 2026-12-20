'use client';

import { useState } from 'react';
import Flag from '../Flag/Flag';
import { CaretDownIcon } from '../icons';
import Modal from '../Modal/Modal';
import CurrencyPicker from './CurrencyPicker';
import styles from './CurrencySelect.module.css';

export default function CurrencySelect({ value, otherValue, onChange, label }) {
  const [open, setOpen] = useState(false);

  function handleSelect(code) {
    onChange(code);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(true)}
      >
        <Flag code={value} size={20} />
        <span className={styles.code}>{value}</span>
        <CaretDownIcon className={styles.caret} />
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title={label}>
        <CurrencyPicker value={value} otherValue={otherValue} onSelect={handleSelect} />
      </Modal>
    </>
  );
}
