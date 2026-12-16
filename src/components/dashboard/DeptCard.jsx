import React from 'react';
import { CATEGORY_META } from '../departmentsData';

function DeptCard({ dept, onRoute }) {
  const meta = CATEGORY_META[dept.category] || CATEGORY_META.academic;

  return (
    <div className="ud-dept-card glass-card">
      <div className="ud-card-header">
        <span
          className="ud-category-badge"
          style={{ background: meta.bg, color: meta.color }}
        >
          {meta.label}
        </span>
        <span className="ud-info-btn" title={dept.dean} aria-label={`Department head: ${dept.dean}`}>
          ℹ️
        </span>
      </div>

      <h3 className="ud-dept-name">{dept.name}</h3>

      <p className="ud-dept-location">
        <span className="ud-loc-icon" aria-hidden="true">📍</span>
        <strong>{dept.building}</strong>
        {dept.floors && <span className="ud-loc-floor"> • {dept.floors}</span>}
      </p>

      <p className="ud-dept-desc">{dept.description}</p>

      <div className="ud-card-footer">
        <span className="ud-dean-name">{dept.dean}</span>
        <button
          type="button"
          className="ud-route-btn"
          onClick={() => onRoute && onRoute(dept.building)}
        >
          <span aria-hidden="true">✈</span> Route
        </button>
      </div>
    </div>
  );
}

export default React.memo(DeptCard);
