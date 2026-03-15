/**
 * CIDADE RESOLVE - AUTH.JS
 * Gerenciamento de autenticação e sessão de usuários
 */

async function fazerLogin(email, senha) {
  try {
    const { data, error } = await db.auth.signInWithPassword({ email, password: senha });
    if (error) throw error;
    return { sucesso: true, user: data.user };
  } catch (error) {
    let msg = 'Erro ao fazer login.';
    if (error.message.includes('Invalid login')) msg = 'Email ou senha incorretos.';
    else if (error.message.includes('Email not confirmed')) msg = 'Confirme seu email antes de entrar.';
    return { sucesso: false, erro: msg };
  }
}

async function fazerCadastro(nome, email, senha, telefone) {
  try {
    const { data, error } = await db.auth.signUp({ email, password: senha,
      options: { data: { nome, telefone } }
    });
    if (error) throw error;
    if (data.user) {
      try {
        await criarPerfil(data.user.id, { nome, email, telefone: telefone || null, role: 'cidadao' });
      } catch (profileError) {
        console.warn('Perfil criado após confirmação de email:', profileError.message);
      }
    }
    return { sucesso: true, confirmacaoNecessaria: !data.session };
  } catch (error) {
    let msg = 'Erro ao criar conta.';
    if (error.message.includes('already registered')) msg = 'Este email já está cadastrado.';
    else if (error.message.includes('password')) msg = 'Senha deve ter pelo menos 6 caracteres.';
    return { sucesso: false, erro: msg };
  }
}

async function fazerLogout() {
  await db.auth.signOut();
  window.location.href = '/index.html';
}

async function recuperarSenha(email) {
  try {
    const { error } = await db.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/login.html?modo=nova-senha'
    });
    if (error) throw error;
    return { sucesso: true };
  } catch (error) {
    return { sucesso: false, erro: error.message };
  }
}

async function getUsuarioAtual() {
  try {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return null;
    const perfil = await buscarPerfil(session.user.id);
    return perfil ? { ...perfil, email: session.user.email } : {
      id: session.user.id,
      email: session.user.email,
      nome: session.user.user_metadata?.nome || session.user.email.split('@')[0],
      role: 'cidadao'
    };
  } catch {
    return null;
  }
}

async function protegerPagina(rolesPermitidas = []) {
  const usuario = await getUsuarioAtual();
  if (!usuario) {
    window.location.href = '/login.html?retorno=' + encodeURIComponent(window.location.pathname);
    return null;
  }
  if (rolesPermitidas.length > 0 && !rolesPermitidas.includes(usuario.role)) {
    mostrarAlerta('Você não tem permissão para acessar esta página.', 'erro');
    setTimeout(() => window.location.href = '/index.html', 2000);
    return null;
  }
  return usuario;
}

function onAuthChange(callback) {
  db.auth.onAuthStateChange((_event, session) => {
    callback(session?.user || null);
  });
}

/* ─── HEADER DINÂMICO ─── */
async function inicializarHeader() {
  const usuario = await getUsuarioAtual();
  const containerAuth = document.getElementById('auth-container');
  if (!containerAuth) return;
  if (!usuario) {
    containerAuth.innerHTML = `
      <a href="/login.html" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium">
        <i class="fas fa-sign-in-alt mr-1"></i>Entrar
      </a>`;
  } else {
    const isAdminGestor = ['gestor', 'admin'].includes(usuario.role);
    containerAuth.innerHTML = `
      <div class="relative" id="user-dropdown-wrapper">
        <button onclick="toggleDropdown()" class="flex items-center space-x-2 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition text-sm">
          <div class="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            ${(usuario.nome || 'U').charAt(0).toUpperCase()}
          </div>
          <span class="text-gray-700 font-medium hidden sm:block">Olá, ${(usuario.nome || 'Usuário').split(' ')[0]}</span>
          <i class="fas fa-chevron-down text-gray-500 text-xs"></i>
        </button>
        <div id="user-dropdown" class="hidden absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
          <a href="/acompanhar.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
            <i class="fas fa-list-alt mr-2 text-blue-500"></i>Minhas ocorrências
          </a>
          ${isAdminGestor ? `<a href="/admin/index.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
            <i class="fas fa-tachometer-alt mr-2 text-purple-500"></i>Painel Admin
          </a>` : ''}
          <hr class="my-1">
          <button onclick="fazerLogout()" class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
            <i class="fas fa-sign-out-alt mr-2"></i>Sair
          </button>
        </div>
      </div>`;
    document.addEventListener('click', (e) => {
      const wrapper = document.getElementById('user-dropdown-wrapper');
      if (wrapper && !wrapper.contains(e.target)) {
        document.getElementById('user-dropdown')?.classList.add('hidden');
      }
    });
  }
}

function toggleDropdown() {
  document.getElementById('user-dropdown')?.classList.toggle('hidden');
}

document.addEventListener('DOMContentLoaded', inicializarHeader);
