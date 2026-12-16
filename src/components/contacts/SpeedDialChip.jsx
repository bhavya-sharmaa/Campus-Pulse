import React from 'react';

function SpeedDialChip({ contact, onCopyPhone, onToggleFavorite }) {
  return (
    <div className="speed-dial-chip">
      <span className="chip-avatar" aria-hidden="true">{contact.emoji}</span>
      <div className="chip-info">
        <span className="chip-name">{contact.name}</span>
        <span className="chip-phone font-mono">{contact.phone}</span>
      </div>
      <button
        type="button"
        className="chip-action-btn"
        onClick={() => onCopyPhone(contact.phone, contact.name)}
        title="Copy number"
        aria-label={`Copy phone number for ${contact.name}`}
      >
        📋
      </button>
      <button
        type="button"
        className="chip-action-btn unstar-btn"
        onClick={() => onToggleFavorite(contact.id, contact.name)}
        title="Unpin contact"
        aria-label={`Unpin ${contact.name} from speed dial`}
      >
        ★
      </button>
    </div>
  );
}

export default React.memo(SpeedDialChip);
