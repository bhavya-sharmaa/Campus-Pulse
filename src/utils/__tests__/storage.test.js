import { readJsonStorage, writeJsonStorage, removeStorageKeys } from '../storage';

describe('storage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('writes and reads JSON values safely', () => {
    const sample = { group: 'AIML-3-G9', count: 3 };
    const saved = writeJsonStorage(localStorage, 'test_key', sample);

    expect(saved).toBe(true);
    expect(readJsonStorage(localStorage, 'test_key', null)).toEqual(sample);
  });

  test('returns fallback when key is missing or contains corrupted JSON', () => {
    expect(readJsonStorage(localStorage, 'missing_key', 'default')).toBe('default');

    localStorage.setItem('bad_json', '{not-valid-json');
    expect(readJsonStorage(localStorage, 'bad_json', [])).toEqual([]);
  });

  test('returns false when storage throws on write', () => {
    const failingStorage = {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(writeJsonStorage(failingStorage, 'k', { a: 1 })).toBe(false);
  });

  test('removes multiple keys safely', () => {
    localStorage.setItem('a', '1');
    localStorage.setItem('b', '2');
    removeStorageKeys(localStorage, ['a', 'b']);

    expect(localStorage.getItem('a')).toBeNull();
    expect(localStorage.getItem('b')).toBeNull();
  });
});
