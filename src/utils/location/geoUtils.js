// src/utils/location/geoUtils.js
// Utilities: distance & stationary detection (Haversine)

export function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * isStationary(history, thresholdMeters, periodMs)
 * history: [{ latitude, longitude, timestamp }, ...] sorted ascending by timestamp (old -> new)
 * Returns true if all points in the last `periodMs` window are within `thresholdMeters` of the first point
 */
export function isStationary(
  history,
  stationaryThresholdMeters = 20,
  stationaryPeriodMs = 5 * 60 * 1000
) {
  if (!history || history.length === 0) return false;
  const now = Date.now();
  const cutoff = now - stationaryPeriodMs;
  const recent = history.filter((h) => h.timestamp >= cutoff);
  if (recent.length === 0) return false;
  const base = recent[0];
  for (let i = 1; i < recent.length; i++) {
    const d = getDistanceMeters(
      base.latitude,
      base.longitude,
      recent[i].latitude,
      recent[i].longitude
    );
    if (d > stationaryThresholdMeters) return false;
  }
  return true;
}
