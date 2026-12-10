const EARTH_RADIUS_KM = 6371;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Computes great-circle distance in kilometers using the Haversine formula.
 */
export function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lon1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lon2 !== 'number' ||
    Number.isNaN(lat1) ||
    Number.isNaN(lon1) ||
    Number.isNaN(lat2) ||
    Number.isNaN(lon2)
  ) {
    return null;
  }

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

export function formatDistance(km) {
  if (km === null || km === undefined || Number.isNaN(km)) return 'Distance unavailable';
  if (km < 0.08) return 'Same spot (< 80 m)';
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  return `${km.toFixed(1)} km away`;
}

/**
 * Converts a distance in km to a 0..1 proximity score.
 */
export function distanceToProximityScore(km) {
  if (km === null || km === undefined) return null;
  if (km <= 0.15) return 1.0;
  if (km <= 0.5) return 0.92;
  if (km <= 1.2) return 0.8;
  if (km <= 3.0) return 0.64;
  if (km <= 7.0) return 0.44;
  if (km <= 15.0) return 0.24;
  if (km <= 30.0) return 0.1;
  return 0.02;
}
