/**
 * Unified storage engine backed by Firebase Cloud Firestore with LocalStorage caching/fallback.
 * This provides real-time multi-user syncing across all devices.
 */
import { firestoreGet, firestoreSet } from "./firebase";

function storageKey(key, shared) {
  return "winstorage:" + (shared ? "shared" : "personal") + ":" + key;
}

if (typeof window !== "undefined") {
  window.storage = {
    async get(key, shared = false) {
      // 1. Try Firebase Firestore first
      try {
        const cloudVal = await firestoreGet(key, null);
        if (cloudVal !== null) {
          const stringVal = typeof cloudVal === "string" ? cloudVal : JSON.stringify(cloudVal);
          window.localStorage.setItem(storageKey(key, shared), stringVal);
          return { key, value: stringVal, shared };
        }
      } catch (e) {
        console.warn("Storage get fallback to local", e);
      }

      // 2. Fallback to localStorage
      const k = storageKey(key, shared);
      if (k in window.localStorage) {
        return { key, value: window.localStorage.getItem(k), shared };
      }
      throw new Error("storage key not found: " + key);
    },

    async set(key, value, shared = false) {
      const k = storageKey(key, shared);
      window.localStorage.setItem(k, value);

      // Save to Firebase Firestore
      let parsedValue = value;
      try {
        parsedValue = JSON.parse(value);
      } catch (e) {
        // string value
      }
      await firestoreSet(key, parsedValue);

      return { key, value, shared };
    },

    async delete(key, shared = false) {
      const k = storageKey(key, shared);
      const existed = k in window.localStorage;
      window.localStorage.removeItem(k);
      await firestoreSet(key, null);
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
