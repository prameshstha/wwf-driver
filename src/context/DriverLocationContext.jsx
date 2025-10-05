// src/context/DriverLocationContext.jsx
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { locationService } from "@/services/location/LocationService";
import { SyncService } from "@/services/location/SyncService";
import { getDistanceMeters, isStationary } from "@/utils/location/geoUtils";

const DriverLocationContext = createContext();

/**
 * DriverLocationProvider
 * - driverId (required to sync with backend)
 * - authToken (optional, used by SyncService)
 * - autoStart (default true) starts tracking when provider mounts
 *
 * Exposes:
 * - location: latest location or null
 * - tracking: boolean
 * - error: error message or null
 * - startTracking(), stopTracking(), flushToBackend()
 * - getDistanceMeters(lat1,lon1,lat2,lon2) helper
 */
export const DriverLocationProvider = ({
  children,
  driverId,
  authToken,
  autoStart = true,
}) => {
  // === React state (kept minimal to avoid re-renders) ===
  const [location, setLocation] = useState(null); // updated on throttled emits
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState(null);

  // === refs (not causing renders) ===
  const historyRef = useRef([]); // recent positions for stationary detection
  const stationaryNotifiedRef = useRef(false); // one-time flag until driver moves
  const lastSetStateTimeRef = useRef(0); // throttle React setState further if needed

  // Initialize SyncService when driverId/authToken available
  useEffect(() => {
    if (driverId) {
      SyncService.startAutoSync({
        driverId,
        token: authToken,
        intervalMs: 300000,
      });
    }
    return () => {
      SyncService.stopAutoSync();
    };
  }, [driverId, authToken]);

  // Callback invoked by LocationService
  const onLocationUpdate = (loc) => {
    // 1) update internal history (used for stationary detection)
    const now = Date.now();
    historyRef.current.push(loc);
    // keep only entries within window + small buffer
    historyRef.current = historyRef.current.filter(
      (h) => h.timestamp >= now - 5 * 60 * 1000 - 1000
    );

    // 2) update SyncService latest (for periodic backend sync)
    SyncService.updateLatest(loc);

    // 3) update React state (throttle to avoid excessive renders)
    //    - locationService already throttles based on LOCAL_EMIT_INTERVAL_MS, still add a small safeguard
    const MIN_REACT_UPDATE_MS = 1000; // at most once per second
    if (Date.now() - lastSetStateTimeRef.current > MIN_REACT_UPDATE_MS) {
      setLocation(loc);
      lastSetStateTimeRef.current = Date.now();
    }

    // 4) stationary detection and alerting
    if (!stationaryNotifiedRef.current) {
      if (isStationary(historyRef.current, 20, 5 * 60 * 1000)) {
        stationaryNotifiedRef.current = true;
        // fire stationary alert (do not await)
        SyncService.sendStationaryAlert(loc).catch(console.error);
      }
    } else {
      // if previously notified and driver moved more than threshold, reset the flag
      const base = historyRef.current[0];
      const last = historyRef.current[historyRef.current.length - 1];
      if (base && last) {
        const moved = getDistanceMeters(
          base.latitude,
          base.longitude,
          last.latitude,
          last.longitude
        );
        if (moved > 20) stationaryNotifiedRef.current = false;
      }
    }
  };

  // Public: start tracking (register callback)
  const startTracking = () => {
    setError(null);
    try {
      locationService.startTracking(onLocationUpdate, {
        interval: 5000,
        enableHighAccuracy: true,
      });
      setTracking(true);
    } catch (err) {
      setError(err.message || "Failed to start tracking");
      console.error("startTracking error", err);
    }
  };

  // Public: stop tracking (unregister)
  const stopTracking = () => {
    try {
      locationService.removeCallback(onLocationUpdate);
      setTracking(false);
    } catch (err) {
      console.error("stopTracking error", err);
    }
  };

  // Public: flush immediate location to backend
  const flushToBackend = async () => {
    try {
      // prefer current in-memory location; fallback to service's last known
      const loc = location || locationService.currentPosition;
      if (loc) await SyncService.sendLocation(loc);
    } catch (err) {
      console.error("flushToBackend error", err);
    }
  };

  // Auto-start tracking on mount if requested
  useEffect(() => {
    if (autoStart) startTracking();
    return () => {
      // clean up on unmount
      try {
        locationService.removeCallback(onLocationUpdate);
      } catch (e) {}
      setTracking(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // provider value
  const value = {
    location, // latest (throttled) location
    tracking, // boolean
    error, // string | null
    startTracking, // function to start
    stopTracking, // function to stop
    flushToBackend, // function to flush immediately
    getDistanceMeters, // helper: use getDistanceMeters(lat1, lon1, lat2, lon2)
  };

  return (
    <DriverLocationContext.Provider value={value}>
      {children}
    </DriverLocationContext.Provider>
  );
};

export const useDriverLocation = () => {
  const ctx = useContext(DriverLocationContext);
  if (!ctx)
    throw new Error(
      "useDriverLocation must be used within DriverLocationProvider"
    );
  return ctx;
};
