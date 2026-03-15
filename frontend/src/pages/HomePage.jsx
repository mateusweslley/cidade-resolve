import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchEstatisticas } from '../services/ocorrenciasService';
import Card from '../components/Card';
import styles from '../styles/HomePage.module.css';

export default function HomePage() {
  const [stats, setStats] = useState({ total: 0, porStatus: {}, tempoMedio: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const s = await fetchEstatisticas();
      setStats(s);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>Plataforma de Gestão Urbana</div>
          <h1 className={styles.heroTitle}>Cidade Resolve</h1>
          <p className={styles.heroSubtitle}>
            Faça parte da transformação: registre problemas, acompanhe o andamento e contribua para uma cidade mais eficiente.
          </p>
          <div className={styles.heroActions}>
            <Link to="/registrar" className={styles.primaryButton}>
              Reportar um problema
            </Link>
            <Link to="/acompanhar" className={styles.secondaryButton}>
              Acompanhar chamados
            </Link>
          </div>
        </div>
        <div className={styles.heroImage} aria-hidden="true" />
      </section>

      <section className={styles.kpis}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Total de registros</div>
          <div className={styles.kpiValue}>{loading ? '...' : stats.total.toLocaleString('pt-BR')}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Em andamento</div>
          <div className={styles.kpiValue}>
            {loading
              ? '...'
              : ((stats.porStatus['Em andamento'] || 0) + (stats.porStatus['Em análise'] || 0)).toLocaleString('pt-BR')}
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Resolvidos</div>
          <div className={styles.kpiValue}>{loading ? '...' : (stats.porStatus['Resolvido'] || 0).toLocaleString('pt-BR')}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Tempo médio (dias)</div>
          <div className={styles.kpiValue}>{loading ? '...' : stats.tempoMedio || '—'}</div>
        </div>
      </section>

      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>Como funciona</h2>
        <div className={styles.featureGrid}>
          <Card title="1. Reporte rápido">
            Informe o problema, anexe uma foto e selecione o bairro. Nosso time recebe a notificação imediatamente.
          </Card>
          <Card title="2. Acompanhe o andamento">
            Veja o status da solicitação em tempo real e receba notificações quando houver atualização.
          </Card>
          <Card title="3. Transparência completa">
            Dados abertos com estatísticas atualizadas para que você acompanhe o desempenho da cidade.
          </Card>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaContent}>
          <h2>Viu um problema na cidade?</h2>
          <p>Ajude a melhorar Fortaleza: faça seu registro em poucos minutos.</p>
          <Link to="/registrar" className={styles.ctaButton}>
            Reportar agora
          </Link>
        </div>
      </section>
    </div>
  );
}
