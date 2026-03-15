import styles from '../styles/Card.module.css';

export default function Card({ title, children, className, ...rest }) {
  return (
    <div className={`${styles.card} ${className || ''}`} {...rest}>
      {title && <div className={styles.header}><h3 className={styles.title}>{title}</h3></div>}
      <div className={styles.body}>{children}</div>
    </div>
  );
}
