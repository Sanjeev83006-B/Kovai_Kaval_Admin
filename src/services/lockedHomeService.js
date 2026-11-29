import { apiGet, apiPost, apiPatch } from './apiClient';

/**
 * Locked Home Surveillance Service
 * Connects directly to Central PostgreSQL Backend (/api/v1/locked-homes)
 */

let listeners = [];
let cachedLockedHomes = [];
let pollInterval = null;

const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener([...cachedLockedHomes]);
    } catch (e) {
      console.warn('Error in locked home subscriber:', e);
    }
  });
};

export const subscribeToLockedHomes = (listener) => {
  listeners.push(listener);
  // Immediate invocation with current data
  if (cachedLockedHomes.length > 0) {
    listener([...cachedLockedHomes]);
  }
  getLockedHomes().then((data) => listener(data)).catch(() => {});

  // Live polling every 4 seconds so newly submitted LHMS requests appear automatically
  if (!pollInterval) {
    pollInterval = setInterval(() => {
      getLockedHomes().catch(() => {});
    }, 4000);
  }

  return () => {
    listeners = listeners.filter((l) => l !== listener);
    if (listeners.length === 0 && pollInterval) {
      clearInterval(pollInterval);
      pollInterval = null;
    }
  };
};

/**
 * Format DB row to expected frontend object structure
 */
const formatRow = (row) => ({
  id: String(row.id),
  token: row.token || '',
  citizenName: row.citizen_name || 'Citizen User',
  contactNumber: row.contact_number || '',
  houseAddress: row.house_address || '',
  doorNo: row.door_no || '',
  buildingName: row.building_name || '',
  locality: row.locality || '',
  landmark: row.landmark || '',
  jurisdictionStation: row.station_name || 'Coimbatore City Police',
  travelPurpose: row.travel_purpose || 'Vacation / Outstation',
  travelLocation: row.travel_location || 'Out of Station',
  fromDate: row.from_date ? String(row.from_date).slice(0, 10) : '',
  fromTime: row.from_time || '06:00 AM',
  endDate: row.end_date ? String(row.end_date).slice(0, 10) : '',
  endTime: row.end_time || '08:00 PM',
  currentStatus: (row.status || 'SUBMITTED').replace(/_/g, ' '),
  citizenReturned: !!row.citizen_returned,
  returnedAt: row.returned_at,
  submissionDate: row.created_at ? new Date(row.created_at).toLocaleString() : '',
  cctvActive: !!row.cctv_active,
  cctvDetails: row.cctv_details || 'No CCTV details',
  exteriorDoorsLocked: row.exterior_doors_locked !== false,
  keyHolderContact: row.key_holder_contact || null,
  latitude: (row.latitude !== null && row.latitude !== undefined && !isNaN(parseFloat(row.latitude))) ? parseFloat(row.latitude) : null,
  longitude: (row.longitude !== null && row.longitude !== undefined && !isNaN(parseFloat(row.longitude))) ? parseFloat(row.longitude) : null,
  assignedOfficer: row.assigned_officer_id ? {
    id: String(row.assigned_officer_id),
    name: row.officer_name || 'Assigned Officer',
    rank: row.officer_rank || 'Head Constable',
    policeId: row.officer_police_id || 'CBE-PO',
    phone: row.officer_phone || '+91 94441 00000',
    station: row.station_name || 'Local Police Station',
    beatUnit: row.officer_beat || 'Beat Unit',
  } : null,
  remarks: row.remarks ? [
    {
      id: 'rem-1',
      officerName: 'Control Room',
      rank: 'Admin Desk',
      text: row.remarks,
      timestamp: new Date().toLocaleTimeString(),
    }
  ] : [],
  patrolLogs: [],
});

export const getLockedHomes = async () => {
  try {
    const res = await apiGet('/locked-homes');
    if (res && res.data) {
      cachedLockedHomes = res.data.map(formatRow);
      notifyListeners();
      return [...cachedLockedHomes];
    }
  } catch (err) {
    console.warn('[LOCKED HOMES FETCH ERROR]:', err.message);
  }
  return [...cachedLockedHomes];
};

export const getLockedHomeById = async (id) => {
  try {
    const res = await apiGet(`/locked-homes/${id}`);
    if (res && res.data) {
      const formatted = formatRow(res.data);
      if (res.data.patrolLogs) {
        formatted.patrolLogs = res.data.patrolLogs.map((pl) => ({
          id: String(pl.id),
          date: pl.log_date ? pl.log_date.slice(0, 10) : '',
          time: pl.log_time,
          officerName: pl.officer_name || 'Patrol Unit',
          status: pl.status,
          notes: pl.notes,
        }));
      }
      if (res.data.statusHistory) {
        formatted.statusHistory = res.data.statusHistory;
      }
      return formatted;
    }
  } catch (err) {
    console.warn('[GET LOCKED HOME BY ID ERROR]:', err.message);
  }
  return cachedLockedHomes.find((h) => h.id === String(id)) || null;
};

export const submitLockedHomeRequest = async (requestData) => {
  const payload = {
    citizenName: requestData.citizenName,
    contactNumber: requestData.contactNumber,
    houseAddress: requestData.houseAddress,
    doorNo: requestData.doorNo,
    buildingName: requestData.buildingName,
    locality: requestData.locality,
    landmark: requestData.landmark,
    latitude: requestData.latitude,
    longitude: requestData.longitude,
    travelPurpose: requestData.travelPurpose,
    travelLocation: requestData.travelLocation,
    fromDate: requestData.fromDate,
    fromTime: requestData.fromTime,
    endDate: requestData.endDate,
    endTime: requestData.endTime,
    cctvActive: requestData.cctvActive,
    cctvDetails: requestData.cctvDetails,
    exteriorDoorsLocked: requestData.exteriorDoorsLocked,
    keyHolderContact: requestData.keyHolderContact,
    remarks: requestData.remarks,
  };

  const res = await apiPost('/locked-homes', payload);
  await getLockedHomes(); // Refresh from DB
  return { success: true, record: res.data };
};

export const updateLockedHomeStatus = async (id, newStatus, remarkText = '') => {
  await apiPatch(`/locked-homes/${id}/status`, {
    status: newStatus,
    remarks: remarkText,
  });
  await getLockedHomes();
  return { success: true };
};

export const toggleCitizenReturned = async (id, hasReturned) => {
  const status = hasReturned ? 'CITIZEN_RETURNED' : 'SURVEILLANCE_ACTIVE';
  await apiPatch(`/locked-homes/${id}/status`, {
    status,
    citizenReturned: hasReturned,
    remarks: hasReturned ? 'Citizen confirmed safe return home.' : 'Citizen departure reconfirmed.',
  });
  await getLockedHomes();
  return { success: true };
};

export const assignLockedHomeOfficer = async (id, officerData) => {
  await apiPost(`/locked-homes/${id}/assign`, {
    stationId: officerData.stationId || officerData.station_id || 1,
    officerId: officerData.id || officerData.officer_id || 1,
    remarks: `Assigned to ${officerData.name || 'Beat Officer'} (${officerData.rank || 'Head Constable'}).`,
  });
  await getLockedHomes();
  return { success: true };
};

export const recordPatrolLog = async (id, logDetails) => {
  await apiPost(`/locked-homes/${id}/patrol-logs`, {
    logDate: logDetails.date,
    logTime: logDetails.time,
    status: logDetails.status,
    notes: logDetails.notes,
    qrScanned: true,
  });
  await getLockedHomes();
  return { success: true };
};

export const getLockedHomeStats = () => {
  const total = cachedLockedHomes.length;
  const activeSurveillance = cachedLockedHomes.filter((i) => i.currentStatus.includes('Surveillance Active')).length;
  const assigned = cachedLockedHomes.filter((i) => i.currentStatus.includes('Assigned')).length;
  const verified = cachedLockedHomes.filter((i) => i.currentStatus.includes('Verified')).length;
  const submitted = cachedLockedHomes.filter((i) => i.currentStatus.includes('Submitted')).length;
  const returned = cachedLockedHomes.filter((i) => i.citizenReturned || i.currentStatus.includes('Returned')).length;
  const closed = cachedLockedHomes.filter((i) => i.currentStatus.includes('Closed')).length;

  return { total, activeSurveillance, assigned, verified, submitted, returned, closed };
};

export const addLockedHomeRemark = async (id, remarkText, officerName = 'Admin Desk') => {
  try {
    await apiPatch(`/locked-homes/${id}/status`, {
      remarks: remarkText,
    });
  } catch (e) {
    console.warn('[ADD REMARK LOCKED HOME WARNING]:', e.message);
  }
  const index = cachedLockedHomes.findIndex((h) => h.id === String(id));
  if (index !== -1) {
    if (!cachedLockedHomes[index].remarks) cachedLockedHomes[index].remarks = [];
    cachedLockedHomes[index].remarks.push({
      id: 'rem-' + Date.now(),
      officerName,
      rank: 'Duty Admin',
      text: remarkText,
      timestamp: new Date().toLocaleTimeString(),
    });
    notifyListeners();
  }
  return { success: true };
};

export const LOCKED_HOME_STATUSES = [
  'Submitted',
  'Verified',
  'Officer Assigned',
  'Surveillance Active',
  'Citizen Returned',
  'Closed',
];

export const fetchLockedHomes = getLockedHomes;
export const subscribeToLockedHomeUpdates = subscribeToLockedHomes;

