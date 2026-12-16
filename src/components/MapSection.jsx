import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import SpotCard from './SpotCard';
import LoadError from './ui/LoadError';
import Modal from './ui/Modal';
import FormInput from './ui/FormInput';

const CATEGORIES = [
  { id: 'all', label: 'All Locations' },
  { id: 'academic', label: 'Academic / Labs' },
  { id: 'social', label: 'Student Hangouts' },
  { id: 'admin', label: 'Campus Services' },
];

const EMPTY_FORM = {
  name: '',
  block: '',
  category: 'academic',
  location: '',
  emoji: '📌',
  facilities: '',
  description: '',
};

// Campus Directory page: search + category filter + spot cards + detail panel
export default function MapSection({ searchQuery = '', setSearchQuery }) {
  const { spots, loading, error, reload, favorites, toggleFavorite, addCustomSpot, deleteCustomSpot } =
    useCampus();

  const [activeCategory, setActiveCategory] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // add-spot form
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // 1. Filter the spots
  const query = searchQuery.trim().toLowerCase();

  const filteredSpots = spots.filter((spot) => {
    const matchesCategory = activeCategory === 'all' || spot.category === activeCategory;
    const matchesSaved = !savedOnly || favorites.includes(spot.id);
    const matchesSearch =
      query === '' ||
      spot.name.toLowerCase().includes(query) ||
      spot.block.toLowerCase().includes(query) ||
      spot.location.toLowerCase().includes(query) ||
      spot.facilities.some((f) => f.toLowerCase().includes(query));
    return matchesCategory && matchesSaved && matchesSearch;
  });

  // 2. The spot shown in the right-hand panel (first one by default)
  const selectedSpot = filteredSpots.find((s) => s.id === selectedId) || filteredSpots[0];

  const countFor = (id) => (id === 'all' ? spots.length : spots.filter((s) => s.category === id).length);

  const clearFilters = () => {
    setActiveCategory('all');
    setSavedOnly(false);
    if (setSearchQuery) setSearchQuery('');
  };

  // 3. Add-spot form handling
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (form.name.trim().length < 3) newErrors.name = 'Name must be at least 3 characters.';
    if (form.block.trim().length < 3) newErrors.block = 'Enter a block or zone name.';
    if (form.location.trim().length < 3) newErrors.location = 'Provide an exact campus location.';
    if (form.description.trim().length < 10) newErrors.description = 'Description must be at least 10 characters.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const facilities = form.facilities
      .split(',')
      .map((f) => f.trim())
      .filter((f) => f !== '');

    const created = addCustomSpot({ ...form, facilities });
    setSelectedId(created.id);
    setForm(EMPTY_FORM);
    setShowModal(false);
  };

  const closeModal = () => {
    setShowModal(false);
    setErrors({});
  };

  const hasFilters = activeCategory !== 'all' || savedOnly || query !== '';

  return (
    <div className="map-section-wrapper">
      <div className="section-header directory-header-row">
        <div>
          <h2 className="section-title">Campus Directory &amp; Details</h2>
          <p className="section-subtitle">Chitkara University, Punjab Directory References</p>
        </div>
        <button type="button" className="btn-submit" onClick={() => setShowModal(true)}>
          + Add Custom Spot
        </button>
      </div>

      {/* Category tabs */}
      <div className="category-tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label} ({countFor(cat.id)})
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="directory-toolbar">
        <span className="result-count">
          {loading ? 'Loading…' : `${filteredSpots.length} place${filteredSpots.length === 1 ? '' : 's'} found`}
        </span>
        {hasFilters && (
          <button type="button" className="chip-btn" onClick={clearFilters}>
            Clear filters
          </button>
        )}
        <div className="toolbar-right">
          <button
            type="button"
            className={`chip-btn ${savedOnly ? 'chip-on' : ''}`}
            onClick={() => setSavedOnly(!savedOnly)}
          >
            ⭐ Saved ({favorites.length})
          </button>
          <Link to="/saved" className="spot-info-btn">
            Open saved page →
          </Link>
        </div>
      </div>

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : (
        <div className="directory-layout">
          <div>
            {loading ? (
              <div className="card-grid">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="glass-card skeleton-card" />
                ))}
              </div>
            ) : filteredSpots.length > 0 ? (
              <div className="card-grid">
                {filteredSpots.map((spot) => (
                  <SpotCard
                    key={spot.id}
                    spot={spot}
                    selected={selectedSpot && selectedSpot.id === spot.id}
                    saved={favorites.includes(spot.id)}
                    onSelect={setSelectedId}
                    onToggleSave={toggleFavorite}
                  />
                ))}
              </div>
            ) : (
              <div className="glass-card empty-detail-state">
                <span className="empty-icon">🔍</span>
                <h3>No Campus Spots Matched</h3>
                <p>Check the spelling or reset filters to locate other halls.</p>
                {hasFilters && (
                  <button type="button" className="btn-submit retry-btn" onClick={clearFilters}>
                    Reset all filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Detail panel */}
          <aside className="glass-card detail-panel">
            {selectedSpot ? (
              <div>
                <div className="detail-img">
                  <span className="detail-emoji-icon">{selectedSpot.emoji}</span>
                  <div className="detail-rank-badge">#{selectedSpot.rank}</div>
                </div>

                <div className="spot-tag-row">
                  <span className={`spot-category-tag tag-${selectedSpot.category}`}>{selectedSpot.block}</span>
                </div>

                <h2 className="detail-title">{selectedSpot.name}</h2>
                <p className="spot-desc-short detail-desc-long">{selectedSpot.description}</p>

                <div className="detail-field">
                  <div className="detail-label">📍 Exact Location</div>
                  <div className="detail-value">{selectedSpot.location}</div>
                </div>

                <div className="detail-field">
                  <div className="detail-label">💡 Key Facilities</div>
                  <ul className="facilities-list">
                    {selectedSpot.facilities.map((fac) => (
                      <li key={fac} className="facility-item-pill">✓ {fac}</li>
                    ))}
                  </ul>
                </div>

                <div className="detail-actions">
                  <Link to={`/directory/${selectedSpot.id}`} className="btn-submit detail-btn">
                    Open full page →
                  </Link>
                  <Link to="/guidemap" className="contact-action-btn detail-btn">
                    🗺️ Show on map
                  </Link>
                </div>

                {selectedSpot.isCustom && (
                  <div className="detail-custom-footer">
                    <button type="button" className="chip-btn" onClick={() => deleteCustomSpot(selectedSpot)}>
                      🗑 Delete custom spot
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-detail-state">
                <span className="empty-icon">🗺️</span>
                <h3>Select a Hall</h3>
                <p>Click on any card to see its description and facilities.</p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Add custom spot form */}
      <Modal isOpen={showModal} title="Add Custom Campus Spot" onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate>
          <FormInput
            id="spot-name"
            name="name"
            label="Spot / Hall Name"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
            placeholder="e.g. Robotics Innovation Studio"
          />
          <div className="form-row">
            <FormInput
              id="spot-block"
              name="block"
              label="Block Name"
              value={form.block}
              onChange={handleChange}
              error={errors.block}
              placeholder="e.g. Edison Block"
            />
            <FormInput
              as="select"
              id="spot-category"
              name="category"
              label="Category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="academic">Academic / Labs</option>
              <option value="social">Student Hangouts</option>
              <option value="admin">Campus Services</option>
            </FormInput>
          </div>
          <FormInput
            id="spot-emoji"
            name="emoji"
            label="Emoji Icon"
            value={form.emoji}
            onChange={handleChange}
          />
          <FormInput
            id="spot-location"
            name="location"
            label="Exact Location"
            value={form.location}
            onChange={handleChange}
            error={errors.location}
            placeholder="e.g. 2nd Floor, North Corridor"
          />
          <FormInput
            id="spot-facilities"
            name="facilities"
            label="Facilities (comma-separated)"
            value={form.facilities}
            onChange={handleChange}
            placeholder="e.g. Wi-Fi, 3D Printers, Seating"
          />
          <FormInput
            as="textarea"
            id="spot-description"
            name="description"
            label="Description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            error={errors.description}
            placeholder="Describe what students use this spot for..."
          />
          <div className="detail-actions">
            <button type="button" className="contact-action-btn detail-btn" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-submit detail-btn">
              Save to Directory
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}