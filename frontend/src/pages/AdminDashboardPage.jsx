import { useEffect, useMemo, useState } from 'react';
import { fetchEstatisticas, fetchOcorrencias } from '../services/ocorrenciasService';
import Card from '../components/Card';
import styles from '../styles/AdminDashboardPage.module.css';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ total: 0, porStatus: {}, tempoMedio: 0 });
  const [urgent, setUrgent] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const s = await fetchEstatisticas();
      setStats(s);
      const { data } = await fetchOcorrencias({ porPagina: 5 });
      setUrgent(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const overdueCount = useMemo(() => {
    if (!urgent) return 0;
    return urgent.filter((o) => o.prazo_sla && new Date(o.prazo_sla) < new Date() && o.status !== 'Resolvido').length;
  }, [urgent]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Painel Administrativo</h1>
        <p className={styles.subtitle}>Visão geral das ocorrências para tomada de decisão.</p>
      </header>

      <section className={styles.kpis}>
        <Card title="Abertos">
          <div className={styles.kpiValue}>{loading ? '...' : (stats.porStatus['Novo'] || 0) + (stats.porStatus['Em andamento'] || 0) + (stats.porStatus['Em análise'] || 0)}</div>
        </Card>
        <Card title="Resolvidos">
          <div className={styles.kpiValue}>{loading ? '...' : (stats.porStatus['Resolvido'] || 0)}</div>
        </Card>
        <Card title="Tempo médio (dias)">
          <div className={styles.kpiValue}>{loading ? '...' : stats.tempoMedio || '—'}</div>
        </Card>
        <Card title="SLA vencidos">
          <div className={styles.kpiValue}>{loading ? '...' : overdueCount.toLocaleString('pt-BR')}</div>
        </Card>
      </section>

      <section className={styles.listSection}>
        <Card title="Últimas ocorrências" className={styles.fullWidth}>
          {loading ? (
            <div className={styles.empty}>Carregando...</div>
          ) : urgent.length === 0 ? (
            <div className={styles.empty}>Nenhuma ocorrência encontrada.</div>
          ) : (
            <div className={styles.table}>
              <div className={styles.rowHeader}>
                <span>Protocolo</span>
                <span>Título</span>
                <span>Status</span>
                <span>Data</span>
              </div>
              {urgent.map((item) => (
                <div key={item.id} className={styles.row}>
                  <span>{item.protocolo}</span>
                  <span>{item.titulo}</span>
                  <span>{item.status}</span>
                  <span>{new Date(item.data).toLocaleDateString('pt-BR')}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
