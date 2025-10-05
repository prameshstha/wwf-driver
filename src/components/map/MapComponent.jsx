import { useEffect, useRef, useState } from "react";

export default function MapComponent({
  deliveries,
  selectedDelivery,
  onDeliverySelect,
}) {
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    // For demo purposes, we'll create a simple static map view
    // In production, you would integrate with Mapbox GL JS
    const initializeMap = () => {
      try {
        if (!mapRef.current) return;

        // Clear existing content
        mapRef.current.innerHTML = "";

        // Create a simple SVG-based map representation
        const mapContainer = document.createElement("div");
        mapContainer.className =
          "relative w-full h-full bg-gradient-to-br from-blue-100 to-green-100 overflow-hidden";

        // Add decorative map elements
        const mapSvg = `
          <svg class="absolute inset-0 w-full h-full" viewBox="0 0 400 300">
            <!-- Roads -->
            <path d="M0,150 Q100,120 200,150 T400,140" stroke="#e5e7eb" stroke-width="8" fill="none" />
            <path d="M150,0 Q180,100 150,200 T120,300" stroke="#e5e7eb" stroke-width="6" fill="none" />
            <path d="M250,50 Q280,150 250,250" stroke="#e5e7eb" stroke-width="4" fill="none" />
            
            <!-- Buildings -->
            <rect x="50" y="100" width="20" height="30" fill="#d1d5db" rx="2" />
            <rect x="80" y="90" width="25" height="40" fill="#d1d5db" rx="2" />
            <rect x="300" y="80" width="30" height="35" fill="#d1d5db" rx="2" />
            <rect x="200" y="200" width="25" height="25" fill="#d1d5db" rx="2" />
            
            <!-- Parks -->
            <circle cx="120" cy="80" r="15" fill="#86efac" opacity="0.6" />
            <circle cx="280" cy="200" r="20" fill="#86efac" opacity="0.6" />
          </svg>
        `;

        mapContainer.innerHTML = mapSvg;

        // Add delivery markers
        deliveries.forEach((delivery, index) => {
          const marker = document.createElement("div");
          marker.className = `absolute w-8 h-8 cursor-pointer transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-200 ${
            selectedDelivery?.id === delivery.id
              ? "scale-125"
              : "hover:scale-110"
          }`;

          // Position markers in a visually pleasing way across the map
          const positions = [
            { x: "25%", y: "40%" },
            { x: "60%", y: "30%" },
            { x: "40%", y: "70%" },
            { x: "75%", y: "60%" },
            { x: "30%", y: "80%" },
          ];

          const pos = positions[index % positions.length];
          marker.style.left = pos.x;
          marker.style.top = pos.y;

          const markerColor =
            delivery.status === "completed"
              ? "#16a34a"
              : delivery.status === "in-progress"
              ? "#3b82f6"
              : "#f59e0b";

          marker.innerHTML = `
            <div class="w-full h-full rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg" style="background-color: ${markerColor}">
              ${index + 1}
            </div>
          `;

          marker.addEventListener("click", () => {
            onDeliverySelect?.(delivery);
          });

          mapContainer.appendChild(marker);
          markersRef.current.push(marker);
        });

        mapRef.current.appendChild(mapContainer);

        // Add attribution
        const attribution = document.createElement("div");
        attribution.className =
          "absolute bottom-2 right-2 text-xs text-gray-600 bg-white/80 px-2 py-1 rounded";
        attribution.innerHTML = "Demo Map View";
        mapContainer.appendChild(attribution);
      } catch (error) {
        console.error("Map initialization error:", error);
        setMapError(true);
      }
    };

    initializeMap();

    return () => {
      markersRef.current = [];
    };
  }, [deliveries, selectedDelivery, onDeliverySelect]);

  if (mapError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <svg
            className="w-12 h-12 text-gray-400 mx-auto mb-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3"
            />
          </svg>
          <p className="text-gray-600 text-sm">Map unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full" />
      {selectedDelivery && (
        <div className="absolute bottom-4 left-4 right-4 bg-white rounded-xl shadow-lg p-4 z-20">
          <h3 className="font-semibold text-gray-900">
            {selectedDelivery.customerName}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            {selectedDelivery.address}
          </p>
          <div className="flex items-center gap-2">
            <span className={`status-${selectedDelivery.status}`}>
              {selectedDelivery.status.replace("-", " ")}
            </span>
            <span className="text-sm text-gray-500">
              ${selectedDelivery.total.toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
