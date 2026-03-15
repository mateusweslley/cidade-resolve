import { Link } from 'react-router-dom';
import styles from '../styles/NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>404</h1>
        <p className={styles.subtitle}>Ops! A página que você está procurando não foi encontrada.</p>
        <Link to="/" className={styles.button}>
          Voltar para o início
        </Link>
      </div>
    </div>
  );
}
