import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getOcorrenciaById, updateOcorrencia } from '../services/ocorrenciasService';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/Card';
import styles from '../styles/AdminDetalhePage.module.css';

const STATUS_OPTIONS = ['Novo', 'Em análise', 'Em andamento', 'Resolvido', 'Rejeitado', 'Arquivado'];

export default function AdminDetalhePage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const [item, setItem] = useState(null);
  const [status, setStatus] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      const o = await getOcorrenciaById(id);
      setItem(o);
      setStatus(o?.status || '');
      setLoading(false);
    };
    load();
  }, [id]);

  const handleSave = async () => {
    if (!item) return;
    setLoading(true);
    try {
      await updateOcorrencia(item.id, { status });
      showToast('Atualização salva.', 'success');
    } catch {
      showToast('Erro ao salvar.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!id) {
    return (
      <div className={styles.page}>
        <p>ID da ocorrência não fornecido.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          ← Voltar
        </button>
        <h1 className={styles.title}>Detalhe da ocorrência</h1>
      </header>

      <section className={styles.grid}>
        <Card className={styles.detailsCard} title="Informações">
          {loading || !item ? (
            <div className={styles.empty}>Carregando...</div>
          ) : (
            <div className={styles.details}>
              <div>
                <strong>Protocolo:</strong> {item.protocolo}
              </div>
              <div>
                <strong>Título:</strong> {item.titulo}
              </div>
              <div>
                <strong>Bairro:</strong> {item.bairro}
              </div>
              <div>
                <strong>Categoria:</strong> {item.categoria}
              </div>
              <div>
                <strong>Data:</strong> {new Date(item.data).toLocaleDateString('pt-BR')}
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={styles.select}>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Comentário interno</label>
                <textarea
                  className={styles.textarea}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                />
              </div>
              <button className={styles.primaryButton} onClick={handleSave} disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar atualizações'}
              </button>
            </div>
          )}
        </Card>

        <Card className={styles.mapCard} title="Localização">
          <div className={styles.placeholder}>Mapa e fotos podem ser integrados aqui.</div>
        </Card>
      </section>
    </div>
  );
}
