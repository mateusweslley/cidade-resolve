import { supabase } from './supabaseClient';

export async function fetchUsers() {
  try {
    const { data, error } = await supabase.from('usuarios').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    return [];
  }
}

export async function updateUser(userId, payload) {
  try {
    const { data, error } = await supabase.from('usuarios').update(payload).eq('id', userId).select();
    if (error) throw error;
    return data?.[0];
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    throw error;
  }
}

export async function inviteUser(email, nome, role) {
  try {
    const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
      data: { nome },
      redirectTo: window.location.origin,
      role,
    });
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erro ao convidar usuário:', error);
    throw error;
  }
}
