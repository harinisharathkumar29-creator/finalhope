import { useState } from 'react';
import { Crosshair, MapPin, Navigation } from 'lucide-react';
import { KNOWN_LOCATIONS } from '../data/categories';
import { requestBrowserLocation } from '../services/locationService';
import { calculateHaversineKm, formatDistance } from '../utils/distance';

export default function LocationCard({
  locationLabel,
  coordinates,
  onSelectLocation,
  nearbyReports = [],
  title = 'Location Intelligence',
}) {
  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState('');

  const handleUseGps = async () => {
    setLocating(true);
    setGeoNotice('');
    const res = await requestBrowserLocation();
    setLocating(false);
    if (res.ok) {
      const label = res.nearestLocation
        ? `Near ${res.nearestLocation.label}`
        : `GPS (${res.coordinates.lat}, ${res.coordinates.lng})`;
      onSelectLocation({
        locationLabel: label,
        locationZone: res.nearestLocation?.zone || 'GPS Approximate Area',
        coordinates: res.coordinates,
      });
      setGeoNotice(`Captured approximate GPS (±${res.coordinates.accuracyMeters} m). Exact street address is kept private.`);
    } else {
      setGeoNotice(res.message);
    }
  };

  const handlePresetChange = (e) => {
    const chosen = KNOWN_LOCATIONS.find((l) => l.id === e.target.value);
    if (!chosen) return;
    setGeoNotice('');
    onSelectLocation({
      locationLabel: chosen.label,
      locationZone: chosen.zone,
      coordinates: { lat: chosen.lat, lng: chosen.lng, source: 'manual-preset' },
    });
  };

  // Map radar pins relative to active coordinates
  const centerLat = coordinates?.lat || KNOWN_LOCATIONS[0].lat;
  const centerLng = coordinates?.lng || KNOWN_LOCATIONS[0].lng;

  const projectPin = (lat, lng) => {
    if (!lat || !lng) return { left: '50%', top: '50%' };
    const dx = (lng - centerLng) * 3200;
    const dy = (centerLat - lat) * 3200;
    const clampedX = Math.max(12, Math.min(88, 50 + dx));
    const clampedY = Math.max(14, Math.min(86, 50 + dy));
    return { left: `${clampedX}%`, top: `${clampedY}%` };
  };

  return (
    <div className="glass-card" style={{ padding: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <MapPin size={18} color="#38bdf8" />
          <span>{title}</span>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleUseGps}
          disabled={locating}
        >
          <Crosshair size={14} /> {locating ? 'Locating...' : 'Use Browser GPS'}
        </button>
      </div>

      <div className="grid-2" style={{ gap: 12, marginBottom: 12 }}>
        <div>
          <label className="input-label">Select Campus / City Landmark</label>
          <select
            className="select-field"
            value={KNOWN_LOCATIONS.find((l) => l.label === locationLabel)?.id || ''}
            onChange={handlePresetChange}
          >
            <option value="">Choose a zone...</option>
            {KNOWN_LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.label} ({loc.zone})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="input-label">Or Enter Custom Area</label>
          <input
            type="text"
            className="input-field"
            value={locationLabel || ''}
            onChange={(e) =>
              onSelectLocation({
                locationLabel: e.target.value,
                locationZone: 'Custom Area',
                coordinates: coordinates || null,
              })
            }
            placeholder="e.g., Library 2nd Floor"
          />
        </div>
      </div>

      {geoNotice && (
        <div className="prototype-notice" style={{ marginBottom: 12, padding: '10px 12px', fontSize: '0.8rem' }}>
          <Navigation size={15} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{geoNotice}</span>
        </div>
      )}

      {/* Map-inspired visual radar without paid map APIs */}
      <div className="radar-map" aria-label="Approximate proximity radar">
        <div className="radar-ring" style={{ width: 90, height: 90 }} />
        <div className="radar-ring" style={{ width: 175, height: 175 }} />
        <div className="radar-ring" style={{ width: 255, height: 255 }} />

        <div className="radar-pin" style={{ left: '50%', top: '50%' }}>
          <span className="radar-pin-dot" style={{ color: '#38bdf8', background: '#38bdf8' }} />
          <span className="radar-pin-label" style={{ borderColor: 'rgba(56,189,248,0.5)' }}>
            {locationLabel || 'Active Reference'}
          </span>
        </div>

        {nearbyReports.slice(0, 5).map((rep) => {
          const pos = projectPin(rep.coordinates?.lat, rep.coordinates?.lng);
          const dist = calculateHaversineKm(
            centerLat,
            centerLng,
            rep.coordinates?.lat,
            rep.coordinates?.lng
          );
          const pinColor = rep.type === 'lost' ? '#f59e0b' : '#10b981';
          return (
            <div key={rep.id} className="radar-pin" style={pos}>
              <span className="radar-pin-dot" style={{ color: pinColor, background: pinColor }} />
              <span className="radar-pin-label">
                {rep.type === 'lost' ? 'Lost' : 'Found'}: {rep.itemName.slice(0, 14)} ({formatDistance(dist)})
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <span>Haversine Proximity Radar (No Paid Map API)</span>
        <span>
          {coordinates?.lat
            ? `Approx: ${coordinates.lat.toFixed(3)}, ${coordinates.lng.toFixed(3)}`
            : 'Coordinates optional'}
        </span>
      </div>
    </div>
  );
}
