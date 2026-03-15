import { useEffect, useState } from 'react';
import { fetchOcorrencias, updateOcorrencia } from '../services/ocorrenciasService';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/Card';
import styles from '../styles/AdminOcorrenciasPage.module.css';

const STATUS_OPTIONS = ['Novo', 'Em análise', 'Em andamento', 'Resolvido', 'Rejeitado', 'Arquivado'];

export default function AdminOcorrenciasPage() {
  const [ocorrencias, setOcorrencias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const { data, count } = await fetchOcorrencias({ busca: search, status: statusFilter, pagina: page, porPagina: 15 });
    setOcorrencias(data || []);
    setTotal(count || 0);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateOcorrencia(id, { status });
      showToast('Status atualizado.', 'success');
      load();
    } catch (error) {
      showToast('Erro ao atualizar status.', 'error');
    }
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Ocorrências</h1>
        <p className={styles.subtitle}>Gerencie e atualize o status das ocorrências cadastradas.</p>
      </header>

      <section className={styles.controls}>
        <div className={styles.filterGroup}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por protocolo ou título"
            className={styles.input}
          />
          <button className={styles.button} onClick={() => load()}>
            Buscar
          </button>
        </div>
        <div className={styles.filterGroup}>
          <select
            className={styles.select}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Todos os status</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            className={styles.buttonSecondary}
            onClick={() => {
              setSearch('');
              setStatusFilter('');
              setPage(0);
              load();
            }}
          >
            Limpar
          </button>
        </div>
      </section>

      <Card className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <div className={styles.tableHeader}>
            <span>Protocolo</span>
            <span>Título</span>
            <span>Status</span>
            <span>Data</span>
            <span>Ações</span>
          </div>
          {loading ? (
            <div className={styles.empty}>Carregando...</div>
          ) : ocorrencias.length === 0 ? (
            <div className={styles.empty}>Nenhuma ocorrência encontrada.</div>
          ) : (
            ocorrencias.map((item) => (
              <div key={item.id} className={styles.tableRow}>
                <span>{item.protocolo}</span>
                <span>{item.titulo}</span>
                <span>
                  <select
                    value={item.status}
                    className={styles.selectSmall}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </span>
                <span>{new Date(item.data).toLocaleDateString('pt-BR')}</span>
                <span>
                  <a href={`/admin/detalhe?id=${item.id}`} className={styles.linkButton}>
                    Ver
                  </a>
                </span>
              </div>
            ))
          )}
        </div>

        <div className={styles.pagination}>
          <button
            className={styles.pageButton}
            disabled={page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Anterior
          </button>
          <span className={styles.pageInfo}>
            Página {page + 1} de {totalPages || 1}
          </span>
          <button
            className={styles.pageButton}
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          >
            Próximo
          </button>
        </div>
      </Card>
    </div>
  );
}
