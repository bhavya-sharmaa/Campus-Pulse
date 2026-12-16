// Centralized environment & production configuration helper.
// All Vite client variables must be prefixed with VITE_ to be exposed safely.

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const metaEnv = import.meta.env || {};

export const ENV = Object.freeze({
  APP_NAME: metaEnv.VITE_APP_NAME || 'CampusPulse',
  APP_VERSION: metaEnv.VITE_APP_VERSION || '1.0.0',
  CAMPUS_NAME: metaEnv.VITE_CAMPUS_NAME || 'Chitkara University',
  CLASS_GROUP: metaEnv.VITE_CLASS_GROUP || 'AIML-3-G9',
  NOMINAL_ROLL_API_URL:
    metaEnv.VITE_NOMINAL_ROLL_API_URL || 'https://dummyjson.com/users?limit=20',
  NOMINAL_ROLL_BACKUP_API_URL:
    metaEnv.VITE_NOMINAL_ROLL_BACKUP_API_URL || 'https://jsonplaceholder.typicode.com/users',
  GITHUB_API_URL: metaEnv.VITE_GITHUB_API_URL || 'https://api.github.com',
  SOS_COUNTDOWN_SECONDS: parsePositiveInt(metaEnv.VITE_SOS_COUNTDOWN_SECONDS, 5),
  ENABLE_DEBUG_LOGS: metaEnv.VITE_ENABLE_DEBUG_LOGS === 'true',
  MODE: metaEnv.MODE || 'development',
  IS_PROD: Boolean(metaEnv.PROD),
});

export default ENV;
