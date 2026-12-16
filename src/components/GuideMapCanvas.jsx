import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import LoadError from './ui/LoadError';

// Campus map image + an index table of all places
export default function GuideMapCanvas() {
  const { spots, loading, error, reload, favorites, toggleFavorite } = useCampus();
  const [filter, setFilter] = useState('');

  const text = filter.trim().toLowerCase();
  const rows = spots.filter((s) => (s.name + ' ' + s.block + ' ' + s.location).toLowerCase().includes(text));

  return (
    <div className="glass-card guidemap-card">
      <p className="guidemap-description">Campus guide map and index of all campus places.</p>

      {/* Map image */}
      <figure className="guidemap-image-frame map-scroll">
        <div className="map-canvas">
          <img src="/chitkara_map.jpeg" alt="Chitkara University Punjab Map Guide" className="guidemap-image" />
        </div>
      </figure>

      {/* Index table */}
      <div className="guidemap-table-wrapper">
        <div className="table-head-row">
          <h3 className="guidemap-table-title">🗺️ Map Index Reference ({rows.length})</h3>
          <div className="table-controls-row">
            <input
              className="form-input table-filter"
              placeholder="Filter by name, block, or location…"
              aria-label="Filter map index reference"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : loading ? (
          <div className="glass-card skeleton-card" />
        ) : (
          <div className="table-scroll">
            <table className="guidemap-table">
              <thead>
                <tr>
                  <th className="guidemap-rank-header">Rank</th>
                  <th>Location / Facility Name</th>
                  <th>Campus Block Location</th>
                  <th className="guidemap-lookup-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((spot) => (
                  <tr key={spot.id}>
                    <td className="guidemap-rank-cell">#{spot.rank}</td>
                    <td className="guidemap-name-cell">
                      {spot.emoji} {spot.name}
                    </td>
                    <td>{spot.block}</td>
                    <td className="row-actions">
                      <Link to={`/directory/${spot.id}`} className="spot-info-btn guidemap-lookup-btn">
                        View Details →
                      </Link>
                      <button
                        type="button"
                        className={`chip-btn ${favorites.includes(spot.id) ? 'chip-on' : ''}`}
                        aria-label={`Save ${spot.name}`}
                        onClick={() => toggleFavorite(spot)}
                      >
                        {favorites.includes(spot.id) ? '★' : '☆'}
                      </button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="table-empty">
                      No match for “{filter}”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}