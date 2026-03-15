import { useEffect, useMemo, useState } from 'react';
import { fetchUsers, updateUser, inviteUser } from '../services/userService';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/Card';
import styles from '../styles/AdminUsuariosPage.module.css';

const ROLES = ['admin', 'gestor', 'cidadao'];

export default function AdminUsuariosPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('cidadao');
  const { showToast } = useToast();

  const loadUsers = async () => {
    setLoading(true);
    const data = await fetchUsers();
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => (u.nome || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q));
  }, [query, users]);

  const toggleActive = async (user) => {
    try {
      await updateUser(user.id, { ativo: !user.ativo });
      showToast(`Usuário ${user.ativo ? 'desativado' : 'ativado'}.`, 'success');
      await loadUsers();
    } catch {
      showToast('Erro ao atualizar usuário.', 'error');
    }
  };

  const changeRole = async (userId, role) => {
    try {
      await updateUser(userId, { role });
      showToast('Role atualizada.', 'success');
      await loadUsers();
    } catch {
      showToast('Erro ao atualizar role.', 'error');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await inviteUser(inviteEmail, inviteName, inviteRole);
      showToast('Convite enviado.', 'success');
      setInviteEmail('');
      setInviteName('');
      await loadUsers();
    } catch (error) {
      showToast(error.message || 'Erro ao enviar convite.', 'error');
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Usuários</h1>
        <p className={styles.subtitle}>Gerencie os acessos e funções dos usuários do sistema.</p>
      </header>

      <section className={styles.controls}>
        <div className={styles.searchGroup}>
          <input
            className={styles.input}
            placeholder="Buscar por nome ou email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className={styles.button} onClick={loadUsers}>
            Atualizar
          </button>
        </div>
        <Card className={styles.inviteCard} title="Convidar novo usuário">
          <form className={styles.inviteForm} onSubmit={handleInvite}>
            <input
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Nome"
              required
              className={styles.input}
            />
            <input
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Email"
              type="email"
              required
              className={styles.input}
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className={styles.select}
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <button type="submit" className={styles.button}>
              Enviar convite
            </button>
          </form>
        </Card>
      </section>

      <Card className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <span>Nome</span>
          <span>Email</span>
          <span>Role</span>
          <span>Status</span>
          <span>Ações</span>
        </div>
        {loading ? (
          <div className={styles.empty}>Carregando...</div>
        ) : filteredUsers.length === 0 ? (
          <div className={styles.empty}>Nenhum usuário encontrado.</div>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id} className={styles.tableRow}>
              <span>{user.nome || '—'}</span>
              <span>{user.email}</span>
              <span>
                <select
                  className={styles.selectSmall}
                  value={user.role}
                  onChange={(e) => changeRole(user.id, e.target.value)}
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </span>
              <span>{user.ativo ? 'Ativo' : 'Inativo'}</span>
              <span>
                <button
                  className={styles.linkButton}
                  onClick={() => toggleActive(user)}
                >
                  {user.ativo ? 'Desativar' : 'Ativar'}
                </button>
              </span>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
