import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/useToast';
import Tabs from './ui/Tabs';
import Modal from './ui/Modal';
import FormInput from './ui/FormInput';
import LoadError from './ui/LoadError';
import NotFoundPage from './NotFoundPage';

const EMPTY_FORM = { name: '', rating: '', comment: '' };

// Full page for one spot: /directory/:spotId
export default function SpotDetailPage() {
  const { spotId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { spots, loading, error, reload, favorites, toggleFavorite, reviews, addReview, deleteReview } =
    useCampus();

  const [tab, setTab] = useState('overview');
  const [showDirections, setShowDirections] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading) return <div className="glass-card skeleton-card skeleton-wide" />;

  const spot = spots.find((s) => s.id === spotId);
  if (!spot) return <NotFoundPage message={`No place found with id "${spotId}".`} />;

  const spotReviews = reviews[spot.id] || [];
  const saved = favorites.includes(spot.id);

  let average = null;
  if (spotReviews.length > 0) {
    const total = spotReviews.reduce((sum, r) => sum + r.rating, 0);
    average = (total / spotReviews.length).toFixed(1);
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'facilities', label: `Facilities (${spot.facilities.length})` },
    { id: 'reviews', label: `Reviews (${spotReviews.length})` },
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (form.name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters.';
    if (!form.rating) newErrors.rating = 'Please pick a rating.';
    if (form.comment.trim().length < 10) newErrors.comment = 'Write at least 10 characters.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    addReview(spot.id, {
      name: form.name.trim(),
      rating: Number(form.rating),
      comment: form.comment.trim(),
    });
    setForm(EMPTY_FORM);
  };

  const handleCopyInfo = async () => {
    const summary = `${spot.name} (${spot.block}) — ${spot.location}`;
    try {
      await navigator.clipboard.writeText(summary);
      toast.success('Copied location for ' + spot.name + ' 📋');
    } catch {
      toast.info('Could not copy to clipboard');
    }
  };

  return (
    <div className="spot-page">
      <button type="button" className="back-link" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="glass-card spot-hero">
        <div className="spot-hero-emoji">{spot.emoji}</div>
        <div className="spot-hero-info">
          <div className="spot-tag-row">
            <span className={`spot-category-tag tag-${spot.category}`}>{spot.block}</span>
            {spot.isCustom && <span className="spot-custom-badge">Custom</span>}
          </div>
          <h2 className="detail-title">{spot.name}</h2>
          <p className="section-subtitle">
            📍 {spot.location} •{' '}
            {average ? `⭐ ${average} (${spotReviews.length})` : 'No reviews yet'}
          </p>
        </div>
        <div className="spot-hero-actions">
          <button
            type="button"
            className={`contact-action-btn ${saved ? 'btn-saved' : ''}`}
            onClick={() => toggleFavorite(spot)}
          >
            {saved ? '★ Saved' : '☆ Save'}
          </button>
          <button type="button" className="chip-btn" onClick={handleCopyInfo}>
            📋 Copy Info
          </button>
          <button type="button" className="btn-submit" onClick={() => setShowDirections(true)}>
            🧭 How to reach
          </button>
        </div>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {tab === 'overview' && (
        <div className="glass-card spot-tab-card">
          <p className="spot-desc-short detail-desc-long">{spot.description}</p>
          <div className="detail-field">
            <div className="detail-label">🗺️ Find it on the map</div>
            <p className="detail-value">
              <Link to="/guidemap" className="spot-info-btn">
                Open guide map →
              </Link>
            </p>
          </div>
        </div>
      )}

      {tab === 'facilities' && (
        <div className="glass-card spot-tab-card">
          <ul className="facilities-list">
            {spot.facilities.map((fac) => (
              <li key={fac} className="facility-item-pill">
                ✓ {fac}
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="reviews-layout">
          <form className="glass-card spot-tab-card" onSubmit={handleSubmit} noValidate>
            <h3 className="note-editor-title">✍️ Add your review</h3>
            <FormInput
              id="name"
              name="name"
              label="Your name"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="e.g. Aman"
            />
            <FormInput
              as="select"
              id="rating"
              name="rating"
              label="Rating"
              value={form.rating}
              onChange={handleChange}
              error={errors.rating}
            >
              <option value="">Select…</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {'★'.repeat(n)} ({n})
                </option>
              ))}
            </FormInput>
            <FormInput
              as="textarea"
              id="comment"
              name="comment"
              label="Comment"
              rows={4}
              value={form.comment}
              onChange={handleChange}
              error={errors.comment}
              placeholder="Crowd, timings, tips…"
            />
            <button type="submit" className="btn-submit">
              Submit review
            </button>
          </form>

          <div className="review-list">
            {spotReviews.length === 0 && (
              <div className="glass-card empty-detail-state">
                <span className="empty-icon">💬</span>
                <p>Be the first to review {spot.name}.</p>
              </div>
            )}
            {spotReviews.map((r) => (
              <div key={r.id} className="glass-card review-card">
                <div className="review-top">
                  <strong>{r.name}</strong>
                  <span className="review-stars">
                    {'★'.repeat(r.rating)}
                    {'☆'.repeat(5 - r.rating)}
                  </span>
                </div>
                <p>{r.comment}</p>
                <div className="review-top">
                  <small>{r.date}</small>
                  <button type="button" className="chip-btn" onClick={() => deleteReview(spot.id, r.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal isOpen={showDirections} title={`How to reach ${spot.name}`} onClose={() => setShowDirections(false)}>
        <ol className="steps-list">
          <li>
            Start at the <strong>Main Gate</strong> (red Chitkara logo on the left of the guide map).
          </li>
          <li>Open the <strong>Guide Map</strong> to see the campus layout.</li>
          <li>
            Head towards: <strong>{spot.location}</strong>.
          </li>
          <li>
            Look for the <strong>{spot.block}</strong> signboard.
          </li>
        </ol>
        <Link to="/guidemap" className="btn-submit modal-btn">
          Open on guide map
        </Link>
      </Modal>
    </div>
  );
}