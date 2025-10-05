// Responsible for sending driver's location to backend at configured intervals.
// Also sends stationary alerts when instructed by context.
// Uses fetch (or you can swap to axios).
//
// Usage: SyncService.startAutoSync({ intervalMs: 300000, driverId, token })
// Calls POST /api/driver/location with payload { driver_id, latitude, longitude, accuracy, timestamp }
// Calls POST /api/driver/stationary when stationary detected.

// src/services/location/SyncService.js
// Simple sync service: keeps latest location and periodically sends to backend.
// - startAutoSync({ driverId, token, intervalMs })
// - stopAutoSync()
// - updateLatest(location)
// - sendLocation(location)  // immediate send
// - sendStationaryAlert(location)
// NOTE: Replace fetch URL with your real endpoint. Add auth and retries as needed.

import api from "../api";

export const SyncService = {
  _timer: null,
  _driverId: null,
  _token: null,
  _intervalMs: 300000, // 5 min default
  _latestLocation: null,

  startAutoSync({ driverId, token, intervalMs = 300000 }) {
    this._driverId = driverId;
    this._token = token;
    this._intervalMs = intervalMs;

    if (this._timer) clearInterval(this._timer);
    // send immediately then schedule
    if (this._latestLocation)
      this.sendLocation(this._latestLocation).catch(console.error);
    this._timer = setInterval(() => {
      if (this._latestLocation)
        this.sendLocation(this._latestLocation).catch(console.error);
    }, this._intervalMs);
  },

  stopAutoSync() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
  },

  updateLatest(location) {
    this._latestLocation = location;
  },
  // immediate send (useful on app close or manual refresh)
  async sendLocation(location) {
    if (!this._driverId) {
      return;
    }
    try {
      const response = await api.post("system/delivery/driver/location", {
        driver_id: this._driverId,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        timestamp: location.timestamp,
      });

      if (response.status !== 200) {
        console.error("Failed to send location");
      }
    } catch (err) {
      console.error("SyncService.sendLocation error", err);
    }
  },

  // send stationary alert
  async sendStationaryAlert(location) {
    if (!this._driverId) {
      console.warn("SyncService: driverId not set for stationary alert");
      return;
    }

    try {
      const response = await api.post("system/delivery/driver/stationary", {
        driver_id: this._driverId,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        timestamp: location.timestamp,
        message: "Driver stationary for configured period",
      });

      if (response.status !== 200) {
        console.error("Failed to send stationary alert");
      }
    } catch (err) {
      console.error("SyncService.sendStationaryAlert error", err);
    }
  },
};
