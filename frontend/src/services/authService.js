import { supabase } from './supabaseClient';

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    let message = 'Erro ao fazer login.';
    if (error.message?.includes('Invalid login')) message = 'Email ou senha incorretos.';
    else if (error.message?.includes('Email not confirmed')) message = 'Confirme seu email antes de entrar.';
    throw new Error(message);
  }
  return data.user;
}

export async function register({ nome, email, password, telefone }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nome, telefone } },
  });

  if (error) {
    let message = 'Erro ao criar conta.';
    if (error.message?.includes('already registered')) message = 'Este email já está cadastrado.';
    else if (error.message?.includes('password')) message = 'Senha deve ter pelo menos 6 caracteres.';
    throw new Error(message);
  }

  if (data.user) {
    try {
      await createProfile(data.user.id, { nome, email, telefone: telefone || null, role: 'cidadao' });
    } catch (err) {
      console.warn('Falha ao criar perfil:', err.message);
    }
  }

  return { user: data.user, confirmationRequired: !data.session };
}

export async function logout() {
  await supabase.auth.signOut();
}

export async function resetPassword(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login?mode=reset`,
  });
  if (error) throw error;
  return true;
}

export async function getCurrentUser() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;
  const profile = await getProfile(session.user.id);
  if (!profile) {
    return {
      id: session.user.id,
      email: session.user.email,
      nome: session.user.user_metadata?.nome || session.user.email.split('@')[0],
      role: 'cidadao',
    };
  }
  return { ...profile, email: session.user.email };
}

export async function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user || null);
  });
}

/* Profile helpers */
export async function createProfile(userId, data) {
  const { error } = await supabase.from('usuarios').insert([{ id: userId, ...data, created_at: new Date().toISOString() }]);
  if (error) throw error;
}

export async function getProfile(userId) {
  const { data, error } = await supabase.from('usuarios').select('*').eq('id', userId).single();
  if (error) return null;
  return data;
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase.from('usuarios').update(updates).eq('id', userId).select();
  if (error) throw error;
  return data?.[0];
}
