import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/useToast';
import Modal from './ui/Modal';

const PLACE_TAGS = ['Study Spot', 'Hangout', 'Exam Prep', 'Quick Errand'];

// Saved places with a note, a tag and a "visited" button for each
export default function SavedPlacesPage() {
  const toast = useToast();
  const { spots, loading, favorites, toggleFavorite, clearFavorites, savedMeta, updateSavedMeta } = useCampus();

  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [showClearModal, setShowClearModal] = useState(false);

  const savedSpots = spots.filter((s) => favorites.includes(s.id));
  const visitedCount = savedSpots.filter((s) => savedMeta[s.id] && savedMeta[s.id].visited).length;
  const progress = savedSpots.length > 0 ? Math.round((visitedCount / savedSpots.length) * 100) : 0;

  const startEditing = (spot) => {
    setEditingId(spot.id);
    setNoteDraft(savedMeta[spot.id] ? savedMeta[spot.id].note : '');
  };

  const saveNote = (spot) => {
    updateSavedMeta(spot.id, { note: noteDraft.trim() });
    setEditingId(null);
    toast.success('Saved note for ' + spot.name + ' 📝');
  };

  const toggleVisited = (spot) => {
    const visited = !(savedMeta[spot.id] && savedMeta[spot.id].visited);
    updateSavedMeta(spot.id, { visited });
    toast.info(visited ? 'Marked ' + spot.name + ' as visited ✓' : 'Marked ' + spot.name + ' as to-visit');
  };

  return (
    <div className="saved-wrapper">
      <div className="section-header saved-header-row">
        <div>
          <h2 className="section-title">Saved Places ⭐</h2>
          <p className="section-subtitle">
            Organize your favorite campus spots with personal notes, tags, and visit tracking.
          </p>
        </div>
        {savedSpots.length > 0 && (
          <div className="saved-header-actions">
            <button type="button" className="chip-btn" onClick={() => setShowClearModal(true)}>
              🗑 Clear All
            </button>
          </div>
        )}
      </div>

      {!loading && savedSpots.length === 0 ? (
        <div className="glass-card empty-detail-state">
          <span className="empty-icon">⭐</span>
          <h3>Nothing saved yet</h3>
          <p>Tap the star on any place in the Campus Directory or Guide Map to keep it here.</p>
          <div className="detail-actions">
            <Link to="/directory" className="btn-submit retry-btn">
              Browse directory
            </Link>
            <Link to="/guidemap" className="contact-action-btn retry-btn">
              Open guide map
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="glass-card saved-summary-card">
            <div className="saved-summary-top">
              <div>
                <strong>Campus Exploration Progress</strong>
                <p className="section-subtitle">
                  {visitedCount} of {savedSpots.length} saved places visited ({progress}%)
                </p>
              </div>
              <span className="progress-pill-badge">{savedSpots.length} Saved</span>
            </div>
            <div className="saved-progress-track">
              <div className="saved-progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="saved-list">
            {savedSpots.map((spot) => {
              const meta = savedMeta[spot.id] || {};
              const isVisited = Boolean(meta.visited);
              const tag = meta.tag || 'Study Spot';
              const isEditing = editingId === spot.id;

              return (
                <article key={spot.id} className={`glass-card saved-item-card ${isVisited ? 'saved-visited' : ''}`}>
                  <div className="saved-row">
                    <span className="saved-emoji">{spot.emoji}</span>
                    <div className="saved-info">
                      <div className="saved-title-line">
                        <h3 className="spot-name">{spot.name}</h3>
                        <span className="spot-category-tag tag-academic">{tag}</span>
                      </div>
                      <p className="section-subtitle">
                        {spot.block} • {spot.location}
                      </p>
                    </div>

                    <div className="saved-row-controls">
                      <button
                        type="button"
                        className={`chip-btn ${isVisited ? 'chip-on' : ''}`}
                        onClick={() => toggleVisited(spot)}
                      >
                        {isVisited ? '✓ Visited' : '○ Mark visited'}
                      </button>

                      <select
                        className="form-input sort-select"
                        aria-label={`Tag for ${spot.name}`}
                        value={tag}
                        onChange={(e) => updateSavedMeta(spot.id, { tag: e.target.value })}
                      >
                        {PLACE_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="chip-btn"
                        onClick={() => (isEditing ? setEditingId(null) : startEditing(spot))}
                      >
                        {meta.note ? '✏️ Edit note' : '📝 Add note'}
                      </button>

                      <Link to={`/directory/${spot.id}`} className="spot-info-btn">
                        Details →
                      </Link>
                      <Link to={`/guidemap?circle=${spot.mappingNo}`} className="spot-info-btn">
                        Map
                      </Link>
                      <button type="button" className="chip-btn" onClick={() => toggleFavorite(spot)}>
                        Remove
                      </button>
                    </div>
                  </div>

                  {meta.note && !isEditing && (
                    <div className="saved-note-banner">
                      <strong>Note:</strong> {meta.note}
                    </div>
                  )}

                  {isEditing && (
                    <div className="saved-note-editor">
                      <textarea
                        className="note-textarea"
                        rows={2}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add personal reminder (e.g., Lab on 2nd floor, open till 8 PM)..."
                      />
                      <div className="note-editor-actions">
                        <button type="button" className="note-save-btn" onClick={() => saveNote(spot)}>
                          Save note
                        </button>
                        <button type="button" className="note-cancel-btn" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      <Modal isOpen={showClearModal} title="Clear all saved places?" onClose={() => setShowClearModal(false)}>
        <p className="guidemap-description">
          This will remove all {savedSpots.length} places from your Saved Places list.
        </p>
        <div className="detail-actions">
          <button type="button" className="contact-action-btn detail-btn" onClick={() => setShowClearModal(false)}>
            Keep saved
          </button>
          <button
            type="button"
            className="btn-submit detail-btn"
            onClick={() => {
              clearFavorites();
              setShowClearModal(false);
            }}
          >
            Yes, clear all
          </button>
        </div>
      </Modal>
    </div>
  );
}
