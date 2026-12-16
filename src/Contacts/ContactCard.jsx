import React from 'react';

function ContactCard({
  contact,
  isFavorite,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopyPhone,
  onDownloadVCard,
  onViewDetails,
}) {
  const is24x7 = Boolean(
    contact.hours &&
      (contact.hours.includes('24') || contact.hours.toLowerCase().includes('call'))
  );

  return (
    <div className={`glass-card contact-card ${isFavorite ? 'is-starred' : ''}`}>
      <div className="contact-card-top">
        <div className="contact-avatar" aria-hidden="true">
          {contact.emoji}
        </div>
        <div className="card-top-actions">
          <button
            type="button"
            className="edit-card-btn"
            onClick={() => onEdit(contact)}
            title="Edit this contact (Update)"
            aria-label={`Edit ${contact.name}`}
          >
            ✏️
          </button>
          <button
            type="button"
            className="delete-card-btn"
            onClick={() => onDelete(contact.id, contact.name)}
            title="Delete this contact"
            aria-label={`Delete ${contact.name}`}
          >
            🗑️
          </button>
          <button
            type="button"
            className={`favorite-star-btn ${isFavorite ? 'starred' : ''}`}
            onClick={() => onToggleFavorite(contact.id, contact.name)}
            title={isFavorite ? 'Unpin from Quick Dial' : 'Pin to Quick Dial'}
            aria-label={
              isFavorite
                ? `Unpin ${contact.name} from Quick Dial`
                : `Pin ${contact.name} to Quick Dial`
            }
            aria-pressed={isFavorite}
          >
            {isFavorite ? '★' : '☆'}
          </button>
        </div>
      </div>

      <h3 className="contact-title">{contact.name}</h3>
      <span className="contact-role">{contact.role}</span>

      <div className="contact-badges-row">
        <span className={`duty-badge ${is24x7 ? 'duty-247' : 'duty-office'}`}>
          {is24x7 ? '🟢 24/7 On-Duty' : '🕒 Office Hours'}
        </span>
        {contact.location && (
          <span className="location-pill">📍 {contact.location.split(',')[0]}</span>
        )}
      </div>

      <div className="contact-number font-mono">{contact.phone}</div>

      <div className="contact-card-actions">
        <button
          type="button"
          className="contact-action-btn copy-btn"
          onClick={() => onCopyPhone(contact.phone, contact.name)}
          title="Copy number to clipboard"
        >
          📋 Copy
        </button>

        <button
          type="button"
          className="contact-action-btn vcard-btn"
          onClick={() => onDownloadVCard(contact)}
          title="Save vCard to smartphone"
        >
          📲 Save
        </button>

        <button
          type="button"
          className="contact-action-btn details-btn"
          onClick={() => onViewDetails(contact)}
          title="View office location & full details"
        >
          ℹ️ Details
        </button>
      </div>
    </div>
  );
}

export default React.memo(ContactCard);
