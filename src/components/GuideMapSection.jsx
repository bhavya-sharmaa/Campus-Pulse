import { NavLink, Outlet } from 'react-router-dom';
import WeatherCard from './WeatherCard';

// Layout for the Guide Map pages: header + two links + weather + the page below (Outlet)
export default function GuideMapSection() {
  return (
    <div className="guidemap-wrapper">
      <div className="section-header guidemap-header-row">
        <div>
          <h2 className="section-title">Visual Campus Guide Map</h2>
          <p className="section-subtitle">
            Chitkara University, Punjab Guide Layout Index &amp; Off-Campus Outings
          </p>
        </div>

        <nav className="guidemap-subnav">
          <NavLink
            to="/guidemap"
            end
            className={({ isActive }) => `guidemap-subnav-link ${isActive ? 'active' : ''}`}
          >
            🗺️ Campus Map
          </NavLink>
          <NavLink
            to="/explore"
            className={({ isActive }) => `guidemap-subnav-link ${isActive ? 'active' : ''}`}
          >
            📍 Explore Nearby
          </NavLink>
        </nav>
      </div>

      <WeatherCard />

      <Outlet />
    </div>
  );
}
