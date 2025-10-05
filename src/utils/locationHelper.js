const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;

// Convert coords → address
export const getReadableAddress = async ({ latitude, longitude }) => {
  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`
  );
  const data = await res.json();
  const result = data.results[0];
  return {
    address: result.formatted_address,
    place_id: result.place_id,
  };
};

// Convert address → coords
export const getCoordinatesFromAddress = async (address) => {
  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address
    )}&key=${GOOGLE_API_KEY}`
  );
  const data = await res.json();
  const loc = data.results[0]?.geometry?.location;
  if (!loc) throw new Error("Address not found");
  return {
    latitude: loc.lat,
    longitude: loc.lng,
  };
};
