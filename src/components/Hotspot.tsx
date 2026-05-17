import styles from './Hotspot.module.css';

interface HotspotProps {
  x: number;
  y: number;
  onClick: () => void;
  label?: string;
  expanded?: boolean;
  disabled?: boolean;
}

export function Hotspot({
  x,
  y,
  onClick,
  label = '点击探宝',
  expanded = false,
  disabled = false,
}: HotspotProps) {
  return (
    <button
      type="button"
      className={`${styles.hotspot} ${expanded ? styles.expanded : ''}`}
      style={{ left: `${x}%`, top: `${y}%` }}
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
    >
      <span className={styles.core} />
      <span className={styles.ring} />
      <span className={styles.ringOuter} />
      {expanded && <span className={styles.goldAura} aria-hidden="true" />}
    </button>
  );
}
