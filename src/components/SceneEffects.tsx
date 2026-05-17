import type { SceneEffectType } from '../data/scenes';
import styles from './SceneEffects.module.css';

interface SceneEffectsProps {
  effectType: SceneEffectType;
  x: number;
  y: number;
  active: boolean;
}

export function SceneEffects({ effectType, x, y, active }: SceneEffectsProps) {
  if (!active) return null;

  const pos = { left: `${x}%`, top: `${y}%` };

  return (
    <div className={`${styles.effects} ${styles[effectType]}`} style={pos} aria-hidden="true">
      {effectType === 'coin-drop' && (
        <>
          <span className={styles.coin} />
          <span className={styles.ripple} />
        </>
      )}
      {effectType === 'gold-glow' && <span className={styles.glowBurst} />}
      {effectType === 'paw-glow' && (
        <>
          <span className={styles.glowBurst} />
          <span className={styles.pawPrint} />
        </>
      )}
      {effectType === 'incense-smoke' && (
        <>
          <span className={styles.smoke} />
          <span className={styles.smoke} />
          <span className={styles.smoke} />
        </>
      )}
      {effectType === 'lion-glow' && <span className={styles.lionPulse} />}
      {effectType === 'lamp-flame' && (
        <>
          <span className={styles.flame} />
          <span className={styles.flameOuter} />
        </>
      )}
    </div>
  );
}
