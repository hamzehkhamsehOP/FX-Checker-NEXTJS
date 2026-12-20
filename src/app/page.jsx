import Converter from '@/components/Converter/Converter';
import Header from '@/components/Header/Header';
import Panels from '@/components/Panels/Panels';
import Ticker from '@/components/Ticker/Ticker';
import styles from './page.module.css';

export default function Home() {
  return (
    <>
      <Header />
      <Ticker />
      <main className={styles.main}>
        <section className={styles.section}>
          <h1 className={styles.heading}>Check the rate</h1>
          <Converter />
        </section>
        <Panels />
      </main>
    </>
  );
}
