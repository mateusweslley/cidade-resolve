# Cidade Resolve — Frontend (React + Vite)

Este diretório contém a versão refatorada do front-end da plataforma **Cidade Resolve**, migrada de um conjunto de páginas HTML/CSS/JS para uma aplicação **React + Vite** moderna e modular.

---

## ✅ Estrutura do projeto

- `src/`
  - `components/` — componentes reutilizáveis (Header, Sidebar, Cards, etc.)
  - `layouts/` — layouts de página (público e área autenticada)
  - `pages/` — cada rota principal como componente React
  - `services/` — abstrações de acesso a dados (Supabase / API)
  - `contexts/` — providers para autenticação e toast
  - `styles/` — CSS modular por componente e estilos globais

---

## 🚀 Rodando o projeto

```bash
cd frontend
npm install
npm run dev
```

A aplicação ficará disponível em `http://localhost:5173`.

---

## 🧩 Principais funcionalidades implementadas

- Navegação com **React Router** (páginas públicas e protegidas)
- **Autenticação** via Supabase (login, cadastro, sessão)
- Layout principal com **Sidebar + Header + Content**
- Componentização com **CSS Modules** (sem Tailwind)
- Toasts e loading global para feedback de usuário
- Estrutura pronta para integração com backend Node.js via `services/api.js`

---

## 🧭 Como estender

- Adicione novos endpoints no backend e crie serviços em `src/services/`
- Crie novas páginas em `src/pages/` e adicione rotas em `src/App.jsx`
- Reaproveite componentes em `src/components/` para manter consistência

---

## ⚠️ Nota sobre dependências

O projeto foi configurado para ser compatível com Node.js 20.x. Caso surjam erros durante o build, verifique a versão do Node.js e ajuste as dependências conforme necessário.
