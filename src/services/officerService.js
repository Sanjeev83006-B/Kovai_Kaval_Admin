import { apiGet, apiPost, apiPatch, apiDelete } from './apiClient';

/**
 * Police Officer Service
 * Synchronizes officer directory, stations, and profile states with Central PostgreSQL Backend.
 */

export const fetchStations = async () => {
  try {
    const res = await apiGet('/stations');
    if (res && res.data) {
      return res.data;
    }
  } catch (err) {
    console.warn('[STATIONS FETCH ERROR]:', err.message);
  }
  return [];
};

export const fetchOfficers = async () => {
  try {
    const res = await apiGet('/officers');
    if (res && res.data) {
      return res.data.map((o) => ({
        id: String(o.id),
        fullName: o.full_name,
        policeId: o.police_id,
        contactNumber: o.contact_number,
        rank: o.rank,
        stationId: o.station_id,
        station: o.station_name || 'Central Police Station',
        appAccess: o.app_access || 'ACTIVE',
      }));
    }
  } catch (err) {
    console.warn('[OFFICERS FETCH ERROR]:', err.message);
  }
  return [];
};

export const addOfficer = async (officerData) => {
  try {
    let resolvedStationId = officerData.stationId;

    if (!resolvedStationId && officerData.station) {
      const stations = await fetchStations();
      const match = stations.find(
        (s) =>
          s.station_name.toLowerCase().includes(officerData.station.toLowerCase()) ||
          s.station_code.toLowerCase().includes(officerData.station.toLowerCase())
      );
      if (match) {
        resolvedStationId = match.id;
      }
    }

    const res = await apiPost('/officers', {
      fullName: officerData.fullName,
      policeId: officerData.policeId,
      contactNumber: officerData.contactNumber,
      rank: officerData.rank,
      stationId: resolvedStationId || 1,
      createAppAccess: !!officerData.createAppAccess,
    });

    return {
      success: true,
      officer: {
        id: String(res.data.id),
        fullName: res.data.full_name,
        policeId: res.data.police_id,
        contactNumber: res.data.contact_number,
        rank: res.data.rank,
        stationId: res.data.station_id,
        station: officerData.station || 'Coimbatore Police Station',
        appAccess: res.data.app_access,
      },
    };
  } catch (err) {
    throw new Error(err.message || 'Failed to enroll officer.');
  }
};

export const updateOfficer = async (officerId, updatedData) => {
  try {
    const res = await apiPatch(`/officers/${officerId}`, {
      fullName: updatedData.fullName,
      contactNumber: updatedData.contactNumber,
      rank: updatedData.rank,
      stationId: updatedData.stationId,
      appAccess: updatedData.appAccess,
    });
    return { success: true, officer: res.data };
  } catch (err) {
    throw new Error(err.message || 'Failed to update officer profile.');
  }
};

export const toggleAppAccess = async (officerId, newStatus) => {
  try {
    await apiPatch(`/officers/${officerId}/app-access`, {
      appAccess: newStatus,
    });
    return { success: true };
  } catch (err) {
    throw new Error(err.message || 'Failed to update officer access.');
  }
};

export const deleteOfficer = async (officerId) => {
  try {
    await apiDelete(`/officers/${officerId}`);
    return { success: true };
  } catch (err) {
    throw new Error(err.message || 'Failed to delete officer.');
  }
};

export const fetchPoliceStations = fetchStations;

