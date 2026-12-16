import React, { useState, useEffect, useCallback } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { fetchGitHubUser, fetchGitHubRepos, SUGGESTED_GITHUB_PROFILES } from '../api/githubApi';

const sanitizeBlogUrl = (rawBlog) => {
  if (!rawBlog || typeof rawBlog !== 'string') return null;
  const trimmed = rawBlog.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return null;
  return `https://${trimmed}`;
};

export default function GitHubProfileViewer() {
  const [searchTerm, setSearchTerm] = useState('torvalds');
  const debouncedSearch = useDebounce(searchTerm.trim(), 450);

  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const loadProfile = useCallback(async (username, signal) => {
    if (!username) {
      setUser(null);
      setRepos([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [userData, userRepos] = await Promise.all([
        fetchGitHubUser(username, { signal }),
        fetchGitHubRepos(username, 6, { signal }),
      ]);
      setUser(userData);
      setRepos(userRepos);
    } catch (err) {
      if (signal.aborted) return;
      setError(err instanceof Error ? err.message : 'Failed to load GitHub profile.');
      setUser(null);
      setRepos([]);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProfile(debouncedSearch, controller.signal);
    return () => controller.abort();
  }, [debouncedSearch, loadProfile, retryCount]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const username = searchTerm.trim();
    if (!username) {
      setError('Enter a GitHub username to search.');
      setUser(null);
      setRepos([]);
      return;
    }

    setSearchTerm(username);
    if (username === debouncedSearch) {
      setRetryCount((count) => count + 1);
    }
  };

  return (
    <div className="github-viewer-wrapper github-explorer-page">
      <section className="github-explorer-hero">
        <div className="github-hero-copy">
          <p className="github-kicker">CampusPulse · Developer network</p>
          <h1 className="github-title">Discover the people behind the code.</h1>
          <p className="github-subtitle">
            Explore public developer profiles and their latest repositories, powered by the GitHub REST API.
          </p>
        </div>

        <div className="github-api-badge">
          <span className="github-api-dot" />
          <span><strong>LIVE DATA</strong><small>GitHub REST API</small></span>
        </div>
      </section>

      <section className="github-search-panel" aria-label="Search GitHub profiles">
        <div className="github-search-heading">
          <div>
            <h2>Find a developer</h2>
            <p>Search by GitHub username or choose a suggested profile.</p>
          </div>
          <span className="github-request-note">Searches automatically as you type</span>
        </div>

        <form className="github-search-form" onSubmit={handleSubmit}>
          <label className="github-search-icon" htmlFor="github-username" aria-hidden="true">⌕</label>
          <input
            id="github-username"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Try torvalds or gaearon"
            autoComplete="off"
            aria-label="GitHub username"
          />
          <button type="submit" className="github-search-submit" disabled={loading}>
            {loading ? 'Searching…' : 'Search profiles'}
          </button>
        </form>

        <div className="github-suggestions" aria-label="Suggested profiles">
          <span className="suggestions-label">Popular profiles</span>
          {SUGGESTED_GITHUB_PROFILES.map((profile) => (
            <button
              key={profile.username}
              type="button"
              className={`pill-btn ${searchTerm === profile.username ? 'active' : ''}`}
              aria-pressed={searchTerm === profile.username}
              onClick={() => {
                setSearchTerm(profile.username);
                if (profile.username === debouncedSearch) {
                  setRetryCount((count) => count + 1);
                }
              }}
            >
              <span>@{profile.username}</span>
              <small>{profile.role}</small>
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <section className="github-state-card" role="status" aria-live="polite">
          <span className="github-spinner" />
          <div>
            <h2>Finding your profile…</h2>
            <p>Fetching profile and repositories from GitHub.</p>
          </div>
        </section>
      )}

      {!loading && error && (
        <section className="github-state-card github-error-state" role="alert">
          <span className="github-state-icon" aria-hidden="true">!</span>
          <div className="github-state-copy">
            <h2>We couldn’t load that profile</h2>
            <p>{error}</p>
          </div>
          <button
            className="github-retry-button"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </section>
      )}

      {!loading && !error && user && (
        <section className="glass-card github-profile-card" aria-label={`${user.login} GitHub profile`}>
          <div className="profile-top">
            <img src={user.avatar_url} alt="" className="profile-avatar" />
            <div className="profile-info">
              <div className="profile-name-row">
                <div>
                  <p className="github-profile-eyebrow">Developer profile</p>
                  <h2 className="profile-name">{user.name || user.login}</h2>
                  <span className="profile-login">@{user.login}</span>
                </div>
                <a href={user.html_url} target="_blank" rel="noopener noreferrer" className="github-link-btn">
                  View on GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
              {user.bio && <p className="profile-bio">{user.bio}</p>}
              <div className="profile-meta-tags">
                {user.company && <span>🏢 {user.company}</span>}
                {user.location && <span>📍 {user.location}</span>}
                {sanitizeBlogUrl(user.blog) && (
                  <a href={sanitizeBlogUrl(user.blog)} target="_blank" rel="noopener noreferrer">
                    🔗 {user.blog}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="profile-stats-bar">
            <div className="stat-item">
              <span className="stat-value">{user.public_repos}</span>
              <span className="stat-label">Public Repos</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{user.followers}</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{user.following}</span>
              <span className="stat-label">Following</span>
            </div>
          </div>

          <div className="profile-repos-section">
            <div className="github-repos-heading">
              <div>
                <p className="github-profile-eyebrow">Recently updated</p>
                <h3 className="repos-title">Public repositories</h3>
              </div>
              <span className="github-repo-count">{repos.length} shown</span>
            </div>
            {repos.length > 0 ? (
              <div className="repos-grid">
                {repos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="repo-card"
                  >
                    <div className="repo-header">
                      <span className="repo-icon">📦</span>
                      <span className="repo-name">{repo.name}</span>
                    </div>
                    <p className="repo-desc">
                      {repo.description
                        ? repo.description.length > 85
                          ? `${repo.description.slice(0, 85)}...`
                          : repo.description
                        : 'No repository description.'}
                    </p>
                    <div className="repo-footer">
                      {repo.language && <span className="repo-lang">● {repo.language}</span>}
                      <span className="repo-stars">⭐ {repo.stargazers_count}</span>
                      <span className="repo-forks">🍴 {repo.forks_count}</span>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="github-empty-repos">No public repositories were found for this account.</p>
            )}
          </div>
        </section>
      )}

      {!loading && !error && !user && (
        <section className="github-state-card" role="status">
          <span className="github-state-icon" aria-hidden="true">⌕</span>
          <div>
            <h2>Ready when you are</h2>
            <p>Search a username to explore a developer profile and public repositories.</p>
          </div>
        </section>
      )}
    </div>
  );
}
