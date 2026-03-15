import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchOcorrencias, getOcorrenciaPorProtocolo } from '../services/ocorrenciasService';
import Card from '../components/Card';
import styles from '../styles/TrackPage.module.css';

export default function TrackPage() {
  const { user } = useAuth();
  const [protocol, setProtocol] = useState('');
  const [result, setResult] = useState(null);
  const [userItems, setUserItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadUserItems = async () => {
      if (!user) return;
      setLoading(true);
      const { data } = await fetchOcorrencias({ porPagina: 10 });
      setUserItems(data || []);
      setLoading(false);
    };
    loadUserItems();
  }, [user]);

  const handleSearch = async (event) => {
    event.preventDefault();
    if (!protocol) return;
    setLoading(true);
    const o = await getOcorrenciaPorProtocolo(protocol);
    setResult(o);
    setLoading(false);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Acompanhar ocorrência</h1>
        <p className={styles.subtitle}>
          Busque pelo número do protocolo ou consulte suas últimas solicitações.
        </p>
      </header>

      <section className={styles.searchSection}>
        <Card title="Buscar por protocolo">
          <form className={styles.searchForm} onSubmit={handleSearch}>
            <input
              className={styles.input}
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              placeholder="Informe o número do protocolo"
              type="text"
            />
            <button className={styles.primaryButton} type="submit" disabled={loading}>
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </form>
          {result && (
            <div className={styles.result}>
              <div className={styles.resultTitle}>{result.titulo}</div>
              <div className={styles.resultMeta}>
                <span>Status: {result.status}</span>
                <span>Bairro: {result.bairro}</span>
                <span>Categoria: {result.categoria}</span>
              </div>
              <p className={styles.resultText}>{result.descricao}</p>
            </div>
          )}
        </Card>
      </section>

      {user && (
        <section className={styles.historySection}>
          <Card title="Últimas ocorrências" className={styles.fullWidth}>
            {loading ? (
              <div className={styles.empty}>Carregando...</div>
            ) : userItems.length === 0 ? (
              <div className={styles.empty}>Nenhuma ocorrência encontrada.</div>
            ) : (
              <div className={styles.table}>
                <div className={styles.tableRowHeader}>
                  <span>Protocolo</span>
                  <span>Título</span>
                  <span>Status</span>
                  <span>Data</span>
                </div>
                {userItems.map((item) => (
                  <div key={item.id} className={styles.tableRow}>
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
      )}
    </div>
  );
}
