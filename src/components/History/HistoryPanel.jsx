import styles from './HistoryPanel.module.css';
import HistoryStats from './HistoryStats';
import RangeSelector from './RangeSelector';
import RateChart from './RateChart';

export default function HistoryPanel() {
  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <HistoryStats />
        <RangeSelector />
      </div>
      <RateChart />
    </div>
  );
}
