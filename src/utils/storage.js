// src/utils/storage.js
// small robust wrapper around localStorage (get/set/remove + clearAuth)
export const storage = {
  get(key) {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw);
    } catch {
      // fallback if stored as plain string
      return raw;
    }
  },
  set(key, value) {
    if (value === undefined || value === null) {
      localStorage.removeItem(key);
      return;
    }
    const toStore = typeof value === "string" ? value : JSON.stringify(value);
    localStorage.setItem(key, toStore);
  },
  remove(key) {
    localStorage.removeItem(key);
  },
  clearAuth() {
    ["token", "user", "location", "userLocation"].forEach((k) =>
      localStorage.removeItem(k)
    );
  },
};
