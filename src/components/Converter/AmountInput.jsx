'use client';

import { caretAfter, formatAmountInput, sanitizeAmount } from '@/lib/amount';
import { useLayoutEffect, useRef } from 'react';

export default function AmountInput({ value, onChange, ...rest }) {
  const inputRef = useRef(null);
  const pendingCaret = useRef(null);
  const display = formatAmountInput(value);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const count = pendingCaret.current;
    if (!input || count === null) return;
    pendingCaret.current = null;
    if (document.activeElement !== input) return;
    const position = caretAfter(input.value, count);
    input.setSelectionRange(position, position);
  });

  function handleChange(event) {
    const input = event.target;
    const typed = input.value;
    const caret = input.selectionStart ?? typed.length;

    let next = sanitizeAmount(typed);
    let count = sanitizeAmount(typed.slice(0, caret)).length;

    if (next === value && typed.length < display.length) {
      const { inputType } = event.nativeEvent;
      if (inputType === 'deleteContentBackward' && count > 0) {
        next = sanitizeAmount(value.slice(0, count - 1) + value.slice(count));
        count -= 1;
      } else if (inputType === 'deleteContentForward') {
        next = sanitizeAmount(value.slice(0, count) + value.slice(count + 1));
      }
    }

    if (next === value) {
      requestAnimationFrame(() => {
        const position = caretAfter(input.value, count);
        input.setSelectionRange(position, position);
      });
      return;
    }

    pendingCaret.current = count;
    onChange(next);
  }

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      spellCheck={false}
      placeholder="0"
      {...rest}
      value={display}
      onChange={handleChange}
    />
  );
}
