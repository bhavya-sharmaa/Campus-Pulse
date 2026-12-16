import React, { useState, useMemo, useCallback } from 'react';
import { DEPARTMENTS, CATEGORIES, POPULAR_TAGS } from './departmentsData';
import DashboardStatsGrid from './dashboard/DashboardStatsGrid';
import CampusNoticeCard from './dashboard/CampusNoticeCard';
import DeptCard from './dashboard/DeptCard';
import { ENV } from '../config/env';

const CAMPUS_NOTICES = [
  'Final semester examination schedules are out. Check admin boards.',
  'Library access timings extended till midnight for study week.',
  'Curfew lock timings are strictly monitored at Boys and Girls Hostel gates.',
];

const QUICK_TIPS = [
  'Toggle the theme button at the top-right for late-night study sessions.',
  'Mark classes as complete on your schedule to keep track of attendance.',
  'Use the search bar on the Map directory page to filter key locations immediately.',
];

export default function DashboardSection({ setActiveTab, currentUser, onRoute }) {
  return (
    <div className="dashboard-wrapper">
      <div className="section-header">
        <h2 className="section-title">Welcome to {ENV.APP_NAME}</h2>
        <p className="section-subtitle">
          Your central hub for class timetables, campus gates, and academic blocks.
        </p>
      </div>

      <div className="glass-card dashboard-hero-card">
        <h3 className="dashboard-hero-title">
          Hey there, {currentUser ? currentUser.fullName : 'Student'}! 👋
        </h3>
        <p className="dashboard-hero-desc">
          {ENV.APP_NAME} helps you manage your weekly study sessions and navigate the campus. Track your {ENV.CLASS_GROUP} classes, customize schedules, view operational details of libraries and dispensaries, or check hostel gate curfew timings.
        </p>
        <div className="dashboard-hero-actions">
          <button
            type="button"
            className="btn-submit btn-submit-hero"
            onClick={() => setActiveTab('directory')}
          >
            Campus Directory 🗂️
          </button>
          <button
            type="button"
            className="contact-action-btn btn-secondary-hero"
            onClick={() => setActiveTab('schedule')}
          >
            View Timetable 📝
          </button>
        </div>
      </div>

      <DashboardStatsGrid onNavigateTab={setActiveTab} />

      <div className="dashboard-shortcuts-grid">
        <CampusNoticeCard title="📌 Campus Notice" items={CAMPUS_NOTICES} />
        <CampusNoticeCard title="💡 Quick Tips" items={QUICK_TIPS} />
      </div>

      <UniversityDirectory onRoute={onRoute} />
    </div>
  );
}

function UniversityDirectory({ onRoute }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [activeTag, setActiveTag] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEPARTMENTS.filter((d) => {
      const matchCat = category === 'all' || d.category === category;
      const matchTag = !activeTag || d.tags.includes(activeTag);
      const matchSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.building.toLowerCase().includes(q) ||
        d.dean.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchCat && matchTag && matchSearch;
    });
  }, [search, category, activeTag]);

  const handleTagClick = useCallback((tag) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
    setCategory('all');
  }, []);

  return (
    <section className="ud-section">
      <div className="ud-header">
        <p className="ud-eyebrow">UNIVERSITY DIRECTORY</p>
        <h2 className="ud-title">Campus Departments &amp; Facilities</h2>
        <p className="ud-subtitle">
          Instant contact details, dean offices, administrative wings, and 1-tap route guidance.
        </p>
      </div>

      <div className="ud-controls">
        <div className="ud-search-box">
          <span className="ud-search-icon" aria-hidden="true">🔍</span>
          <input
            className="ud-search-input"
            type="text"
            aria-label="Search departments"
            placeholder="Search by department name, building, dean, or keywords..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveTag(null);
            }}
          />
          {search && (
            <button
              type="button"
              className="ud-clear-btn"
              onClick={() => setSearch('')}
              aria-label="Clear department search"
            >
              ✕
            </button>
          )}
        </div>
        <div className="ud-select-wrapper">
          <select
            className="ud-category-select"
            aria-label="Filter departments by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setActiveTag(null);
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <span className="ud-select-arrow" aria-hidden="true">▾</span>
        </div>
      </div>

      <div className="ud-tags-row">
        <span className="ud-tags-label">⚡ Popular:</span>
        {POPULAR_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`ud-tag-chip${activeTag === tag ? ' ud-tag-chip--active' : ''}`}
            onClick={() => handleTagClick(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="ud-empty">
          <span aria-hidden="true">🔎</span>
          <p>No departments match your search. Try a different keyword or category.</p>
        </div>
      ) : (
        <div className="ud-cards-grid">
          {filtered.map((dept) => (
            <DeptCard key={dept.id} dept={dept} onRoute={onRoute} />
          ))}
        </div>
      )}
    </section>
  );
}
