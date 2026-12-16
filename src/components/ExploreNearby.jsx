import { useMemo, useState } from 'react';

const CAMPUS_ORIGIN = 'Chitkara University, Punjab, India';

// Hardcoded starter list. Google Maps resolves each destination when a student asks for directions.
const NEARBY_PLACES = [
  {
    id: 'burger-king',
    name: 'Burger King',
    category: 'food',
    categoryLabel: 'Food & Drinks',
    emoji: '🍔',
    description: 'Find a Burger King location around the university.',
    destination: 'Burger King near Chitkara University, Punjab, India',
    area: 'Near campus',
  },
  {
    id: 'cafes',
    name: 'Cafes Near Campus',
    category: 'food',
    categoryLabel: 'Food & Drinks',
    emoji: '☕',
    description: 'Explore coffee shops and cafes around the campus.',
    destination: 'cafes near Chitkara University, Punjab, India',
    area: 'Near campus',
  },
  {
    id: 'elante-mall',
    name: 'Elante Mall',
    category: 'shopping',
    categoryLabel: 'Shopping',
    emoji: '🛍️',
    description: 'A popular shopping, dining and entertainment destination in Chandigarh.',
    destination: 'Elante Mall, Industrial Area Phase I, Chandigarh, India',
    area: 'Chandigarh',
  },
  {
    id: 'vr-punjab',
    name: 'VR Punjab',
    category: 'shopping',
    categoryLabel: 'Shopping',
    emoji: '🏬',
    description: 'A shopping and entertainment destination in the Mohali area.',
    destination: 'VR Punjab Mall, Sahibzada Ajit Singh Nagar, Punjab, India',
    area: 'Mohali area',
  },
  {
    id: 'cinemas',
    name: 'Movie Theatres',
    category: 'movies',
    categoryLabel: 'Movies & Fun',
    emoji: '🎬',
    description: 'Find cinema halls and check current showtimes on Google Maps.',
    destination: 'movie theatres near Chitkara University, Punjab, India',
    area: 'Nearby options',
  },
  {
    id: 'sukhna-lake',
    name: 'Sukhna Lake',
    category: 'hangouts',
    categoryLabel: 'Hangouts',
    emoji: '🌅',
    description: 'A well-known lakeside spot for a walk and relaxing outdoors.',
    destination: 'Sukhna Lake, Chandigarh, India',
    area: 'Chandigarh',
  },
  {
    id: 'rock-garden',
    name: 'Rock Garden',
    category: 'hangouts',
    categoryLabel: 'Hangouts',
    emoji: '🌳',
    description: 'Explore the sculpture garden and its creative outdoor spaces.',
    destination: 'Rock Garden, Chandigarh, India',
    area: 'Chandigarh',
  },
  {
    id: 'sector-17',
    name: 'Sector 17 Plaza',
    category: 'hangouts',
    categoryLabel: 'Hangouts',
    emoji: '🌆',
    description: 'A popular Chandigarh area for walking, shopping and meeting friends.',
    destination: 'Sector 17 Plaza, Chandigarh, India',
    area: 'Chandigarh',
  },
  {
    id: 'adventure-parks',
    name: 'Adventure & Amusement Parks',
    category: 'adventure',
    categoryLabel: 'Adventure',
    emoji: '🎢',
    description: 'Find amusement parks and outdoor activities in the wider Chandigarh region.',
    destination: 'adventure parks near Chandigarh, India',
    area: 'Chandigarh region',
  },
];

const CATEGORIES = [
  { id: 'all', label: 'All places', emoji: '✨' },
  { id: 'food', label: 'Food & Cafes', emoji: '🍔' },
  { id: 'movies', label: 'Movies', emoji: '🎬' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { id: 'hangouts', label: 'Hangouts', emoji: '🌿' },
  { id: 'adventure', label: 'Adventure', emoji: '🎢' },
];

function openDirections(destination) {
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set('origin', CAMPUS_ORIGIN);
  url.searchParams.set('destination', destination);
  url.searchParams.set('travelmode', 'driving');
  window.open(url.toString(), '_blank', 'noopener,noreferrer');
}

export default function ExploreNearby() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filteredPlaces = useMemo(() => {
    const query = search.trim().toLowerCase();
    return NEARBY_PLACES.filter((place) => {
      const matchesCategory = activeCategory === 'all' || place.category === activeCategory;
      const matchesSearch = !query || [
        place.name,
        place.categoryLabel,
        place.description,
        place.area,
      ].some((value) => value.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  return (
    <section className="explore-nearby-section" aria-labelledby="explore-nearby-title">
      <div className="section-header">
        <h2 className="section-title" id="explore-nearby-title">Explore Near Campus</h2>
        <p className="section-subtitle">
          Find food, shopping, movies and places to hang out around Chitkara University.
        </p>
      </div>

      <div className="explore-intro glass-card">
        <div className="explore-intro-icon" aria-hidden="true">📍</div>
        <div>
          <h3>Your next outing starts here</h3>
          <p>Choose a place to open Google Maps directions from Chitkara University. Google Maps can help resolve nearby options and current routes.</p>
        </div>
      </div>

      <label className="explore-search-label" htmlFor="explore-place-search">Search places</label>
      <div className="explore-search-wrap">
        <span aria-hidden="true">🔎</span>
        <input
          id="explore-place-search"
          className="explore-search-input"
          type="search"
          placeholder="Search food, malls, movies..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {search && (
          <button className="explore-clear-search" type="button" onClick={() => setSearch('')} aria-label="Clear place search">
            ✕
          </button>
        )}
      </div>

      <div className="category-tabs explore-category-tabs" aria-label="Filter nearby places">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`category-tab ${activeCategory === category.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(category.id)}
            aria-pressed={activeCategory === category.id}
          >
            <span aria-hidden="true">{category.emoji}</span> {category.label}
          </button>
        ))}
      </div>

      <div className="explore-results-heading">
        <h3>Places to explore</h3>
        <span>{filteredPlaces.length} {filteredPlaces.length === 1 ? 'place' : 'places'}</span>
      </div>

      {filteredPlaces.length > 0 ? (
        <div className="explore-place-grid">
          {filteredPlaces.map((place) => (
            <article className="glass-card explore-place-card" key={place.id}>
              <div className="explore-place-card-top">
                <div className="explore-place-emoji" aria-hidden="true">{place.emoji}</div>
                <span className="explore-place-category">{place.categoryLabel}</span>
              </div>
              <div className="explore-place-copy">
                <h3>{place.name}</h3>
                <p>{place.description}</p>
              </div>
              <div className="explore-place-meta">
                <span>📍 {place.area}</span>
              </div>
              <button
                type="button"
                className="explore-directions-btn"
                onClick={() => openDirections(place.destination)}
              >
                Get directions <span aria-hidden="true">↗</span>
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="glass-card explore-empty-state">
          <span aria-hidden="true">🔍</span>
          <h3>No places found</h3>
          <p>Try another search or choose a different category.</p>
          <button type="button" className="explore-reset-btn" onClick={() => { setSearch(''); setActiveCategory('all'); }}>
            Show all places
          </button>
        </div>
      )}

      <p className="explore-disclaimer">
        Places are a starter list, not live listings. Confirm the destination, opening hours and route in Google Maps before travelling.
      </p>
    </section>
  );
}
