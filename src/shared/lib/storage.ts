const PREFIX = 'relieflink.v1.';

export interface JsonStore {
  read<T>(key: string, fallback: T): T;
  write(key: string, value: unknown): void;
  remove(key: string): void;
}

/** Reads fall back when a value is missing or damaged; writes report failure by throwing. */
export function createJsonStore(storage: Storage): JsonStore {
  return {
    read<T>(key: string, fallback: T): T {
      try {
        const raw = storage.getItem(PREFIX + key);
        return raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        return fallback;
      }
    },
    write(key, value) {
      storage.setItem(PREFIX + key, JSON.stringify(value));
    },
    remove(key) {
      storage.removeItem(PREFIX + key);
    },
  };
}

export const browserStore = createJsonStore(window.localStorage);
