import { supabase } from './supabaseClient';

export async function fetchOcorrencias({ status, categoria, bairro, dataInicio, dataFim, pagina = 0, porPagina = 20, busca } = {}) {
  try {
    let query = supabase.from('ocorrencias').select('*', { count: 'exact' });
    if (status) query = query.eq('status', status);
    if (categoria) query = query.eq('categoria', categoria);
    if (bairro) query = query.eq('bairro', bairro);
    if (dataInicio) query = query.gte('data', dataInicio);
    if (dataFim) query = query.lte('data', dataFim);
    if (busca) query = query.or(`titulo.ilike.%${busca}%,protocolo.ilike.%${busca}%`);
    query = query.range(pagina * porPagina, pagina * porPagina + porPagina - 1).order('data', { ascending: false });
    const { data, error, count } = await query;
    if (error) throw error;
    return { data, count };
  } catch (error) {
    console.error('Erro ao buscar ocorrências:', error);
    return { data: [], count: 0 };
  }
}

export async function getOcorrenciaById(id) {
  try {
    const { data, error } = await supabase.from('ocorrencias').select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erro ao buscar ocorrência:', error);
    return null;
  }
}

export async function getOcorrenciaPorProtocolo(protocolo) {
  try {
    const { data, error } = await supabase
      .from('ocorrencias')
      .select('*')
      .eq('protocolo', protocolo)
      .single();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erro ao buscar ocorrência por protocolo:', error);
    return null;
  }
}

export async function createOcorrencia(payload) {
  try {
    const { data, error } = await supabase
      .from('ocorrencias')
      .insert([{ ...payload, status: payload.status || 'Novo', data: new Date().toISOString() }])
      .select();
    if (error) throw error;
    return data?.[0] || null;
  } catch (error) {
    console.error('Erro ao inserir ocorrência:', error);
    throw error;
  }
}

export async function updateOcorrencia(id, updates) {
  try {
    const { data, error } = await supabase.from('ocorrencias').update(updates).eq('id', id).select();
    if (error) throw error;
    return data?.[0] || null;
  } catch (error) {
    console.error('Erro ao atualizar ocorrência:', error);
    throw error;
  }
}

export async function fetchEstatisticas({ dataInicio, dataFim, bairro, categoria } = {}) {
  try {
    let query = supabase.from('ocorrencias').select('*');
    if (dataInicio) query = query.gte('data', dataInicio);
    if (dataFim) query = query.lte('data', dataFim);
    if (bairro) query = query.eq('bairro', bairro);
    if (categoria) query = query.eq('categoria', categoria);

    const { data, error } = await query;
    if (error) throw error;

    const total = data.length;
    const porCategoria = {};
    const porBairro = {};
    const porStatus = {};
    let somaTempoResolucao = 0;
    let countResolvidas = 0;

    data.forEach((o) => {
      porCategoria[o.categoria] = (porCategoria[o.categoria] || 0) + 1;
      porBairro[o.bairro] = (porBairro[o.bairro] || 0) + 1;
      porStatus[o.status] = (porStatus[o.status] || 0) + 1;
      if (o.status === 'Resolvido' && o.data_resolucao) {
        const dias = (new Date(o.data_resolucao) - new Date(o.data)) / (1000 * 60 * 60 * 24);
        somaTempoResolucao += dias;
        countResolvidas += 1;
      }
    });

    return {
      total,
      porCategoria,
      porBairro,
      porStatus,
      tempoMedio: countResolvidas ? (somaTempoResolucao / countResolvidas).toFixed(1) : 0,
    };
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return { total: 0, porCategoria: {}, porBairro: {}, porStatus: {}, tempoMedio: 0 };
  }
}

export async function uploadPhoto(file, ocorrenciaId) {
  try {
    const ext = file.name.split('.').pop();
    const path = `${ocorrenciaId}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('ocorrencias-fotos')
      .upload(path, file, { cacheControl: '3600', upsert: false });

    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from('ocorrencias-fotos').getPublicUrl(path);
    return { path, url: data.publicUrl };
  } catch (error) {
    console.error('Erro no upload de foto:', error);
    throw error;
  }
}

export async function fetchPhotos(ocorrenciaId) {
  try {
    const { data, error } = await supabase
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
