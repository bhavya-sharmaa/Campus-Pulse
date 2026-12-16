import { useState, useEffect } from 'react';
import { CampusContext } from './CampusContext';
import { useToast } from './useToast';
import useLocalStorage from '../hooks/useLocalStorage';

// Keeps all the map-section data in one place:
// spots (loaded from a JSON file), saved places, notes, reviews and custom spots.
export default function CampusProvider({ children }) {
  const toast = useToast();

  // 1. Load spots from public/data/campusSpots.json
  const [fetchedSpots, setFetchedSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function loadSpots() {
      try {
        const res = await fetch('/data/campusSpots.json');
        if (!res.ok) throw new Error('Server responded with ' + res.status);
        const data = await res.json();
        setFetchedSpots(data);
        setError('');
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    loadSpots();
  }, [attempt]);

  const reload = () => {
    setLoading(true);
    setError('');
    setAttempt(attempt + 1);
  };

  // 2. Data saved in localStorage
  const [customSpots, setCustomSpots] = useLocalStorage('cp_custom_spots', []);
  const [favorites, setFavorites] = useLocalStorage('cp_favorites', []);
  const [savedMeta, setSavedMeta] = useLocalStorage('cp_saved_meta', {});
  const [reviews, setReviews] = useLocalStorage('cp_reviews', {});

  // fetched spots + spots added by the user
  const spots = [...fetchedSpots, ...customSpots];

  // 3. Saved places
  const toggleFavorite = (spot) => {
    if (favorites.includes(spot.id)) {
      setFavorites(favorites.filter((id) => id !== spot.id));
      toast.info('Removed ' + spot.name + ' from saved places');
    } else {
      setFavorites([...favorites, spot.id]);
      toast.success('Saved ' + spot.name + ' ⭐');
    }
  };

  const clearFavorites = () => {
    setFavorites([]);
    toast.info('Cleared all saved places');
  };

  // note / tag / visited for a saved place
  const updateSavedMeta = (spotId, changes) => {
    const old = savedMeta[spotId] || { note: '', tag: 'Study Spot', visited: false };
    setSavedMeta({ ...savedMeta, [spotId]: { ...old, ...changes } });
  };

  // 4. Custom spots added by the user
  const addCustomSpot = (input) => {
    const newSpot = {
      id: 'custom-' + Date.now(),
      rank: spots.length + 1,
      name: input.name.trim(),
      block: input.block.trim(),
      category: input.category,
      location: input.location.trim(),
      description: input.description.trim(),
      emoji: input.emoji || '📌',
      facilities: input.facilities.length > 0 ? input.facilities : ['Student Access'],
      isCustom: true,
    };
    setCustomSpots([...customSpots, newSpot]);
    toast.success('Added "' + newSpot.name + '" to Campus Directory 📍');
    return newSpot;
  };

  const deleteCustomSpot = (spot) => {
    setCustomSpots(customSpots.filter((s) => s.id !== spot.id));
    setFavorites(favorites.filter((id) => id !== spot.id));
    toast.info('Deleted custom spot "' + spot.name + '"');
  };

  // 5. Reviews  { spotId: [ {id, name, rating, comment, date} ] }
  const addReview = (spotId, review) => {
    const newReview = { ...review, id: Date.now(), date: new Date().toLocaleDateString() };
    const old = reviews[spotId] || [];
    setReviews({ ...reviews, [spotId]: [newReview, ...old] });
    toast.success('Thanks! Your review was added.');
  };

  const deleteReview = (spotId, reviewId) => {
    const old = reviews[spotId] || [];
    setReviews({ ...reviews, [spotId]: old.filter((r) => r.id !== reviewId) });
    toast.info('Review deleted');
  };

  const value = {
    spots,
    loading,
    error,
    reload,
    favorites,
    toggleFavorite,
    clearFavorites,
    savedMeta,
    updateSavedMeta,
    addCustomSpot,
    deleteCustomSpot,
    reviews,
    addReview,
    deleteReview,
  };

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
}
