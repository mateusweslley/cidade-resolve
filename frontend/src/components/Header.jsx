import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaBars, FaChevronDown, FaSignInAlt, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import styles from '../styles/Header.module.css';

const navItems = [
  { label: 'Início', to: '/' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Mapa', to: '/mapa' },
  { label: 'Transparência', to: '/transparencia' },
  { label: 'Acompanhar', to: '/acompanhar' },
];

export default function Header({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState(false);

  const isActive = (path) => location.pathname === path;

  const firstName = useMemo(() => {
    if (!user) return null;
    return (user.nome || user.email || '').split(' ')[0];
  }, [user]);

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button className={styles.menuButton} onClick={onToggleSidebar} aria-label="Abrir menu">
          <FaBars />
        </button>
        <Link to="/" className={styles.brand}>
          Cidade Resolve
        </Link>
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`${styles.navLink} ${isActive(item.to) ? styles.active : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className={styles.right}>
        {!user ? (
          <Link to="/login" className={styles.loginButton}>
            <FaSignInAlt /> Entrar
          </Link>
        ) : (
          <div className={styles.userMenu}>
            <button className={styles.userButton} onClick={() => setOpenMenu((v) => !v)}>
              <span className={styles.avatar}>{(firstName || 'U')[0].toUpperCase()}</span>
              <span className={styles.userName}>{firstName}</span>
              <FaChevronDown className={styles.userChevron} />
            </button>
            {openMenu && (
              <div className={styles.userDropdown}>
                <Link to="/dashboard" className={styles.dropdownItem} onClick={() => setOpenMenu(false)}>
                  <FaTachometerAlt className={styles.dropdownIcon} /> Painel
                </Link>
                <button
                  type="button"
                  className={styles.dropdownItem}
                  onClick={() => {
                    setOpenMenu(false);
                    logout();
                  }}
                >
                  <FaSignOutAlt className={styles.dropdownIcon} /> Sair
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
