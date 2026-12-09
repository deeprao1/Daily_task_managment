/**
 * Browser LocalStorage cache shim.
 * Primary cloud persistence and auth live in src/firebase.js & src/services/firestoreBackend.js.
 */
function storageKey(key, shared) {
  return "winstorage:" + (shared ? "shared" : "personal") + ":" + key;
}

if (typeof window !== "undefined") {
  window.storage = {
    async get(key, shared = false) {
      const k = storageKey(key, shared);
      if (k in window.localStorage) {
        return { key, value: window.localStorage.getItem(k), shared };
      }
      throw new Error("storage key not found: " + key);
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
