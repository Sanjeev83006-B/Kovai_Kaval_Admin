import { apiGet, apiPost, apiPatch } from './apiClient';

export const WOMEN_SAFETY_STATUSES = [
  'ALL',
  'Active / Alert',
  'Dispatched',
  'Officer En Route',
  'On Scene / Safe Escort',
  'Assistance Provided / Resolved',
  'Closed',
];

export const REQUEST_TYPES = ['ALL', 'Immediate', 'Normal'];

export const LIVING_TYPES = [
  'ALL',
  'Living Alone',
  'With Roommates / Working Women Hostel',
  'With Family / Parents',
  'With Spouse / Children',
  'PG Accommodation',
];

export const POLICE_UNITS_LIST = [
  'All-Women Police Station (AWPS) Central',
  'All-Women Police Station (AWPS) West - RS Puram',
  'All-Women Police Station (AWPS) East - Singanallur',
  'Amma Patrol Pink Cruiser #01 (Peelamedu Beat)',
  'Amma Patrol Pink Cruiser #02 (Gandhipuram Beat)',
  'Amma Patrol Pink Cruiser #04 (RS Puram / Race Course)',
  'Coimbatore PCR Flying Squad #08',
  'Fast Response Interceptor Unit #03',
  'Local Station Beat Patrol',
];

let listeners = [];
let womenSafetyState = [];

const notifyListeners = () => {
  listeners.forEach((fn) => {
    try {
      fn([...womenSafetyState]);
    } catch (e) {
      console.warn('Error in women safety listener:', e);
    }
  });
};

export const subscribeToWomenSafetyRequests = (callback) => {
  listeners.push(callback);
  if (womenSafetyState.length > 0) {
    callback([...womenSafetyState]);
  } else {
    fetchWomenSafetyRequests().then((d) => callback(d)).catch(() => {});
  }
  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
  };
};

export const subscribeToWomenSafetyUpdates = subscribeToWomenSafetyRequests;

const formatWomenSafetyRow = (row) => ({
  id: String(row.id),
  requestId: row.token || `WS-${row.id}`,
  name: row.citizen_name || 'Citizen',
  phoneNumber: row.phone || 'N/A',
  age: row.age || 24,
  address: row.address || 'Saravanampatti, Coimbatore',
  livingType: row.living_type || 'Living with Roommates',
  requestType: row.emergency_priority === 'HIGH' || row.emergency_priority === 'IMMEDIATE' ? 'Immediate' : 'Normal',
  threatSummary: row.remarks || 'Women safety assistance requested.',
  latitude: parseFloat(row.latitude) || 11.0792,
  longitude: parseFloat(row.longitude) || 76.9998,
  liveLocation: {
    address: row.live_location || row.address || 'Coimbatore',
    landmark: 'Near CHIL SEZ Gate 2',
    coordinates: {
      latitude: parseFloat(row.latitude) || 11.0792,
      longitude: parseFloat(row.longitude) || 76.9998,
    },
    mapX: 52,
    mapY: 48,
    lastUpdated: 'Live GPS Synced',
    batteryLevel: '88%',
    speed: 'Stationary',
    accuracy: '±3m',
  },
  requestTime: row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
  assignedOfficer: row.assigned_officer_id ? {
    id: String(row.assigned_officer_id),
    name: row.officer_name || 'Pink Patrol Officer',
    policeId: row.officer_police_id || 'CBE-PO-3304',
    contactNumber: row.officer_phone || '+91 91234 56789',
    phone: row.officer_phone || '+91 91234 56789',
    unit: 'Pink Patrol Hawk-01',
    patrolVehicle: 'Pink Patrol Hawk-01',
    station: row.station_name || 'Coimbatore City Police',
    rank: 'Head Constable',
  } : null,
  currentStatus: row.status === 'OFFICER_ASSIGNED' ? 'Officer En Route' :
                row.status === 'RESOLVED' ? 'Assistance Provided / Resolved' :
                row.status === 'CLOSED' ? 'Closed' : 'Active / Alert',
  emergencyContacts: [
    { id: 'ec-1', name: 'Emergency Contact', relation: 'Family', phone: '+91 98401 99887' }
  ],
  routeDetails: {
    isTransit: true,
    startPoint: 'Saravanampatti Tech Park',
    destination: 'Green Meadows Apartment',
    mode: 'Auto Rickshaw',
  },
  responseHistory: [
    {
      id: 'hist-1',
      title: 'Alert Received in Central Database',
      details: row.remarks || 'Request lodged via Kovai Kaval mobile ecosystem.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      unit: 'Command Control Center',
      officer: 'Duty Officer',
    },
  ],
});

export const fetchWomenSafetyRequests = async () => {
  try {
    const res = await apiGet('/women-safety');
    if (res && res.data) {
      womenSafetyState = res.data.map(formatWomenSafetyRow);
      notifyListeners();
      return [...womenSafetyState];
    }
  } catch (err) {
    console.warn('[WOMEN SAFETY FETCH ERROR]:', err.message);
  }
  return [...womenSafetyState];
};

export const fetchWomenSafetyRequestById = async (id) => {
  try {
    const res = await apiGet(`/women-safety/${id}`);
    if (res && res.data) {
      return formatWomenSafetyRow(res.data);
    }
  } catch (err) {
    console.warn('[WOMEN SAFETY GET BY ID ERROR]:', err.message);
  }
  return womenSafetyState.find((w) => w.id === String(id) || w.requestId === id) || null;
};

export const updateWomenSafetyStatus = async (id, newStatus, reason = '') => {
  await apiPatch(`/women-safety/${id}/status`, {
    status: newStatus,
    remarks: reason,
  });
  await fetchWomenSafetyRequests();
  return fetchWomenSafetyRequestById(id);
};

export const forwardToPoliceUnit = async (id, unitNameOrData, officerName = 'Assigned Officer') => {
  const stationId = (typeof unitNameOrData === 'object' && unitNameOrData.stationId) ? unitNameOrData.stationId : 5;
  const officerId = (typeof unitNameOrData === 'object' && unitNameOrData.officerId) ? unitNameOrData.officerId : 3;
  const unitName = (typeof unitNameOrData === 'string') ? unitNameOrData : (unitNameOrData.unitName || 'Police Unit');
  await apiPost(`/women-safety/${id}/assign`, {
    stationId,
    officerId,
    remarks: `Forwarded to ${unitName} (${officerName})`,
  });
  await fetchWomenSafetyRequests();
  return fetchWomenSafetyRequestById(id);
};

export const assignWomenSafetyOfficer = async (id, officerData) => {
  await apiPost(`/women-safety/${id}/assign`, {
    stationId: officerData?.stationId || 5,
    officerId: officerData?.id || 3,
    remarks: `Pink Patrol Officer assigned: ${officerData?.name || 'Officer'}`,
  });
  await fetchWomenSafetyRequests();
  return fetchWomenSafetyRequestById(id);
};

export const forwardRequestToUnit = forwardToPoliceUnit;

export const updateLiveLocation = async (id, locationData) => {
  return fetchWomenSafetyRequestById(id);
};

export const logResponseHistory = async (id, historyEntry) => {
  return fetchWomenSafetyRequestById(id);
};

export const createWomenSafetyRequest = async (requestData) => {
  const res = await apiPost('/women-safety', {
    citizenName: requestData.name,
    phone: requestData.phoneNumber,
    age: requestData.age,
    address: requestData.address,
    livingType: requestData.livingType,
    assistanceType: requestData.requestType || 'Pink Patrol – Night',
    assistanceOption: requestData.requestType || 'Pink Patrol – Night',
    emergencyPriority: requestData.requestType === 'Immediate' ? 'IMMEDIATE' : 'NORMAL',
    remarks: requestData.threatSummary,
  });
  await fetchWomenSafetyRequests();
  return res.data;
};

export const getWomenSafetyStats = () => {
  const total = womenSafetyState.length;
  const immediate = womenSafetyState.filter((r) => r.requestType === 'Immediate').length;
  const normal = total - immediate;
  const activeAlerts = womenSafetyState.filter((r) => r.currentStatus.includes('Active') || r.currentStatus.includes('En Route')).length;
  const enRouteOrOnScene = womenSafetyState.filter((r) => r.currentStatus.includes('En Route') || r.currentStatus.includes('On Scene')).length;
  const resolved = womenSafetyState.filter((r) => r.currentStatus.includes('Resolved')).length;

  return { total, immediate, normal, activeAlerts, enRouteOrOnScene, resolved };
};
