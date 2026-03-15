import { useEffect, useMemo, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import { fetchEstatisticas, fetchOcorrencias } from '../services/ocorrenciasService';
import Card from '../components/Card';
import styles from '../styles/TransparencyPage.module.css';
import '../services/chartSetup';

const CATEGORIES_COLORS = ['#2563eb', '#16a34a', '#ea580c', '#7c3aed', '#ca8a04', '#0891b2', '#dc2626', '#6b7280'];

export default function TransparencyPage() {
  const [stats, setStats] = useState({ total: 0, porCategoria: {}, porBairro: {}, porStatus: {}, tempoMedio: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const s = await fetchEstatisticas();
      setStats(s);
      const { data } = await fetchOcorrencias({ porPagina: 8 });
      setRecent(data || []);
      setLoading(false);
    };

    load();
  }, []);

  const monthlyData = useMemo(() => {
    const now = new Date();
    const labels = [];
    const counts = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }));
      counts.push(0);
    }
    recent.forEach((o) => {
      const date = new Date(o.data);
      const label = date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
      const idx = labels.indexOf(label);
      if (idx >= 0) counts[idx] += 1;
    });
    return {
      labels,
      datasets: [
        {
          label: 'Ocorrências',
          data: counts,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.2)',
          fill: true,
          tension: 0.3,
        },
      ],
    };
  }, [recent]);

  const categoryData = useMemo(() => {
    const entries = Object.entries(stats.porCategoria || {}).sort((a, b) => b[1] - a[1]);
    const labels = entries.map(([k]) => k);
    const values = entries.map(([, v]) => v);
    return {
      labels,
      datasets: [
        {
          label: 'Categorias',
          data: values,
          backgroundColor: values.map((_, idx) => CATEGORIES_COLORS[idx % CATEGORIES_COLORS.length]),
          borderRadius: 8,
        },
      ],
    };
  }, [stats.porCategoria]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Portal de Transparência</h1>
        <p className={styles.subtitle}>Acompanhe o desempenho dos serviços públicos em Fortaleza.</p>
      </header>

      <section className={styles.kpis}>
        <Card title="Total de ocorrências">
          <div className={styles.kpiValue}>{loading ? '...' : stats.total.toLocaleString('pt-BR')}</div>
        </Card>
        <Card title="Ocorrências abertas">
          <div className={styles.kpiValue}>
            {loading
              ? '...'
              : ((stats.porStatus['Em andamento'] || 0) + (stats.porStatus['Em análise'] || 0)).toLocaleString('pt-BR')}
          </div>
        </Card>
        <Card title="Resolvidas">
          <div className={styles.kpiValue}>{loading ? '...' : (stats.porStatus['Resolvido'] || 0).toLocaleString('pt-BR')}</div>
        </Card>
        <Card title="Tempo médio (dias)">
          <div className={styles.kpiValue}>{loading ? '...' : stats.tempoMedio || '—'}</div>
        </Card>
      </section>

      <section className={styles.charts}>
        <Card title="Ocorrências no último semestre" className={styles.fullWidth}>
          <Line data={monthlyData} options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
        </Card>

        <Card title="Categorias mais registradas" className={styles.fullWidth}>
          <Bar
            data={categoryData}
            options={{
              plugins: { legend: { display: false } },
              scales: {
                x: { ticks: { autoSkip: false } },
                y: { beginAtZero: true, ticks: { stepSize: 1 } },
              },
            }}
          />
        </Card>
      </section>

      <section className={styles.recent}>
        <h2 className={styles.sectionTitle}>Últimas resoluções</h2>
        <div className={styles.resolutionList}>
          {recent.length === 0 ? (
            <div className={styles.empty}>Nenhuma ocorrência encontrada.</div>
          ) : (
            recent.slice(0, 6).map((item) => (
              <div key={item.id} className={styles.resolutionCard}>
                <h3 className={styles.resolutionTitle}>{item.titulo}</h3>
                <div className={styles.resolutionMeta}>
                  <span>{item.bairro}</span>
                  <span>{item.categoria}</span>
                  <span>{new Date(item.data).toLocaleDateString('pt-BR')}</span>
                </div>
                <p className={styles.resolutionStatus}>Status: {item.status}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
