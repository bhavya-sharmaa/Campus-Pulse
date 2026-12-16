import React from 'react';

export default function PageLoader({ label = 'Loading CampusPulse module...' }) {
  return (
    <div
      className="glass-card skeleton-card"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line skeleton-sub" />
      <div className="skeleton-grid">
        <div className="skeleton-box" />
        <div className="skeleton-box" />
        <div className="skeleton-box" />
      </div>
      <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        {label}
      </p>
    </div>
  );
}
