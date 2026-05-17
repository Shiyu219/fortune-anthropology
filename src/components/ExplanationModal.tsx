import styles from './ExplanationModal.module.css';

interface ExplanationModalProps {
  title: string;
  text: string;
  onClose: () => void;
}

export function ExplanationModal({ title, text, onClose }: ExplanationModalProps) {
  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="explanation-title"
      onClick={onClose}
    >
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <div className={styles.ribbon} aria-hidden="true" />
        <h2 id="explanation-title" className={styles.title}>
          {title}
        </h2>
        <p className={styles.body}>{text}</p>
        <button type="button" className={styles.closeBtn} onClick={onClose}>
          心领神会
        </button>
      </div>
    </div>
  );
}
