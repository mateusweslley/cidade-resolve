/**
 * CIDADE RESOLVE - UTILS.JS
 * Utilitários globais: alertas, loading, confirmações
 */

/* ─── TOAST ALERTS ─── */
function mostrarAlerta(msg, tipo = 'info') {
  const cores = {
    sucesso: 'bg-green-500',
    erro:    'bg-red-500',
    aviso:   'bg-yellow-500',
    info:    'bg-blue-500'
  };
  const icones = {
    sucesso: 'fa-check-circle',
    erro:    'fa-times-circle',
    aviso:   'fa-exclamation-triangle',
    info:    'fa-info-circle'
  };
  const container = document.getElementById('toast-container') || criarToastContainer();
  const toast = document.createElement('div');
  toast.className = `flex items-center space-x-3 ${cores[tipo] || cores.info} text-white px-4 py-3 rounded-lg shadow-lg max-w-xs transform translate-y-2 opacity-0 transition-all duration-300`;
  toast.innerHTML = `
    <i class="fas ${icones[tipo] || icones.info} text-lg flex-shrink-0"></i>
    <span class="text-sm font-medium">${msg}</span>
    <button onclick="this.parentElement.remove()" class="ml-auto pl-2 opacity-70 hover:opacity-100">
      <i class="fas fa-times text-xs"></i>
    </button>`;
  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
  });
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

function criarToastContainer() {
  const div = document.createElement('div');
  div.id = 'toast-container';
  div.className = 'fixed bottom-4 right-4 z-[9999] flex flex-col space-y-2';
  document.body.appendChild(div);
  return div;
}

/* ─── LOADING OVERLAY ─── */
function mostrarLoading(ativo) {
  let overlay = document.getElementById('loading-overlay');
  if (ativo) {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'loading-overlay';
      overlay.className = 'fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-[9998]';
      overlay.innerHTML = `
        <div class="bg-white rounded-xl p-6 flex flex-col items-center space-y-3 shadow-xl">
          <div class="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p class="text-gray-600 text-sm font-medium">Carregando...</p>
        </div>`;
      document.body.appendChild(overlay);
    }
    overlay.classList.remove('hidden');
  } else {
    if (overlay) overlay.classList.add('hidden');
  }
}

/* ─── MODAL DE CONFIRMAÇÃO ─── */
function confirmar(msg, titulo = 'Confirmar ação') {
  return new Promise((resolve) => {
    let modal = document.getElementById('confirm-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'confirm-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9997]';
    modal.innerHTML = `
      <div class="bg-white rounded-xl p-6 max-w-sm mx-4 shadow-2xl">
        <div class="flex items-center space-x-3 mb-4">
          <div class="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
            <i class="fas fa-question text-yellow-600"></i>
          </div>
          <h3 class="font-bold text-gray-800">${titulo}</h3>
        </div>
        <p class="text-gray-600 mb-6 text-sm">${msg}</p>
        <div class="flex space-x-3">
          <button id="confirm-no" class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium">Cancelar</button>
          <button id="confirm-yes" class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium">Confirmar</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('#confirm-yes').addEventListener('click', () => { modal.remove(); resolve(true); });
    modal.querySelector('#confirm-no').addEventListener('click',  () => { modal.remove(); resolve(false); });
    modal.addEventListener('click', (e) => { if (e.target === modal) { modal.remove(); resolve(false); } });
  });
}

/* ─── BADGE DE STATUS ─── */
function badgeStatus(status) {
  const map = {
    'Novo':        'bg-blue-100 text-blue-800',
    'Em análise':  'bg-yellow-100 text-yellow-800',
    'Em andamento':'bg-orange-100 text-orange-800',
    'Resolvido':   'bg-green-100 text-green-800',
    'Rejeitado':   'bg-red-100 text-red-800',
    'Arquivado':   'bg-gray-100 text-gray-600'
  };
  const cls = map[status] || 'bg-gray-100 text-gray-600';
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}">${status}</span>`;
}

/* ─── ÍCONE DE STATUS TIMELINE ─── */
function iconeStatus(status) {
  const map = {
    'Novo':        { icon: 'fa-plus-circle',     color: 'text-blue-500',   bg: 'bg-blue-100' },
    'Em análise':  { icon: 'fa-search',           color: 'text-yellow-600', bg: 'bg-yellow-100' },
    'Em andamento':{ icon: 'fa-tools',            color: 'text-orange-600', bg: 'bg-orange-100' },
    'Resolvido':   { icon: 'fa-check-circle',     color: 'text-green-600',  bg: 'bg-green-100' },
    'Rejeitado':   { icon: 'fa-times-circle',     color: 'text-red-500',    bg: 'bg-red-100' },
    'Arquivado':   { icon: 'fa-archive',          color: 'text-gray-500',   bg: 'bg-gray-100' }
  };
  return map[status] || { icon: 'fa-circle', color: 'text-gray-400', bg: 'bg-gray-100' };
}

/* ─── FORMATAÇÕES ─── */
function formatarData(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function formatarDataHora(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function calcularDiasAberto(dataISO) {
  const diff = new Date() - new Date(dataISO);
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
function slaStatus(prazoISO) {
  if (!prazoISO) return { label: '—', cls: 'text-gray-400' };
  const diff = new Date(prazoISO) - new Date();
  const horas = diff / (1000 * 60 * 60);
  if (horas < 0)   return { label: 'Vencido',  cls: 'text-red-600',    icon: 'fa-exclamation-circle' };
  if (horas < 48)  return { label: '< 48h',    cls: 'text-yellow-600', icon: 'fa-clock' };
  return { label: `${Math.floor(horas/24)}d restantes`, cls: 'text-green-600', icon: 'fa-check-circle' };
}

/* ─── COMPRESSÃO DE IMAGEM ─── */
function comprimirImagem(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth) { height = (height * maxWidth) / width; width = maxWidth; }
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        resolve(new File([blob], file.name, { type: 'image/jpeg' }));
      }, 'image/jpeg', quality);
    };
    img.src = url;
  });
}

/* ─── CLIPBOARD ─── */
async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    mostrarAlerta('Copiado para a área de transferência!', 'sucesso');
  } catch {
    mostrarAlerta('Não foi possível copiar automaticamente.', 'aviso');
  }
}

/* ─── MOBILE MENU ─── */
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', () => menu.classList.toggle('hidden'));
  }
});
