import React from 'react';

function CampusNoticeCard({ title, items = [] }) {
  return (
    <div className="glass-card">
      <h3 className="dashboard-shortcut-title">{title}</h3>
      <ul className="dashboard-shortcut-list">
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default React.memo(CampusNoticeCard);
