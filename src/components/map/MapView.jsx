import React, { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix missing default icon issue in Leaflet + Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function FitBounds({ coords }) {
  const map = useMap();

  useEffect(() => {
    if (!coords.length) return;
    const bounds = L.latLngBounds(coords);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }, [coords, map]);

  return null;
}

export default function MapView({
  origin = null,
  stops = [],
  polyline = null,
  onMarkerClick = () => {},
}) {
  const allCoords = useMemo(() => {
    const coords = [];
    if (origin) coords.push([origin.latitude, origin.longitude]);
    stops.forEach((s) => coords.push([s.latitude, s.longitude]));
    return coords;
  }, [origin, stops]);

  return (
    <MapContainer
      center={
        origin
          ? [origin.latitude, origin.longitude]
          : stops[0]
          ? [stops[0].latitude, stops[0].longitude]
          : [0, 0]
      }
      zoom={12}
      scrollWheelZoom={true}
      className="w-full h-64 sm:h-96"
      style={{ borderRadius: "inherit" }}
    >
      <TileLayer
        // attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Origin marker */}
      {origin && (
        <Marker
          position={[origin.latitude, origin.longitude]}
          icon={L.divIcon({
            className: "custom-marker",
            html: `<div class="rounded-full w-8 h-8 border-2 border-white"> <img src="/wwfLogo.png" style="width: 100%; height: 100%; object-fit: cover;" /></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })}
        />
      )}

      {/* Stop markers */}
      {stops.map((s) => {
        // const status = s.status?.toUpperCase(); // Ensure it's in consistent format

        // const statusClass =
        //   status === "COMPLETED"
        //     ? "bg-success"
        //     : status === "IN_PROGRESS"
        //     ? "bg-info"
        //     : status === "ASSIGNED"
        //     ? "bg-warning "
        //     : status === "FAILED"
        //     ? "bg-error"
        //     : status === "RETURNED"
        //     ? "bg-gray-300 "
        //     : "bg-gray-200 ";

        const statusClass = "bg-primary";

        return (
          <Marker
            key={s.id}
            position={[s.latitude, s.longitude]}
            eventHandlers={{ click: () => onMarkerClick(s) }}
            icon={L.divIcon({
              className: "custom-stop",
              html: `
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium text-white ${statusClass}">
            ${s.sequence || "•"}
          </div>
        `,
              iconSize: [32, 32],
              iconAnchor: [16, 16],
            })}
          />
        );
      })}

      {/* Polyline */}
      {polyline && Array.isArray(polyline) && (
        <Polyline
          positions={polyline.map(([lng, lat]) => [lat, lng])}
          pathOptions={{ color: "#2563eb", weight: 4 }}
        />
      )}

      {/* Fit map to all coordinates */}
      <FitBounds coords={allCoords} />
    </MapContainer>
  );
}
