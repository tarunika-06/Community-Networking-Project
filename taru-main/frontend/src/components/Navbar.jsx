import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown, Compass, LayoutDashboard, LogIn, LogOut, Menu,
  Rss, ShieldCheck, Sparkles, User as UserIcon, X, Settings,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { Avatar } from './ui';

const navItems = [
  { to: '/', label: 'Home', icon: Sparkles, end: true },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/feed', label: 'Community Feed', icon: Rss },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, authed: true },
];

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Sangam home">
      <span className="brand-mark">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="7" cy="8" r="3" />
          <circle cx="17" cy="8" r="3" />
          <circle cx="12" cy="17" r="3" />
          <path d="M9.4 9.6 11 14M14.6 9.6 13 14M9.4 9.6h5.2M11 14l1 3" />
        </svg>
      </span>
      <span className="brand-text">
        <span className="brand-name">Sangam</span>
        <span className="brand-tag">Community Platform</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { user, logout, isAuthed, canModerate, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = async () => {
    setMenu(false);
    setOpen(false);
    await logout();
    navigate('/');
  };

  const go = (path) => {
    setMenu(false);
    navigate(path);
  };

  const visible = navItems.filter((i) => !i.authed || isAuthed);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Brand />

        <nav className="nav-links" aria-label="Primary">
          {visible.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-right">
          {isAuthed ? (
            <div className="user-menu" ref={menuRef}>
              <button
                className={`user-trigger ${menu ? 'open' : ''}`}
                onClick={() => setMenu((m) => !m)}
                aria-haspopup="menu"
                aria-expanded={menu}
              >
                <Avatar name={user.name} id={user.id} size="md" />
                <span className="u-name">
                  <strong>{user.name.split(' ')[0]}</strong>
                  <span>{user.role.replace('_', ' ')}</span>
                </span>
                <ChevronDown className="chev" size={16} />
              </button>

              {menu && (
                <div className="dropdown" role="menu">
                  <div className="dropdown-head">
                    <strong style={{ fontSize: '0.93rem' }}>{user.name}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--faint)' }}>{user.email}</div>
                  </div>
                  <button className="dropdown-item" onClick={() => go('/dashboard')}>
                    <LayoutDashboard size={16} /> Dashboard
                  </button>
                  <button className="dropdown-item" onClick={() => go('/profile')}>
                    <UserIcon size={16} /> My profile
                  </button>
                  {canModerate && (
                    <button className="dropdown-item" onClick={() => go('/moderation')}>
                      <ShieldCheck size={16} /> Moderation queue
                    </button>
                  )}
                  {isAdmin && (
                    <button className="dropdown-item" onClick={() => go('/admin')}>
                      <Settings size={16} /> Admin panel
                    </button>
                  )}
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm nav-cta-desktop">
                <LogIn size={15} /> Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm nav-cta-desktop">
                Get started
              </Link>
            </>
          )}
          <button className="icon-btn nav-burger" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div className={`mobile-panel ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="mobile-panel-backdrop" onClick={() => setOpen(false)} />
        <div className="mobile-panel-sheet" role="dialog" aria-label="Navigation menu">
          <div className="row-between mb-2">
            <Brand />
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={20} />
            </button>
          </div>

          {isAuthed && (
            <div className="mobile-user">
              <Avatar name={user.name} id={user.id} size="lg" />
              <div>
                <strong>{user.name}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--faint)' }}>{user.email}</div>
              </div>
            </div>
          )}

          {visible.map((item) => (
            <button key={item.to} className="nav-link" onClick={() => go(item.to)}>
              <item.icon size={17} />
              {item.label}
            </button>
          ))}
          {isAuthed && canModerate && (
            <button className="nav-link" onClick={() => go('/moderation')}>
              <ShieldCheck size={17} /> Moderation queue
            </button>
          )}
          {isAuthed && isAdmin && (
            <button className="nav-link" onClick={() => go('/admin')}>
              <Settings size={17} /> Admin panel
            </button>
          )}
          {isAuthed && (
            <button className="nav-link" onClick={() => go('/profile')}>
              <UserIcon size={17} /> My profile
            </button>
          )}

          <div className="mobile-actions">
            {isAuthed ? (
              <button className="btn btn-danger" onClick={handleLogout}>
                <LogOut size={16} /> Sign out
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-block" onClick={() => setOpen(false)}>
                  <LogIn size={16} /> Sign in
                </Link>
                <Link to="/register" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
