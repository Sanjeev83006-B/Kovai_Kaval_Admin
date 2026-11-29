import { Linking, Platform } from 'react-native';

/**
 * Police Location & Geocoding Service (Coimbatore City & Tamil Nadu)
 * Centralized coordinate validation, OpenStreetMap Nominatim geocoding, and map utilities.
 */

// In-memory cache to prevent redundant geocoding lookups for the same address
const geocodeCache = new Map();

/**
 * Validates if latitude and longitude are legitimate geographic coordinates.
 * Strictly excludes NaN, null, undefined, out-of-bounds values, and (0, 0).
 */
export const parseSingleCoordinate = (coord) => {
  if (coord === null || coord === undefined) return NaN;
  if (typeof coord === 'number') return coord;
  if (typeof coord !== 'string') return NaN;
  const str = coord.trim();
  const clean = str.replace(/[^\d.-]/g, '');
  let val = parseFloat(clean);
  if (/s/i.test(str)) val = -Math.abs(val);
  if (/w/i.test(str)) val = -Math.abs(val);
  return val;
};

export const isValidCoordinate = (lat, lng) => {
  if (lat === null || lat === undefined || lng === null || lng === undefined) return false;
  const pLat = parseSingleCoordinate(lat);
  const pLng = parseSingleCoordinate(lng);
  if (isNaN(pLat) || isNaN(pLng)) return false;
  // Exclude (0, 0) Null Island and ensure valid global bounds
  if (pLat === 0 && pLng === 0) return false;
  return pLat >= -90 && pLat <= 90 && pLng >= -180 && pLng <= 180;
};

/**
 * Geocode a street address using OpenStreetMap Nominatim service.
 * Used exclusively for PRIORITY 2 when database coordinates are missing.
 * Cached in-memory to prevent repeated network requests.
 */
export const geocodeAddress = async (address) => {
  if (!address || typeof address !== 'string' || address.trim().length < 4) {
    return null;
  }

  const cleanAddress = address.trim();
  const cacheKey = cleanAddress.toLowerCase();

  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey);
  }

  try {
    // Append Coimbatore, Tamil Nadu context if not already present to ensure high accuracy
    let searchQuery = cleanAddress;
    if (!/coimbatore|tamil nadu/i.test(searchQuery)) {
      searchQuery = `${cleanAddress}, Coimbatore, Tamil Nadu, India`;
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`;
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'CoimbatorePoliceAdminApp/1.0',
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        const item = data[0];
        const lat = parseFloat(item.lat);
        const lon = parseFloat(item.lon);
        if (isValidCoordinate(lat, lon)) {
          const result = { latitude: lat, longitude: lon, displayName: item.display_name };
          geocodeCache.set(cacheKey, result);
          return result;
        }
      }
    }
  } catch (err) {
    console.warn('[GEOCODE LOOKUP ERROR]:', err?.message || err);
  }

  return null;
};

/**
 * Centralized Location Resolver implementing the 3-tier priority rule:
 * PRIORITY 1: Stored database coordinates if valid (Exact DB match, no geocoding)
 * PRIORITY 2: Geocode complete address if coordinates are missing
 * PRIORITY 3: Return coordinates unavailable (DO NOT invent or guess coordinates)
 */
export const resolveRecordLocation = async (record) => {
  if (!record) {
    return {
      hasCoordinates: false,
      latitude: null,
      longitude: null,
      address: 'Address unavailable',
      source: 'UNAVAILABLE',
    };
  }

  // Extract address string from common service schema fields
  const address =
    record.houseAddress ||
    record.house_address ||
    record.address ||
    record.current_location ||
    record.incident_location ||
    record.location ||
    '';

  // PRIORITY 1: Check existing database coordinates or gpsCoords string
  let rawLat = record.latitude !== undefined ? record.latitude : record.lat;
  let rawLng = record.longitude !== undefined ? record.longitude : record.lng;

  const rawCoordsStr = record.gpsCoords || record.gps_coords || record.coordinates;
  if ((rawLat === undefined || rawLat === null) && rawCoordsStr && typeof rawCoordsStr === 'string' && rawCoordsStr.includes(',')) {
    const parts = rawCoordsStr.split(',');
    rawLat = parts[0].trim();
    rawLng = parts[1].trim();
  }

  if (isValidCoordinate(rawLat, rawLng)) {
    return {
      hasCoordinates: true,
      latitude: parseSingleCoordinate(rawLat),
      longitude: parseSingleCoordinate(rawLng),
      address: address || 'Coimbatore Jurisdiction',
      source: 'DB',
    };
  }

  // PRIORITY 2: If coordinates are missing, attempt geocoding
  if (address && address.trim().length > 3) {
    const geocoded = await geocodeAddress(address);
    if (geocoded && isValidCoordinate(geocoded.latitude, geocoded.longitude)) {
      return {
        hasCoordinates: true,
        latitude: geocoded.latitude,
        longitude: geocoded.longitude,
        address,
        source: 'GEOCODED',
      };
    }
  }

  // PRIORITY 3: Neither valid coordinates nor geocoding succeeded
  return {
    hasCoordinates: false,
    latitude: null,
    longitude: null,
    address: address || 'No address provided',
    source: 'UNAVAILABLE',
  };
};

/**
 * Open coordinate in native device navigation app (Google Maps on Android, Apple Maps on iOS)
 */
export const openInExternalMaps = (latitude, longitude, label = 'Location') => {
  if (!isValidCoordinate(latitude, longitude)) return;
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  const encodedLabel = encodeURIComponent(label);

  const url = Platform.select({
    ios: `maps:0,0?q=${encodedLabel}@${lat},${lng}`,
    android: `geo:${lat},${lng}?q=${lat},${lng}(${encodedLabel})`,
    default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
  });

  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        return Linking.openURL(url);
      }
      return Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
    })
    .catch((err) => console.warn('[MAPS LINK ERROR]:', err?.message || err));
};

/**
 * Tile Math: Converts latitude and longitude to OpenStreetMap slippy tile numbers (X, Y)
 * at the given zoom level.
 */
export const latLngToTileXY = (lat, lng, zoom) => {
  const n = Math.pow(2, zoom);
  const x = Math.floor(((lng + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return { x, y };
};

/**
 * Tile Math: Computes fractional sub-tile pixel offset (0..255) for accurate marker pin placement.
 */
export const latLngToSubTilePixel = (lat, lng, zoom, tileSize = 256) => {
  const n = Math.pow(2, zoom);
  const exactX = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const exactY =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;

  const tileX = Math.floor(exactX);
  const tileY = Math.floor(exactY);

  const pixelX = Math.round((exactX - tileX) * tileSize);
  const pixelY = Math.round((exactY - tileY) * tileSize);

  return { tileX, tileY, pixelX, pixelY };
};
