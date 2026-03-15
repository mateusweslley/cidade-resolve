import { NavLink } from 'react-router-dom';
import { FaChartLine, FaMapMarkedAlt, FaFileAlt, FaClipboardList, FaUsers } from 'react-icons/fa';
import styles from '../styles/Sidebar.module.css';

const navSections = [
  {
    title: 'Principal',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: FaChartLine },
      { label: 'Mapa', to: '/mapa', icon: FaMapMarkedAlt },
      { label: 'Transparência', to: '/transparencia', icon: FaFileAlt },
      { label: 'Acompanhar', to: '/acompanhar', icon: FaClipboardList },
    ],
  },
  {
    title: 'Administração',
    items: [
      { label: 'Chamados', to: '/admin/ocorrencias', icon: FaClipboardList },
      { label: 'Usuários', to: '/admin/usuarios', icon: FaUsers },
    ],
  },
];

export default function Sidebar({ collapsed }) {
  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.brand}>
        <span className={styles.logo} aria-hidden="true">
          CR
        </span>
        <span className={styles.brandText}>Cidade Resolve</span>
      </div>

      <nav className={styles.nav} aria-label="Menu principal">
        {navSections.map((section) => (
          <div key={section.title} className={styles.section}>
            <div className={styles.sectionTitle}>{section.title}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `${styles.link} ${isActive ? styles.active : ''}`
                  }
                >
                  <span className={styles.icon} aria-hidden="true">
                    <Icon />
                  </span>
                  <span className={styles.label}>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
