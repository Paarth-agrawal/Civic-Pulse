// geo.js
// Small helper for distance-based "nearby report" lookups, used to feed
// candidates into the duplicate-detection agent and to render the map.

const EARTH_RADIUS_M = 6371000;

export function distanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

export function findNearbyReports(reports, { lat, lng, category, radiusMeters = 150, excludeId = null }) {
  const now = Date.now();
  return reports
    .filter((r) => r.id !== excludeId && r.status !== "resolved")
    .filter((r) => r.category === category)
    .map((r) => ({
      ...r,
      distanceMeters: Math.round(distanceMeters(lat, lng, r.lat, r.lng)),
      daysAgo: Math.max(0, Math.floor((now - r.createdAt) / 86400000)),
    }))
    .filter((r) => r.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

export async function getCurrentPosition() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { timeout: 5000 }
    );
  });
}
