import { NavLink, Outlet } from 'react-router-dom';
import { Icon } from '../ui/icons';
import { PwaStatus } from './PwaStatus';

const navigation = [
  { to: '/today', label: 'Today', icon: 'today' as const },
  { to: '/routines', label: 'Routines', icon: 'routines' as const },
  { to: '/settings', label: 'Settings', icon: 'settings' as const },
];

export function AppShell() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <PwaStatus />
      <header className="site-header">
        <NavLink className="brand" to="/today" aria-label="NoForgets home">
          <span className="brand-mark" aria-hidden="true">
            N
          </span>
          <span>NoForgets</span>
        </NavLink>
        <NavLink className="button button--primary header-action" to="/create">
          Create a routine
        </NavLink>
      </header>
      <nav className="primary-nav" aria-label="Primary">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) =>
              `nav-link${isActive ? ' nav-link--active' : ''}`
            }
            key={item.to}
            to={item.to}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="page-area">
        <Outlet />
      </div>
    </div>
  );
}
