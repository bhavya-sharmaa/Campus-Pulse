import React, { useState, useEffect } from 'react';
import { CAMPUS_SPOTS } from './campusSpots';
import ExploreNearby from './ExploreNearby';

export default function MapSection({ searchQuery = '', defaultTab = 'directory' }) {
  const [activeMapTab, setActiveMapTab] = useState(defaultTab);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedSpot, setSelectedSpot] = useState(CAMPUS_SPOTS[0]);

  useEffect(() => {
    if (defaultTab) {
      setActiveMapTab(defaultTab);
    }
  }, [defaultTab]);

  const categories = [
    { id: 'all', label: 'All Locations' },
    { id: 'academic', label: 'Academic / Labs' },
    { id: 'social', label: 'Student Hangouts' },
    { id: 'admin', label: 'Campus Services' }
  ];

  // Filter campus spots based on category and search query
  const filteredSpots = CAMPUS_SPOTS.filter((spot) => {
    const matchesCategory = activeCategory === 'all' || spot.category === activeCategory;
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch = !q ||
      spot.name.toLowerCase().includes(q) ||
      spot.block.toLowerCase().includes(q) ||
      spot.location.toLowerCase().includes(q) ||
      spot.facilities.some(fac => fac.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="map-section-wrapper">
      <div className="section-header">
        <h2 className="section-title">Maps &amp; Places</h2>
        <p className="section-subtitle">
          Explore campus buildings, laboratories, residential halls, or discover places to visit nearby.
        </p>
      </div>

      {/* Primary Sub-Tab Switcher: Campus Directory vs Explore Nearby */}
      <div className="map-section-tabs" role="tablist" aria-label="Map sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeMapTab === 'directory'}
          className={`map-section-tab ${activeMapTab === 'directory' ? 'active' : ''}`}
          onClick={() => setActiveMapTab('directory')}
        >
          🗂️ Campus Directory
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeMapTab === 'explore'}
          className={`map-section-tab ${activeMapTab === 'explore' ? 'active' : ''}`}
          onClick={() => setActiveMapTab('explore')}
        >
          🧭 Explore Nearby
        </button>
      </div>

      {activeMapTab === 'explore' ? (
        <ExploreNearby />
      ) : (
        <>
          <div className="section-header directory-subheader">
            <h3 className="directory-subtitle">Campus Directory &amp; Details</h3>
            <p className="section-subtitle">Chitkara University, Punjab Directory References</p>
          </div>

          <div className="category-tabs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="directory-layout">
            {/* Spot Cards Grid */}
            <div>
              {filteredSpots.length > 0 ? (
                <div className="card-grid">
                  {filteredSpots.map((spot) => (
                    <div
                      key={spot.id}
                      className={`glass-card spot-card ${selectedSpot?.id === spot.id ? 'selected-card active-spot-card' : ''}`}
                      onClick={() => setSelectedSpot(spot)}
                    >
                      <div className="spot-image-placeholder">
                        {spot.image ? (
                          <img src={spot.image} alt={spot.name} className="spot-card-img" />
                        ) : (
                          <span className="spot-emoji-icon">{spot.emoji}</span>
                        )}
                        <div
                          className="spot-rank-badge"
                          title={`Location Rank #${spot.rank}`}
                        >
                          #{spot.rank}
                        </div>
                      </div>
                      <span className={`spot-category-tag tag-${spot.category}`}>
                        {spot.block}
                      </span>
                      <h3 className="spot-name">{spot.name}</h3>
                      <p className="spot-desc-short">{spot.description.substring(0, 85)}...</p>
                      
                      <div className="spot-footer">
                        <span>📍 {spot.location.split(',')[0]}</span>
                        <button className="spot-info-btn">
                          View details →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass-card empty-detail-state">
                  <span className="empty-icon">🔍</span>
                  <h3>No Campus Spots Matched</h3>
                  <p>Check the spelling or switch categories to locate other halls.</p>
                </div>
              )}
            </div>

            {/* Spot Detail Panel */}
            <div className="glass-card detail-panel">
              {selectedSpot ? (
                <div>
                  <div className="detail-img">
                    {selectedSpot.image ? (
                      <img src={selectedSpot.image} alt={selectedSpot.name} className="detail-card-img" />
                    ) : (
                      <span className="detail-emoji-icon">{selectedSpot.emoji}</span>
                    )}
                    <div className="detail-rank-badge">
                      #{selectedSpot.rank}
                    </div>
                  </div>
                  <span className={`spot-category-tag tag-${selectedSpot.category}`}>
                    {selectedSpot.block}
                  </span>
                  <h2 className="detail-title">{selectedSpot.name}</h2>
                  <p className="spot-desc-short detail-desc-long">
                    {selectedSpot.description}
                  </p>

                  <div className="detail-field">
                    <div className="detail-label">📍 Exact Location</div>
                    <div className="detail-value">{selectedSpot.location}</div>
                  </div>

                  <div className="detail-field">
                    <div className="detail-label">🗺️ Guide Map reference</div>
                    <div className="detail-value detail-map-circle-val">
                      Circle #{selectedSpot.mappingNo} on Guide Map
                    </div>
                  </div>

                  <div className="detail-field">
                    <div className="detail-label">💡 Key Facilities</div>
                    <div className="detail-value detail-facilities-wrapper">
                      <ul className="facilities-list">
                        {selectedSpot.facilities.map((fac, idx) => (
                          <li key={idx} className="facility-item-pill">
                            ✓ {fac}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="empty-detail-state">
                  <span className="empty-icon">🗺️</span>
                  <h3>Select a Hall</h3>
                  <p>Click on any block card in the directory to see description, block details, and services.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
