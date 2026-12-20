'use client';

import { useRef, useState } from 'react';
import ComparePanel from '../Compare/ComparePanel';
import HistoryPanel from '../History/HistoryPanel';
import styles from './Panels.module.css';

const TABS = [
  { id: 'history', label: 'History', Panel: HistoryPanel },
  { id: 'compare', label: 'Compare', Panel: ComparePanel },
];

export default function Panels() {
  const [activeId, setActiveId] = useState(TABS[0].id);
  const tabRefs = useRef({});
  const { Panel } = TABS.find((tab) => tab.id === activeId);

  function handleKeyDown(event, index) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length];
    setActiveId(next.id);
    tabRefs.current[next.id]?.focus();
  }

  return (
    <section className={styles.section}>
      <div className={styles.tabs} role="tablist">
        {TABS.map((tab, index) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              type="button"
              className={styles.tab}
              role="tab"
              tabIndex={selected ? 0 : -1}
              data-selected={selected || undefined}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        <Panel />
      </div>
    </section>
  );
}
