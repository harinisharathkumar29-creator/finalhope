import { KNOWN_LOCATIONS } from '../data/categories';
import { calculateHaversineKm, formatDistance } from '../utils/distance';

/**
 * Requests approximate GPS coordinates via browser Geolocation API.
 * Gracefully handles denial or unsupported environments.
 */
export function requestBrowserLocation() {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({
        ok: false,
        reason: 'unsupported',
        message: 'Browser Geolocation API is unavailable. Please select a location manually.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));
        const nearest = findNearestKnownLocation(lat, lng);
        resolve({
          ok: true,
          coordinates: { lat, lng, source: 'gps', accuracyMeters: Math.round(position.coords.accuracy || 50) },
          nearestLocation: nearest,
        });
      },
      (error) => {
        let message = 'Location permission was denied. Manual location entry is active.';
        if (error.code === 2) message = 'Position unavailable. Please choose a location manually.';
        if (error.code === 3) message = 'Location request timed out. Please choose a location manually.';
        resolve({
          ok: false,
          reason: error.code === 1 ? 'denied' : 'error',
          message,
        });
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 60000 }
    );
  });
}

export function findNearestKnownLocation(lat, lng) {
  let best = null;
  let minKm = Infinity;
  for (const loc of KNOWN_LOCATIONS) {
    const km = calculateHaversineKm(lat, lng, loc.lat, loc.lng);
    if (km !== null && km < minKm) {
      minKm = km;
      best = { ...loc, distanceKm: km };
    }
  }
  return best;
}

export function matchLocationFromText(text = '') {
  const lower = String(text).toLowerCase().trim();
  if (!lower) return null;

  for (const loc of KNOWN_LOCATIONS) {
    if (
      loc.label.toLowerCase() === lower ||
      loc.aliases.some((alias) => lower.includes(alias))
    ) {
      return {
        locationLabel: loc.label,
        locationZone: loc.zone,
        coordinates: { lat: loc.lat, lng: loc.lng, source: 'landmark' },
      };
    }
  }
  return null;
}

export function getNearbyReports(referenceCoords, reports = [], maxKm = 5) {
  if (!referenceCoords || typeof referenceCoords.lat !== 'number') return [];
  return reports
    .map((report) => {
      const km = calculateHaversineKm(
        referenceCoords.lat,
        referenceCoords.lng,
        report.coordinates?.lat,
        report.coordinates?.lng
      );
      return {
        report,
        distanceKm: km,
        distanceLabel: formatDistance(km),
      };
    })
    .filter((entry) => entry.distanceKm !== null && entry.distanceKm <= maxKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
