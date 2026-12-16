import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import LiveClock from './ui/LiveClock';
import { ENV } from '../config/env';

function Navbar({
  currentUser,
  searchQuery,
  setSearchQuery,
  isDark,
  setIsDark,
  handleLogout,
  sidebarOpen,
  setSidebarOpen
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (searchQuery && searchQuery.trim()) {
        if (location.pathname !== '/directory' && location.pathname !== '/explore') {
          navigate('/directory');
        }
      }
    }
  };

  return (
    <div className="app-header">
      <header className="top-bar prev-top-bar">
        <div className="top-bar-left">
          <button
            onClick={() => setSidebarOpen && setSidebarOpen(!sidebarOpen)}
            className="mobile-hamburger-btn mobile-hamburger-trigger"
            title="Toggle Sidebar Navigation"
            aria-label="Toggle Navigation Menu"
          >
            {sidebarOpen ? '✕' : '☰'}
          </button>

          <Link to="/dashboard" className="top-bar-brand-link">
            <span className="top-bar-pulse-logo" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d="M13.4 2.5 5.2 13h5.6l-.2 8.5L18.8 11h-5.6l.2-8.5Z" fill="currentColor" />
              </svg>
            </span>
            <span className="top-bar-brand-text">{ENV.APP_NAME}</span>
            <span className="top-bar-badge">{ENV.CAMPUS_NAME}</span>
          </Link>
        </div>

        <div className="search-box">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="search-input"
            aria-label="Search campus map and directory"
            placeholder="Search map details, classrooms, blocks..."
            value={searchQuery || ''}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery && setSearchQuery('')}
              className="clear-search-btn"
              title="Clear search"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="top-bar-right">
          <LiveClock />

          <button
            className="theme-toggle-btn"
            onClick={() => setIsDark && setIsDark(!isDark)}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label="Toggle Theme"
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {currentUser && (
            <div
              className="top-bar-user-chip"
              title={`${currentUser.fullName || 'Student'} (${currentUser.rollNumber || 'AIML'})`}
            >
              <div className="top-bar-user-avatar">
                {currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'S'}
              </div>
              <span className="top-bar-user-name">
                {currentUser.fullName ? currentUser.fullName.split(' ')[0] : 'Student'}
              </span>
            </div>
          )}

          <button
            className="theme-toggle-btn logout-btn"
            onClick={handleLogout}
            title="Logout from Account"
            aria-label="Logout"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </header>
    </div>
  );
}

export default React.memo(Navbar);
