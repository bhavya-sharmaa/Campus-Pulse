/**
 * Safe storage helpers that guard against malformed JSON or disabled/full browser storage.
 */

export function readJsonStorage(storage, key, fallback) {
  try {
    if (!storage) return fallback;
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(storage, key, value) {
  try {
    if (!storage) return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageKeys(storage, keys) {
  try {
    if (!storage) return;
    keys.forEach((key) => storage.removeItem(key));
  } catch {
    // Ignore storage access errors in restricted environments
  }
}
