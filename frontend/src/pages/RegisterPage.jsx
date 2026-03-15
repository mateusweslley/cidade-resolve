import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import styles from '../styles/AuthPage.module.css';

export default function RegisterPage() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [telefone, setTelefone] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const result = await register({ nome, email, password: senha, telefone });
      if (result.confirmationRequired) {
        showToast('Verifique seu email para confirmar o cadastro.', 'success');
      } else {
        showToast('Conta criada com sucesso!', 'success');
        navigate('/dashboard');
      }
    } catch (error) {
      showToast(error.message || 'Erro ao criar conta.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Criar conta</h1>
        <p className={styles.subtitle}>Cadastre-se para acompanhar seus chamados e contribuir com a cidade.</p>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Nome completo</span>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              className={styles.input}
              placeholder="Seu nome"
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={styles.input}
              placeholder="seu@email.com"
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Senha</span>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              className={styles.input}
              placeholder="••••••••"
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Telefone</span>
            <input
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              className={styles.input}
              placeholder="(xx) xxxxx-xxxx"
            />
          </label>
          <button type="submit" className={styles.primaryButton} disabled={loading}>
            {loading ? 'Criando...' : 'Criar conta'}
          </button>
        </form>
        <div className={styles.footerText}>
          <span>Já tem conta?</span>
          <Link to="/login" className={styles.link}>
            Entrar
          </Link>
        </div>
      </div>
    </div>
  );
}
