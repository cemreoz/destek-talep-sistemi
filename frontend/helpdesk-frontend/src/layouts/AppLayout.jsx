import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutGrid, ListChecks, Plus, Users, LogOut, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const userLinks = [
  { to: '/panel', label: 'Panel', icon: LayoutGrid },
  { to: '/talepler', label: 'Destek Talepleri', icon: ListChecks },
  { to: '/talepler/yeni', label: 'Yeni Talep', icon: Plus },
];

const adminLinks = [
  { to: '/admin/panel', label: 'Panel', icon: LayoutGrid },
  { to: '/admin/talepler', label: 'Tüm Talepler', icon: ListChecks },
  { to: '/admin/kullanicilar', label: 'Kullanıcılar', icon: Users },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'Admin' ? adminLinks : userLinks;

  function handleLogout() {
    logout();
    navigate('/giris');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon"><Zap size={14} /></span>
          <span className="sidebar-brand-mark">IT//</span>
          <span>Helpdesk</span>
        </div>
        <nav className="sidebar-nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/panel' || link.to === '/admin/panel'}
                className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              >
                <span className="sidebar-link-icon"><Icon size={16} /></span>
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
            <div>
              <div className="sidebar-user-name">{user?.firstName} {user?.lastName}</div>
              <div className="sidebar-user-role">{user?.role === 'Admin' ? 'Yönetici' : 'Kullanıcı'}</div>
            </div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={13} />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}
