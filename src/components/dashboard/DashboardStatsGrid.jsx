import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import DashboardStatCard from './DashboardStatCard';
import { ENV } from '../../config/env';

function DashboardStatsGrid({ onNavigateTab, locationsCount = 8 }) {
  const timetable = useSelector((state) => state.schedule?.timetable || {});
  const contacts = useSelector((state) => state.contacts?.contacts || []);
  const favorites = useSelector((state) => state.contacts?.favorites || []);

  const scheduleSummary = useMemo(() => {
    const allClasses = Object.values(timetable).flat();
    const total = allClasses.length;
    const completed = allClasses.filter((cls) => cls.completed).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [timetable]);

  return (
    <div className="dashboard-grid" aria-label="Campus summary metrics">
      <DashboardStatCard
        icon="🎓"
        value={ENV.CLASS_GROUP}
        label="Active Class Group"
        subLabel={`${scheduleSummary.completed}/${scheduleSummary.total} classes done (${scheduleSummary.percent}%)`}
        onClick={() => onNavigateTab('schedule')}
        testId="stat-card-schedule"
      />

      <DashboardStatCard
        icon="🗂️"
        value={`${locationsCount} Locations`}
        label="Key Campus Spots Mapped"
        subLabel="Tap to open Campus Directory"
        iconClassName="stat-icon-secondary"
        onClick={() => onNavigateTab('directory')}
        testId="stat-card-directory"
      />

      <DashboardStatCard
        icon="📞"
        value={`${contacts.length} Contacts`}
        label="Emergency Lines Active"
        subLabel={`${favorites.length} pinned to speed-dial`}
        iconClassName="stat-icon-accent"
        onClick={() => onNavigateTab('contacts')}
        testId="stat-card-contacts"
      />
    </div>
  );
}

export default React.memo(DashboardStatsGrid);
