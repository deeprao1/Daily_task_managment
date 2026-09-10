/**
 * Local stand-in for the `window.storage` API that Claude's artifact
 * environment provides natively. Backed by the browser's localStorage,
 * so data persists across reloads on THIS machine/browser only — it is
 * not shared across devices the way it is inside a Claude artifact.
 *
 * Implements the same shape: get / set / delete / list, each async,
 * each taking an optional `shared` flag (kept only for interface
 * compatibility — locally there is no real distinction between
 * "shared" and "personal" data since there's only one user).
 */

function storageKey(key, shared) {
  return `winstorage:${shared ? "shared" : "personal"}:${key}`;
}

if (typeof window !== "undefined" && !window.storage) {
  window.storage = {
    async get(key, shared = false) {
      const k = storageKey(key, shared);
      if (!(k in window.localStorage)) {
        throw new Error(`storage key not found: ${key}`);
      }
      return { key, value: window.localStorage.getItem(k), shared };
    },

    async set(key, value, shared = false) {
      const k = storageKey(key, shared);
      window.localStorage.setItem(k, value);
      return { key, value, shared };
    },

    async delete(key, shared = false) {
      const k = storageKey(key, shared);
      const existed = k in window.localStorage;
      window.localStorage.removeItem(k);
      return { key, deleted: existed, shared };
    },

    async list(prefix = "", shared = false) {
      const fullPrefix = storageKey(prefix, shared);
      const base = storageKey("", shared);
      const keys = Object.keys(window.localStorage)
        .filter((k) => k.startsWith(fullPrefix))
        .map((k) => k.slice(base.length));
      return { keys, prefix, shared };
    },
  };
}
