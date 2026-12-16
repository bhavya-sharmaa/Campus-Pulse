import { Link } from 'react-router-dom';

// One card in the directory grid
export default function SpotCard({ spot, selected, saved, onSelect, onToggleSave }) {
  const shortDescription =
    spot.description.length > 85 ? spot.description.substring(0, 85) + '…' : spot.description;

  return (
    <article
      className={`glass-card spot-card ${selected ? 'selected-card active-spot-card' : ''}`}
      onClick={() => onSelect(spot.id)}
    >
      <div className="spot-image-placeholder">
        <span className="spot-emoji-icon">{spot.emoji}</span>
        <div className="spot-rank-badge">#{spot.rank}</div>
        {spot.isCustom && <span className="spot-custom-badge">Custom</span>}
        <button
          type="button"
          className={`save-star ${saved ? 'saved' : ''}`}
          aria-label={saved ? `Remove ${spot.name} from saved` : `Save ${spot.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(spot);
          }}
        >
          {saved ? '★' : '☆'}
        </button>
      </div>

      <div className="spot-tag-row">
        <span className={`spot-category-tag tag-${spot.category}`}>{spot.block}</span>
      </div>

      <h3 className="spot-name">{spot.name}</h3>
      <p className="spot-desc-short">{shortDescription}</p>

      <div className="spot-footer">
        <span>📍 {spot.location.split(',')[0]}</span>
        <Link to={`/directory/${spot.id}`} className="spot-info-btn" onClick={(e) => e.stopPropagation()}>
          Details →
        </Link>
      </div>
    </article>
  );
}
