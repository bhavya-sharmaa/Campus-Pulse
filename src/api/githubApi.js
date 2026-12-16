// GitHub REST API Integration Utility
import { ENV } from '../config/env.js';

const GITHUB_BASE_URL = ENV.GITHUB_API_URL;

function getEncodedUsername(username) {
  if (typeof username !== 'string' || !username.trim()) {
    throw new Error('Please provide a valid GitHub username.');
  }

  return encodeURIComponent(username.trim());
}

/**
 * Fetch a GitHub user's public profile
 * @param {string} username
 * @returns {Promise<Object>} User data
 */
export async function fetchGitHubUser(username, { signal } = {}) {
  const cleanUsername = getEncodedUsername(username);
  const res = await fetch(`${GITHUB_BASE_URL}/users/${cleanUsername}`, {
    headers: {
      Accept: 'application/vnd.github.v3+json',
    },
    signal,
  });

  if (res.status === 404) {
    throw new Error(`GitHub user "${username}" was not found. Please check spelling.`);
  }

  if (res.status === 403) {
    throw new Error('GitHub API rate limit reached (60 req/hr). Please wait a moment or try again later.');
  }

  if (!res.ok) {
    throw new Error(`Failed to load profile (status ${res.status}).`);
  }

  return res.json();
}

/**
 * Fetch a GitHub user's latest repositories
 * @param {string} username
 * @param {number} perPage
 * @returns {Promise<Array>} Repos list
 */
export async function fetchGitHubRepos(username, perPage = 6, { signal } = {}) {
  const cleanUsername = getEncodedUsername(username);
  const res = await fetch(
    `${GITHUB_BASE_URL}/users/${cleanUsername}/repos?sort=updated&per_page=${perPage}`,
    {
      headers: {
        Accept: 'application/vnd.github.v3+json',
      },
      signal,
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to load repositories (status ${res.status}).`);
  }

  const repos = await res.json();
  if (!Array.isArray(repos)) {
    throw new Error('GitHub returned an invalid repository response.');
  }

  return repos;
}

/**
 * Suggested profiles for faculty / tech leaders to try with one click
 */
export const SUGGESTED_GITHUB_PROFILES = [
  { username: 'torvalds', label: 'Linus Torvalds', role: 'Linux Creator' },
  { username: 'gaearon', label: 'Dan Abramov', role: 'React Core Team' },
  { username: 'shadcn', label: 'shadcn', role: 'UI Engineer' },
  { username: 'sindresorhus', label: 'Sindre Sorhus', role: 'Open Source Dev' },
];
