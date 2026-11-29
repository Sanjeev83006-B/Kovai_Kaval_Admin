/**
 * Police Cases Geo-Location Service (Coimbatore City)
 * Connected directly to Central PostgreSQL Backend (/api/v1/dashboard/map-cases)
 */

import { apiGet } from './apiClient';

export const COIMBATORE_HQ = {
  name: 'Coimbatore Police Commissionerate HQ',
  area: 'Old Post Office Rd, Gopalapuram',
  lat: 11.0016,
  lng: 76.9625,
};

export const getGeoCases = async () => {
  try {
    const res = await apiGet('/dashboard/map-cases');
    if (res && res.data && res.data.length > 0) {
      return res.data;
    }
  } catch (err) {
    console.warn('[MAP CASES FETCH ERROR]:', err.message);
  }
  return [];
};
