// src/services/location/LocationService.js
// Lightweight wrapper over browser geolocation.
// - Single watchPosition instance for the app
// - Supports one-shot getCurrentLocation and startTracking(callback, options)
// - Keeps callbacks in a list so multiple consumers can subscribe
// - Throttles emits based on `interval` option to avoid too many state updates

class LocationService {
  constructor() {
    this.watchId = null; // browser watchPosition id
    this.callbacks = []; // subscribed callbacks
    this.lastEmit = 0; // last emit timestamp for throttle
    this.currentPosition = null; // last known position object
  }

  /**
   * One-shot location retrieval (getCurrentPosition)
   * options: { enableHighAccuracy=true, timeout=5000, maximumAge=0 }
   * Returns: Promise< { latitude, longitude, accuracy, timestamp } >
   */
  getCurrentLocation({
    enableHighAccuracy = true,
    timeout = 5000,
    maximumAge = 0,
  } = {}) {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: Date.now(),
          };
          this.currentPosition = loc;
          resolve(loc);
        },
        (err) => reject(this._geoError(err)),
        { enableHighAccuracy, timeout, maximumAge }
      );
    });
  }

  /**
   * startTracking(callback, options)
   * Subscribes callback to continuous updates. Multiple callbacks are supported.
   * options: { interval = 5000, enableHighAccuracy = true }
   * Returns: nothing (use removeCallback to unsubscribe)
   */
  startTracking(callback, options = {}) {
    if (!navigator.geolocation) throw new Error("Geolocation not supported");

    const { interval = 5000, enableHighAccuracy = true } = options;

    // register callback
    if (callback && typeof callback === "function") {
      this.callbacks.push(callback);
    }

    // if already watching, do not create another watch (callbacks will be invoked)
    if (this.watchId !== null) return;

    this.lastEmit = 0;
    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now();

        // apply throttle to reduce frequency of UI updates and state sets
        if (now - this.lastEmit < interval) {
          // still update internal currentPosition but don't notify
          this.currentPosition = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: now,
          };
          return;
        }
        this.lastEmit = now;

        const loc = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: now,
        };

        this.currentPosition = loc;

        // notify all callbacks safely
        this.callbacks.forEach((cb) => {
          try {
            cb(loc);
          } catch (e) {
            console.error("Location callback error", e);
          }
        });
      },
      (err) => {
        // log error; callbacks can decide how to handle if needed
        console.error("Location watch error:", this._geoError(err));
      },
      { enableHighAccuracy, timeout: 5000, maximumAge: 0 }
    );
  }

  /**
   * Remove a specific callback. If no callbacks remain, stop the watch to save battery.
   */
  removeCallback(callback) {
    this.callbacks = this.callbacks.filter((cb) => cb !== callback);
    if (this.callbacks.length === 0) {
      this.stopTracking();
    }
  }

  /**
   * Stop the watchPosition and clear callbacks.
   */
  stopTracking() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.callbacks = [];
    this.lastEmit = 0;
  }

  // Generate Google Maps navigation URL
  getGoogleMapsUrl(latitude, longitude) {
    return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
  }

  // Generate Apple Maps navigation URL
  getAppleMapsUrl(latitude, longitude) {
    return `http://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`;
  }

  _geoError(err) {
    if (!err) return new Error("Unknown geolocation error");
    switch (err.code) {
      case err.PERMISSION_DENIED:
        return new Error("Permission denied");
      case err.POSITION_UNAVAILABLE:
        return new Error("Position unavailable");
      case err.TIMEOUT:
        return new Error("Geolocation timeout");
      default:
        return new Error(err.message || "Geolocation error");
    }
  }

  // Dev helper - simulate tracking for testing (returns unsubscribe function)
  simulateLocationTracking(callback, intervalMs = 30000) {
    const base = this.currentPosition || {
      latitude: 37.7749,
      longitude: -122.4194,
    };
    const id = setInterval(() => {
      const newLoc = {
        latitude: base.latitude + (Math.random() - 0.5) * 0.001,
        longitude: base.longitude + (Math.random() - 0.5) * 0.001,
        accuracy: 5 + Math.random() * 10,
        timestamp: Date.now(),
      };
      this.currentPosition = newLoc;
      try {
        callback(newLoc);
      } catch (e) {
        console.error(e);
      }
    }, intervalMs);
    return () => clearInterval(id);
  }
}

export const locationService = new LocationService();
export default locationService;
