/**
 * CIDADE RESOLVE - SUPABASE CONFIGURATION
 * Configuração, inicialização e funções base do Supabase
 */

const SUPABASE_URL = 'https://iunytrsrylwyaeksffqk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Or3EMnNJNUD3NpWiL-HvhQ_uX-7D8MJ';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ─── OCORRÊNCIAS ─── */
async function buscarOcorrencias(filtros = {}) {
  try {
    let query = db.from('ocorrencias').select('*', { count: 'exact' });
    if (filtros.status)    query = query.eq('status', filtros.status);
    if (filtros.categoria) query = query.eq('categoria', filtros.categoria);
    if (filtros.bairro)    query = query.eq('bairro', filtros.bairro);
    if (filtros.dataInicio) query = query.gte('data', filtros.dataInicio);
    if (filtros.dataFim)    query = query.lte('data', filtros.dataFim);
    const pagina = filtros.pagina || 0;
    const porPagina = filtros.porPagina || 20;
    query = query.range(pagina * porPagina, pagina * porPagina + porPagina - 1)
                 .order('data', { ascending: false });
    const { data, error, count } = await query;
    if (error) throw error;
    return { data, count };
  } catch (error) {
    console.error('Erro ao buscar ocorrências:', error);
    return { data: [], count: 0 };
  }
}

async function buscarOcorrenciaPorProtocolo(protocolo) {
  try {
    const { data, error } = await db
      .from('ocorrencias')
      .select('*')
      .eq('protocolo', protocolo)
      .single();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erro ao buscar por protocolo:', error);
    return null;
  }
}

async function inserirOcorrencia(ocorrencia) {
  try {
    const { data, error } = await db
      .from('ocorrencias')
      .insert([{ ...ocorrencia, status: ocorrencia.status || 'Novo', data: new Date().toISOString() }])
      .select();
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Erro ao inserir ocorrência:', error);
    throw error;
  }
}

async function atualizarOcorrencia(id, atualizacao) {
  try {
    const { data, error } = await db
      .from('ocorrencias')
      .update(atualizacao)
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Erro ao atualizar ocorrência:', error);
    throw error;
  }
}

/* ─── HISTÓRICO DE STATUS ─── */
async function inserirHistoricoStatus(entrada) {
  try {
    const { data, error } = await db
      .from('historico_status')
      .insert([{ ...entrada, created_at: new Date().toISOString() }])
      .select();
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Erro ao inserir histórico:', error);
    throw error;
  }
}

async function buscarHistorico(ocorrenciaId) {
  try {
    const { data, error } = await db
      .from('historico_status')
      .select('*, alterado_por_usuario:usuarios(nome)')
      .eq('ocorrencia_id', ocorrenciaId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    return [];
  }
}

/* ─── FOTOS ─── */
async function uploadFoto(arquivo, ocorrenciaId) {
  try {
    const ext = arquivo.name.split('.').pop();
    const path = `${ocorrenciaId}/${Date.now()}.${ext}`;
    const { error: uploadError } = await db.storage
      .from('ocorrencias-fotos')
      .upload(path, arquivo, { cacheControl: '3600', upsert: false });
    if (uploadError) throw uploadError;
    const { data } = db.storage.from('ocorrencias-fotos').getPublicUrl(path);
    return { path, url: data.publicUrl };
  } catch (error) {
    console.error('Erro no upload de foto:', error);
    throw error;
  }
}

async function inserirFoto(ocorrenciaId, storagePath, urlPublica, tamanhoKb) {
  try {
    const { data, error } = await db
      .from('fotos_ocorrencia')
      .insert([{ ocorrencia_id: ocorrenciaId, storage_path: storagePath, url_publica: urlPublica, tamanho_kb: tamanhoKb }])
      .select();
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Erro ao inserir foto:', error);
    throw error;
  }
}

async function buscarFotos(ocorrenciaId) {
  try {
    const { data, error } = await db
      .from('fotos_ocorrencia')
      .select('*')
      .eq('ocorrencia_id', ocorrenciaId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Erro ao buscar fotos:', error);
    return [];
  }
}

/* ─── UPVOTES ─── */
async function toggleUpvote(ocorrenciaId, userId) {
  try {
    const { data: existente } = await db
      .from('upvotes')
      .select('id')
      .eq('ocorrencia_id', ocorrenciaId)
      .eq('user_id', userId)
      .single();
    if (existente) {
      await db.from('upvotes').delete().eq('ocorrencia_id', ocorrenciaId).eq('user_id', userId);
      return false;
    } else {
      await db.from('upvotes').insert([{ ocorrencia_id: ocorrenciaId, user_id: userId }]);
      return true;
    }
  } catch (error) {
    console.error('Erro no toggle upvote:', error);
    throw error;
  }
}

async function verificarUpvote(ocorrenciaId, userId) {
  if (!userId) return false;
  try {
    const { data } = await db
      .from('upvotes')
      .select('id')
      .eq('ocorrencia_id', ocorrenciaId)
      .eq('user_id', userId)
      .single();
    return !!data;
  } catch {
    return false;
  }
}

/* ─── CATEGORIAS SLA ─── */
async function buscarCategoriasSLA() {
  try {
    const { data, error } = await db.from('categorias_sla').select('*').order('nome');
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Erro ao buscar categorias SLA:', error);
    return [];
  }
}

async function buscarSLACategoria(nome) {
  try {
    const { data, error } = await db
      .from('categorias_sla')
      .select('*')
      .eq('nome', nome)
      .single();
    if (error) throw error;
    return data;
  } catch {
    return null;
  }
}

/* ─── USUÁRIOS / PERFIS ─── */
async function criarPerfil(userId, dados) {
  try {
    const { data, error } = await db
      .from('usuarios')
      .insert([{ id: userId, ...dados, role: dados.role || 'cidadao', created_at: new Date().toISOString() }])
      .select();
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Erro ao criar perfil:', error);
    throw error;
  }
}

async function buscarPerfil(userId) {
  try {
    const { data, error } = await db
      .from('usuarios')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  } catch {
    return null;
  }
}

async function buscarTodosUsuarios() {
  try {
    const { data, error } = await db
      .from('usuarios')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    return [];
  }
}

async function atualizarPerfil(userId, dados) {
  try {
    const { data, error } = await db
      .from('usuarios')
      .update(dados)
      .eq('id', userId)
      .select();
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    throw error;
  }
}

/* ─── AVALIAÇÃO ─── */
async function salvarAvaliacao(ocorrenciaId, nota) {
  try {
    const { data, error } = await db
      .from('ocorrencias')
      .update({ avaliacao: nota })
      .eq('id', ocorrenciaId)
      .select();
    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Erro ao salvar avaliação:', error);
    throw error;
  }
}

/* ─── ESTATÍSTICAS ─── */
async function buscarEstatisticas(filtros = {}) {
  try {
    let query = db.from('ocorrencias').select('*');
    if (filtros.dataInicio) query = query.gte('data', filtros.dataInicio);
    if (filtros.dataFim)    query = query.lte('data', filtros.dataFim);
    if (filtros.bairro)    query = query.eq('bairro', filtros.bairro);
    if (filtros.categoria) query = query.eq('categoria', filtros.categoria);
    const { data, error } = await query;
    if (error) throw error;
    const total = data.length;
    const porCategoria = {};
    const porBairro = {};
    const porStatus = {};
    let somaTempoResolucao = 0;
    let countResolvidas = 0;
    data.forEach(o => {
      porCategoria[o.categoria] = (porCategoria[o.categoria] || 0) + 1;
      porBairro[o.bairro] = (porBairro[o.bairro] || 0) + 1;
      porStatus[o.status] = (porStatus[o.status] || 0) + 1;
      if (o.status === 'Resolvido' && o.data_resolucao) {
        const dias = (new Date(o.data_resolucao) - new Date(o.data)) / (1000 * 60 * 60 * 24);
        somaTempoResolucao += dias;
        countResolvidas++;
      }
    });
    return { total, porCategoria, porBairro, porStatus,
             tempoMedio: countResolvidas ? (somaTempoResolucao / countResolvidas).toFixed(1) : 0 };
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return { total: 0, porCategoria: {}, porBairro: {}, porStatus: {}, tempoMedio: 0 };
  }
}

console.log('✅ Supabase carregado');
