import styles from '../styles/LoadingOverlay.module.css';

export default function LoadingOverlay({ visible = false, label = 'Carregando...' }) {
  if (!visible) return null;
  return (
    <div className={styles.overlay} aria-live="polite">
      <div className={styles.content}>
        <div className={styles.spinner} />
        <span className={styles.label}>{label}</span>
      </div>
    </div>
  );
}
