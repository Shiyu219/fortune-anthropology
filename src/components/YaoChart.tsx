import type { YaoLine } from '../utils/divination';
import styles from './YaoChart.module.css';

interface YaoChartProps {
  lines: YaoLine[];
}

/** 六爻自下而上展示 */
export function YaoChart({ lines }: YaoChartProps) {
  const ordered = [...lines].reverse();

  return (
    <div className={styles.chart} aria-label="六爻卦象">
      {ordered.map((yang, index) => (
        <div key={index} className={styles.row}>
          <span className={styles.label}>
            {index === 0 ? '初' : index === 5 ? '上' : ['二', '三', '四', '五'][index - 1]}
            爻
          </span>
          <div className={styles.lineWrap}>
            {yang ? (
              <span className={styles.yang} />
            ) : (
              <>
                <span className={styles.yinSegment} />
                <span className={styles.yinGap} />
                <span className={styles.yinSegment} />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
