'use client';

import { useCurrencies } from '@/context/CurrenciesContext';
import { Status } from '@/lib/status';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Flag from '../Flag/Flag';
import { CheckIcon, SearchIcon } from '../icons';
import styles from './CurrencyPicker.module.css';

const POPULAR = ['JOD', 'USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY'];
const PAGE_STEP = 8;

function popularity(code) {
  const index = POPULAR.indexOf(code);
  return index === -1 ? POPULAR.length : index;
}

function matchScore(currency, query) {
  const code = currency.code.toLowerCase();
  const name = currency.name.toLowerCase();
  if (code === query) return 4;
  if (code.startsWith(query)) return 3;
  if (name.split(/\s+/).some((word) => word.startsWith(query))) return 2;
  if (name.includes(query)) return 1;
  return 0;
}

function buildGroups(currencies, rawQuery) {
  const query = rawQuery.trim().toLowerCase();

  if (query) {
    const items = currencies
      .map((currency) => ({ currency, score: matchScore(currency, query) }))
      .filter((match) => match.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          popularity(a.currency.code) - popularity(b.currency.code) ||
          a.currency.code.localeCompare(b.currency.code),
      )
      .map((match) => match.currency);
    return items.length ? [{ id: 'results', label: 'Results', items }] : [];
  }

  const popular = POPULAR.map((code) => currencies.find((c) => c.code === code)).filter(Boolean);
  const others = currencies.filter((c) => !POPULAR.includes(c.code));

  return [
    { id: 'popular', label: 'Popular', items: popular },
    { id: 'all', label: 'All currencies', items: others },
  ].filter((group) => group.items.length > 0);
}

export default function CurrencyPicker({ value, otherValue, onSelect }) {
  const { currencies, status, error } = useCurrencies();
  const [query, setQuery] = useState('');
  const listId = useId();

  const groups = useMemo(() => buildGroups(currencies, query), [currencies, query]);
  const options = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const indexByCode = useMemo(() => new Map(options.map((c, i) => [c.code, i])), [options]);

  const [active, setActive] = useState(() => Math.max(0, options.findIndex((c) => c.code === value)));
  const activeIndex = Math.min(active, options.length - 1);
  const activeCode = activeIndex >= 0 ? options[activeIndex].code : undefined;

  const scrollToActive = useRef(true);
  useEffect(() => {
    if (!activeCode || !scrollToActive.current) return;
    scrollToActive.current = false;
    document.getElementById(`${listId}-${activeCode}`)?.scrollIntoView({ block: 'nearest' });
  }, [activeCode, listId]);

  function moveTo(index) {
    scrollToActive.current = true;
    setActive(Math.min(Math.max(index, 0), options.length - 1));
  }

  function handleQueryChange(event) {
    setQuery(event.target.value);
    moveTo(0);
  }

  function handleKeyDown(event) {
    if (options.length === 0) return;

    const moves = {
      ArrowDown: activeIndex + 1,
      ArrowUp: activeIndex - 1,
      PageDown: activeIndex + PAGE_STEP,
      PageUp: activeIndex - PAGE_STEP,
    };
    if (event.key in moves) {
      event.preventDefault();
      moveTo(moves[event.key]);
    } else if (event.key === 'Enter' && activeCode) {
      event.preventDefault();
      onSelect(activeCode);
    }
  }

  return (
    <div className={styles.picker}>
      <label className={styles.search}>
        <SearchIcon className={styles.searchIcon} />
        <input
          data-autofocus
          className={styles.input}
          type="text"
          placeholder="Search code or name"
          value={query}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
        />
      </label>

      <div className={styles.list}>
        {status === Status.LOADING && <p className={styles.status}>Loading currencies…</p>}
        {status === Status.ERROR && <p className={styles.status}>{error ?? 'Could not load currencies.'}</p>}
        {status === Status.SUCCESS && options.length === 0 && (
          <p className={styles.status}>No currency matches “{query.trim()}”.</p>
        )}

        {groups.map((group) => (
          <div key={group.id}>
            <div className={styles.groupLabel}>{group.label}</div>
            {group.items.map((currency) => {
              const index = indexByCode.get(currency.code) ?? -1;
              const selected = currency.code === value;
              return (
                <div
                  key={currency.code}
                  id={`${listId}-${currency.code}`}
                  className={styles.option}
                  data-active={index === activeIndex || undefined}
                  data-selected={selected || undefined}
                  onClick={() => onSelect(currency.code)}
                  onPointerMove={() => index !== activeIndex && setActive(index)}
                >
                  <Flag code={currency.code} size={24} />
                  <span className={styles.code}>{currency.code}</span>
                  <span className={styles.name}>{currency.name}</span>
                  {selected ? (
                    <CheckIcon className={styles.check} />
                  ) : currency.code === otherValue ? (
                    <span className={styles.tag}>Swap</span>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
