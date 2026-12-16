import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ENV } from '../config/env';

function Sidebar({ sidebarOpen, setSidebarOpen, mobileOpen, setMobileOpen, currentUser }) {
  const location = useLocation();
  const isOpen = sidebarOpen !== undefined ? sidebarOpen : mobileOpen;
  const handleClose = () => {
    if (typeof window !== 'undefined' && !window.matchMedia('(max-width: 768px)').matches) return;
    if (setSidebarOpen) setSidebarOpen(false);
    if (setMobileOpen) setMobileOpen(false);
  };

  const menuItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'directory', path: '/directory', label: 'Campus Directory', icon: '🗂️' },
    { id: 'explore', path: '/explore', label: 'Explore Nearby', icon: '🧭' },
    { id: 'github', path: '/github', label: 'GitHub Explorer', icon: '🐙' },
    { id: 'guidemap', path: '/guidemap', label: 'Visual Guide Map', icon: '🗺️' },
    { id: 'schedule', path: '/schedule', label: 'Schedule Planner', icon: '📝' },
    { id: 'contacts', path: '/contacts', label: 'Emergency Contacts', icon: '📞' },
    { id: 'helpdesk', path: '/helpdesk', label: 'Helpdesk Inquiry', icon: '🎫' }
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'mobile-open sidebar-open' : ''}`}>
      <div className="logo-section">
        <div className="logo-pulse" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="M13.4 2.5 5.2 13h5.6l-.2 8.5L18.8 11h-5.6l.2-8.5Z" fill="currentColor" />
          </svg>
        </div>
        <h1 className="logo-text">{ENV.APP_NAME}</h1>
      </div>

      <ul className="nav-links">
        {menuItems.map((item) => {
          const isActive =
            item.id === 'dashboard'
              ? location.pathname === '/' || location.pathname === '/dashboard'
              : location.pathname === item.path;

          return (
            <li key={item.id} className="nav-item">
              <NavLink
                to={item.path}
                className={`nav-btn ${isActive ? 'active' : ''}`}
                onClick={handleClose}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>

      {currentUser && (
        <div
          className="sidebar-user"
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            marginBottom: '1rem',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '1rem',
              flexShrink: 0,
            }}
          >
            {currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', textAlign: 'left' }}>
            <span
              style={{
                fontSize: '0.85rem',
                fontWeight: '600',
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
              }}
            >
              {currentUser.fullName}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {currentUser.department ? currentUser.department.toUpperCase() : 'CSE'} • Yr {currentUser.year || '1'}
            </span>
          </div>
        </div>
      )}

      <div className="sidebar-footer" style={currentUser ? { marginTop: '0' } : {}}>
        <p>© 2026 {ENV.APP_NAME}</p>
        <p>Front End Project • 2nd Year</p>
      </div>
    </aside>
  );
}

export default React.memo(Sidebar);
