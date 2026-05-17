import type { DivinationResult as Result } from '../utils/divination';
import { YaoChart } from './YaoChart';
import styles from './DivinationResult.module.css';

interface DivinationResultProps {
  result: Result;
  wish?: string;
  compact?: boolean;
}

export function DivinationResultCard({ result, wish, compact = false }: DivinationResultProps) {
  return (
    <article className={compact ? `${styles.card} ${styles.cardCompact}` : styles.card}>
      <header className={styles.header}>
        <span className={styles.seal}>财</span>
        <h3 className={styles.guaName}>{result.guaName}</h3>
      </header>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>六爻</h4>
        <YaoChart lines={result.lines} />
      </section>

      {wish?.trim() && (
        <p className={styles.wish}>
          你的心愿：「<em>{wish.trim()}</em>」
        </p>
      )}

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>签文</h4>
        <p className={styles.text}>{result.qianWen}</p>
      </section>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>财神建议</h4>
        <p className={styles.text}>{result.caishenAdvice}</p>
      </section>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>今日行动</h4>
        <p className={styles.textHighlight}>{result.actionAdvice}</p>
      </section>
    </article>
  );
}
