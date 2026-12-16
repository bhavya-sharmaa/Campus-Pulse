import React from 'react';

function DashboardStatCard({
  icon,
  value,
  label,
  subLabel,
  iconClassName = '',
  onClick,
  testId,
}) {
  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && onClick) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className="glass-card stat-card"
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      data-testid={testId}
    >
      <div className={`stat-icon ${iconClassName}`.trim()} aria-hidden="true">
        {icon}
      </div>
      <div className="stat-info">
        <h3>{value}</h3>
        <p>{label}</p>
        {subLabel && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {subLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export default React.memo(DashboardStatCard);
