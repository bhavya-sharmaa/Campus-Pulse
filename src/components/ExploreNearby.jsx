import { useState } from 'react';
import { useToast } from '../context/useToast';
import useLocalStorage from '../hooks/useLocalStorage';
import Modal from './ui/Modal';
import FormInput from './ui/FormInput';

const CAMPUS_ORIGIN = 'Chitkara University, Punjab, India';

// Starter list. Google Maps finds the route when the student clicks "Get directions".
const NEARBY_PLACES = [
  { id: 'burger-king', name: 'Burger King', category: 'food', categoryLabel: 'Food & Drinks', emoji: '🍔', description: 'Find a Burger King location around the university.', destination: 'Burger King near Chitkara University, Punjab, India', area: 'Near campus' },
  { id: 'cafes', name: 'Cafes Near Campus', category: 'food', categoryLabel: 'Food & Drinks', emoji: '☕', description: 'Explore coffee shops and cafes around the campus.', destination: 'cafes near Chitkara University, Punjab, India', area: 'Near campus' },
  { id: 'elante-mall', name: 'Elante Mall', category: 'shopping', categoryLabel: 'Shopping', emoji: '🛍️', description: 'A popular shopping, dining and entertainment destination in Chandigarh.', destination: 'Elante Mall, Industrial Area Phase I, Chandigarh, India', area: 'Chandigarh' },
  { id: 'vr-punjab', name: 'VR Punjab', category: 'shopping', categoryLabel: 'Shopping', emoji: '🏬', description: 'A shopping and entertainment destination in the Mohali area.', destination: 'VR Punjab Mall, Sahibzada Ajit Singh Nagar, Punjab, India', area: 'Mohali area' },
  { id: 'cinemas', name: 'Movie Theatres', category: 'movies', categoryLabel: 'Movies & Fun', emoji: '🎬', description: 'Find cinema halls and check current showtimes on Google Maps.', destination: 'movie theatres near Chitkara University, Punjab, India', area: 'Nearby options' },
  { id: 'sukhna-lake', name: 'Sukhna Lake', category: 'hangouts', categoryLabel: 'Hangouts', emoji: '🌅', description: 'A well-known lakeside spot for a walk and relaxing outdoors.', destination: 'Sukhna Lake, Chandigarh, India', area: 'Chandigarh' },
  { id: 'rock-garden', name: 'Rock Garden', category: 'hangouts', categoryLabel: 'Hangouts', emoji: '🌳', description: 'Explore the sculpture garden and its creative outdoor spaces.', destination: 'Rock Garden, Chandigarh, India', area: 'Chandigarh' },
  { id: 'sector-17', name: 'Sector 17 Plaza', category: 'hangouts', categoryLabel: 'Hangouts', emoji: '🌆', description: 'A popular Chandigarh area for walking, shopping and meeting friends.', destination: 'Sector 17 Plaza, Chandigarh, India', area: 'Chandigarh' },
  { id: 'adventure-parks', name: 'Adventure & Amusement Parks', category: 'adventure', categoryLabel: 'Adventure', emoji: '🎢', description: 'Find amusement parks and outdoor activities in the wider Chandigarh region.', destination: 'adventure parks near Chandigarh, India', area: 'Chandigarh region' },
];

const CATEGORIES = [
  { id: 'all', label: 'All places', emoji: '✨' },
  { id: 'food', label: 'Food & Cafes', emoji: '🍔' },
  { id: 'movies', label: 'Movies', emoji: '🎬' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { id: 'hangouts', label: 'Hangouts', emoji: '🌿' },
  { id: 'adventure', label: 'Adventure', emoji: '🎢' },
];

const EMPTY_FORM = { name: '', category: 'food', area: '', destination: '', description: '' };

// Opens Google Maps directions in a new tab
function openDirections(destination, mode) {
  const url =
    'https://www.google.com/maps/dir/?api=1' +
    '&origin=' + encodeURIComponent(CAMPUS_ORIGIN) +
    '&destination=' + encodeURIComponent(destination) +
    '&travelmode=' + mode;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export default function ExploreNearby() {
  const toast = useToast();

  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [travelMode, setTravelMode] = useState('driving');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const [bookmarks, setBookmarks] = useLocalStorage('cp_nearby_saved', []);
  const [customPlaces, setCustomPlaces] = useLocalStorage('cp_nearby_custom', []);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const allPlaces = [...NEARBY_PLACES, ...customPlaces];

  // Filter the places
  const text = search.trim().toLowerCase();
  const places = allPlaces.filter((place) => {
    const matchesCategory = activeCategory === 'all' || place.category === activeCategory;
    const matchesBookmark = !bookmarkedOnly || bookmarks.includes(place.id);
    const matchesSearch =
      text === '' ||
      place.name.toLowerCase().includes(text) ||
      place.description.toLowerCase().includes(text) ||
      place.area.toLowerCase().includes(text);
    return matchesCategory && matchesBookmark && matchesSearch;
  });

  const countFor = (id) => (id === 'all' ? allPlaces.length : allPlaces.filter((p) => p.category === id).length);

  const toggleBookmark = (place) => {
    if (bookmarks.includes(place.id)) {
      setBookmarks(bookmarks.filter((id) => id !== place.id));
      toast.info('Removed "' + place.name + '" from weekend list');
    } else {
      setBookmarks([...bookmarks, place.id]);
      toast.success('Bookmarked "' + place.name + '" 📌');
    }
  };

  const deleteCustomPlace = (place) => {
    setCustomPlaces(customPlaces.filter((p) => p.id !== place.id));
    setBookmarks(bookmarks.filter((id) => id !== place.id));
    toast.info('Removed "' + place.name + '"');
  };

  // Add-place form
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (form.name.trim().length < 2) newErrors.name = 'Enter a place name (min 2 chars).';
    if (form.area.trim().length < 2) newErrors.area = 'Enter an area (e.g. Rajpura, Chandigarh).';
    if (form.destination.trim().length < 4) newErrors.destination = 'Enter a Google Maps query or address.';
    if (form.description.trim().length < 10) newErrors.description = 'Write at least 10 characters.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const category = CATEGORIES.find((c) => c.id === form.category);
    const newPlace = {
      id: 'custom-nearby-' + Date.now(),
      name: form.name.trim(),
      category: form.category,
      categoryLabel: category.label,
      emoji: category.emoji,
      description: form.description.trim(),
      destination: form.destination.trim(),
      area: form.area.trim(),
      isCustom: true,
    };

    setCustomPlaces([...customPlaces, newPlace]);
    setForm(EMPTY_FORM);
    setShowModal(false);
    toast.success('Added "' + newPlace.name + '" to Explore Nearby!');
  };

  const closeModal = () => {
    setShowModal(false);
    setErrors({});
  };

  return (
    <section className="explore-nearby-section">
      <div className="explore-intro glass-card">
        <div className="explore-intro-icon">📍</div>
        <div className="explore-intro-copy">
          <h3>Your next outing starts here</h3>
          <p>
            Choose a place to open Google Maps directions from Chitkara University. Pick your travel mode,
            bookmark weekend plans, or add your own go-to hangout.
          </p>
        </div>
        <button type="button" className="btn-submit explore-add-btn" onClick={() => setShowModal(true)}>
          + Add Spot
        </button>
      </div>

      <div className="explore-controls-bar">
        <div className="explore-search-col">
          <label className="explore-search-label" htmlFor="explore-place-search">
            Search nearby places
          </label>
          <div className="explore-search-wrap">
            <span>🔎</span>
            <input
              id="explore-place-search"
              className="explore-search-input"
              type="search"
              placeholder="Search food, malls, movies, Chandigarh..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="explore-select-group">
          <label className="explore-search-label" htmlFor="explore-travel-mode">
            Directions mode
          </label>
          <select
            id="explore-travel-mode"
            className="form-input sort-select"
            value={travelMode}
            onChange={(e) => setTravelMode(e.target.value)}
          >
            <option value="driving">🚗 Driving</option>
            <option value="transit">🚌 Transit</option>
            <option value="walking">🚶 Walking</option>
          </select>
        </div>
      </div>

      <div className="category-tabs explore-category-tabs">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`category-tab ${activeCategory === category.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(category.id)}
          >
            {category.emoji} {category.label} ({countFor(category.id)})
          </button>
        ))}
        <button
          type="button"
          className={`chip-btn ${bookmarkedOnly ? 'chip-on' : ''}`}
          onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
        >
          📌 Bookmarked ({bookmarks.length})
        </button>
      </div>

      <div className="explore-results-heading">
        <h3>Places to explore</h3>
        <span className="result-count">
          {places.length} {places.length === 1 ? 'place' : 'places'}
        </span>
      </div>

      {places.length > 0 ? (
        <div className="explore-place-grid">
          {places.map((place) => {
            const isBookmarked = bookmarks.includes(place.id);
            return (
              <article className="glass-card explore-place-card" key={place.id}>
                <div className="explore-place-card-top">
                  <div className="explore-place-emoji">{place.emoji}</div>
                  <div className="explore-place-badges">
                    <span className="explore-place-category">{place.categoryLabel}</span>
                    <button
                      type="button"
                      className={`chip-btn explore-bookmark-btn ${isBookmarked ? 'chip-on' : ''}`}
                      title={isBookmarked ? 'Remove bookmark' : 'Bookmark for later'}
                      onClick={() => toggleBookmark(place)}
                    >
                      {isBookmarked ? '★' : '☆'}
                    </button>
                  </div>
                </div>

                <div className="explore-place-copy">
                  <h3>{place.name}</h3>
                  <p>{place.description}</p>
                </div>

                <div className="explore-place-meta">
                  <span>📍 {place.area}</span>
                  {place.isCustom && <span className="spot-custom-badge">Custom</span>}
                </div>

                <div className="explore-card-actions">
                  <button
                    type="button"
                    className="explore-directions-btn"
                    onClick={() => openDirections(place.destination, travelMode)}
                  >
                    Get directions ↗
                  </button>
                  {place.isCustom && (
                    <button
                      type="button"
                      className="chip-btn"
                      aria-label={`Delete ${place.name}`}
                      onClick={() => deleteCustomPlace(place)}
                    >
                      🗑
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="glass-card explore-empty-state">
          <span>🔍</span>
          <h3>No places found</h3>
          <p>Try another search, turn off the bookmarked filter, or choose a different category.</p>
          <button
            type="button"
            className="explore-reset-btn"
            onClick={() => {
              setSearch('');
              setActiveCategory('all');
              setBookmarkedOnly(false);
            }}
          >
            Show all places
          </button>
        </div>
      )}

      <p className="explore-disclaimer">
        Places are a starter list, not live listings. Confirm the destination, opening hours and route in
        Google Maps before travelling.
      </p>

      <Modal isOpen={showModal} title="Add a Nearby Spot" onClose={closeModal}>
        <form onSubmit={handleSubmit} noValidate>
          <FormInput
            id="nearby-name"
            name="name"
            label="Place name"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
            placeholder="e.g. Haveli Rajpura"
          />
          <div className="form-row">
            <FormInput
              as="select"
              id="nearby-category"
              name="category"
              label="Category"
              value={form.category}
              onChange={handleChange}
            >
              {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </FormInput>
            <FormInput
              id="nearby-area"
              name="area"
              label="Area / City"
              value={form.area}
              onChange={handleChange}
              error={errors.area}
              placeholder="e.g. Rajpura / Zirakpur"
            />
          </div>
          <FormInput
            id="nearby-destination"
            name="destination"
            label="Google Maps destination"
            value={form.destination}
            onChange={handleChange}
            error={errors.destination}
            placeholder="e.g. Haveli, Rajpura, Punjab, India"
          />
          <FormInput
            as="textarea"
            id="nearby-description"
            name="description"
            label="Short description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            error={errors.description}
            placeholder="Why students like going here..."
          />
          <div className="detail-actions">
            <button type="button" className="contact-action-btn detail-btn" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" className="btn-submit detail-btn">
              Add to list
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
