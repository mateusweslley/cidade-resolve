import Header from '../components/Header';
import styles from '../styles/PublicLayout.module.css';

export default function PublicLayout({ children }) {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>Plataforma de Gestão Urbana — Fortaleza, CE — 2026</p>
          <div className={styles.links}>
            <a href="/" className={styles.link}>
              Início
            </a>
            <a href="/dashboard" className={styles.link}>
              Dashboard
            </a>
            <a href="/transparencia" className={styles.link}>
              Transparência
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
