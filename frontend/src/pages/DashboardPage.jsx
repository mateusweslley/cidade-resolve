import { useEffect, useMemo, useState } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { fetchEstatisticas, fetchOcorrencias } from '../services/ocorrenciasService';
import Card from '../components/Card';
import styles from '../styles/DashboardPage.module.css';
import '../services/chartSetup';

const STATUS_COLORS = {
  Novo: '#2563eb',
  'Em análise': '#ca8a04',
  'Em andamento': '#ea580c',
  Resolvido: '#16a34a',
  Rejeitado: '#dc2626',
  Arquivado: '#9ca3af',
};

function formatMonthLabel(date) {
  return date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
}

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, porStatus: {}, porCategoria: {}, porBairro: {}, tempoMedio: 0 });
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const s = await fetchEstatisticas();
      setStats(s);
      const { data } = await fetchOcorrencias({ porPagina: 6 });
      setRecent(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const statusData = useMemo(() => {
    const labels = Object.keys(stats.porStatus);
    const values = labels.map((key) => stats.porStatus[key]);
    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: labels.map((label) => STATUS_COLORS[label] || '#9ca3af'),
          borderWidth: 0,
        },
      ],
    };
  }, [stats.porStatus]);

  const monthlyData = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(d);
    }

    const counts = months.map(() => 0);
    recent.forEach((o) => {
      const idx = months.findIndex(
        (m) => m.getMonth() === new Date(o.data).getMonth() && m.getFullYear() === new Date(o.data).getFullYear(),
      );
      if (idx >= 0) counts[idx] += 1;
    });

    return {
      labels: months.map(formatMonthLabel),
      datasets: [
        {
          label: 'Registros',
          data: counts,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.14)',
          fill: true,
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    };
  }, [recent]);

  const topCategories = useMemo(() => {
    const entries = Object.entries(stats.porCategoria || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return entries;
  }, [stats.porCategoria]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Painel</h1>
        <p className={styles.subtitle}>Veja como a cidade está evoluindo e acompanhe os últimos registros.</p>
      </header>

      <section className={styles.kpis}>
        <Card title="Total de ocorrências">
          <div className={styles.kpiValue}>{loading ? '...' : stats.total.toLocaleString('pt-BR')}</div>
        </Card>
        <Card title="Em andamento">
          <div className={styles.kpiValue}>
            {loading
              ? '...'
              : ((stats.porStatus['Em andamento'] || 0) + (stats.porStatus['Em análise'] || 0)).toLocaleString('pt-BR')}
          </div>
        </Card>
        <Card title="Resolvidas">
          <div className={styles.kpiValue}>{loading ? '...' : (stats.porStatus['Resolvido'] || 0).toLocaleString('pt-BR')}</div>
        </Card>
        <Card title="Tempo médio">
          <div className={styles.kpiValue}>{loading ? '...' : stats.tempoMedio || '—'} dias</div>
        </Card>
      </section>

      <section className={styles.grid}>
        <Card title="Status das ocorrências" className={styles.wideCard}>
          <Doughnut data={statusData} options={{ plugins: { legend: { position: 'bottom' } } }} />
        </Card>

        <Card title="Ocorrências nos últimos 6 meses" className={styles.wideCard}>
          <Line data={monthlyData} options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
        </Card>

        <Card title="Top categorias" className={styles.smallCard}>
          <div className={styles.list}>
            {topCategories.length === 0 && <div className={styles.empty}>Nenhuma categoria registrada.</div>}
            {topCategories.map(([label, value]) => (
              <div key={label} className={styles.listItem}>
                <span className={styles.itemLabel}>{label}</span>
                <span className={styles.itemValue}>{value}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
