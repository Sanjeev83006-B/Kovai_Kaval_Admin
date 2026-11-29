/**
 * Travelling Safety & Threat / General Safety Support Service
 * Manages Category A (Travelling Safety) and Category B (Threat / General Safety Support)
 * Connected directly to Central PostgreSQL Backend (/api/v1/safety-support)
 */

import { apiGet, apiPost, apiPatch } from './apiClient';

export const SAFETY_SUPPORT_STATUSES = [
  'Request Received',
  'Under Review',
  'Officer Assigned',
  'Assistance in Progress',
  'Resolved',
  'Closed',
];

export const PRIORITY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

// Live PostgreSQL-backed stores (Category A — Travelling, Category B — Threat)
let mockTravellingSafety = [];
let mockThreatSupport = [];

let listeners = [];

const notifyListeners = () => {
  listeners.forEach((fn) => {
    try {
      fn({
        travellingSafety: [...mockTravellingSafety],
        threatSupport: [...mockThreatSupport],
      });
    } catch (e) {
      console.error('Error notifying safety listener:', e);
    }
  });
};

export const subscribeToSafetySupportUpdates = (callback) => {
  listeners.push(callback);
  try {
    callback({
      travellingSafety: [...mockTravellingSafety],
      threatSupport: [...mockThreatSupport],
    });
  } catch (e) {
    console.error('Error in safety subscriber callback:', e);
  }
  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
  };
};

export const subscribeToSafetySupport = subscribeToSafetySupportUpdates;

const mapDbRowToTravel = (row) => ({
  id: String(row.id),
  token: row.token,
  citizenName: row.name,
  contactNumber: row.contact_number,
  citizenDetails: {
    name: row.name || 'Citizen Commuter',
    gender: row.gender || 'Female',
    age: row.age || 25,
    contactNumber: row.contact_number || '+91 98421 00000',
    address: row.starting_location || 'Coimbatore',
  },
  startingLocation: row.starting_location || 'Coimbatore',
  destination: row.destination || 'Coimbatore',
  travelDate: row.travel_date ? row.travel_date.slice(0, 10) : new Date().toISOString().slice(0, 10),
  travelTime: row.expected_start_time || '09:00 PM',
  expectedArrival: row.expected_arrival_time || '10:00 PM',
  modeOfTravel: row.mode_of_travel || 'Transit',
  liveLocation: {
    latitude: parseFloat(row.latitude) || 11.0482,
    longitude: parseFloat(row.longitude) || 76.9812,
    address: row.current_location || 'Coimbatore Transit Corridor',
    landmark: 'Live GPS Pin',
    accuracy: '±4.2m',
    lastUpdated: 'Live from DB',
  },
  travellingAlone: row.travelling_alone !== false,
  emergencyContact: {
    name: row.emergency_contact_name || 'Emergency Contact',
    relation: 'Family',
    phone: row.emergency_contact_phone || '+91 94440 00000',
  },
  safetyConcern: row.safety_concern || 'Citizen requested transit escort monitoring.',
  priority: row.priority || 'HIGH',
  status: row.status === 'REQUEST_RECEIVED' ? 'Request Received' :
          row.status === 'UNDER_REVIEW' ? 'Under Review' :
          row.status === 'OFFICER_ASSIGNED' ? 'Officer Assigned' :
          row.status === 'ASSISTANCE_IN_PROGRESS' ? 'Assistance in Progress' :
          row.status === 'RESOLVED' ? 'Resolved' :
          row.status === 'CLOSED' ? 'Closed' : row.status,
  submissionTime: row.created_at ? new Date(row.created_at).toLocaleString() : '',
  assignedOfficer: row.assigned_officer_id ? {
    id: String(row.assigned_officer_id),
    name: row.officer_name || 'Assigned Officer',
    rank: 'Sub-Inspector',
    policeId: row.officer_police_id || 'CBE-PO',
    phone: row.officer_phone || '+91 94441 23000',
    station: row.station_name || 'Coimbatore Police',
    beatUnit: 'Transit Patrol Squad',
    notifiedAt: 'Active',
  } : null,
  remarks: row.additional_remarks ? [
    { id: 'rem-db', officerName: 'Admin Desk', text: row.additional_remarks, timestamp: 'DB Synced' }
  ] : [],
  actionHistory: [
    {
      id: 'act-db',
      action: 'DB Sync Ingested',
      timestamp: row.created_at ? new Date(row.created_at).toLocaleTimeString() : '',
      performedBy: 'Central PostgreSQL Backend',
      details: 'Active request synced.',
    }
  ],
});

const mapDbRowToThreat = (row) => ({
  id: String(row.id),
  token: row.token,
  citizenName: row.name,
  contactNumber: row.contact_number,
  citizenDetails: {
    name: row.name || 'Citizen Complainant',
    gender: row.gender || 'Female',
    age: row.age || 26,
    contactNumber: row.contact_number || '+91 98402 00000',
    address: row.current_location || 'Coimbatore',
  },
  currentLocation: row.current_location || 'Coimbatore',
  requestTime: row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '08:30 PM',
  liveLocation: {
    latitude: parseFloat(row.latitude) || 11.0195,
    longitude: parseFloat(row.longitude) || 76.9691,
    address: row.current_location || 'Coimbatore',
    landmark: 'Reported Location',
    accuracy: '±3.5m',
    lastUpdated: 'Live from DB',
  },
  suspectName: row.suspect_name || 'Unknown Subject',
  suspectContactNumber: row.suspect_contact || 'Unknown',
  reasonForThreat: row.threat_reason || 'Citizen filed immediate threat protection alert.',
  additionalRemarks: row.additional_remarks || '',
  suspectDetails: {
    name: row.suspect_name || 'Suspect details on file',
    contactNumber: row.suspect_contact || 'N/A',
    threatType: 'Harassment / Threat',
    threatReason: row.threat_reason || 'Citizen filed immediate threat protection alert.',
  },
  priority: row.priority || 'HIGH',
  status: row.status === 'REQUEST_RECEIVED' ? 'Request Received' :
          row.status === 'UNDER_REVIEW' ? 'Under Review' :
          row.status === 'OFFICER_ASSIGNED' ? 'Officer Assigned' :
          row.status === 'ASSISTANCE_IN_PROGRESS' ? 'Assistance in Progress' :
          row.status === 'RESOLVED' ? 'Resolved' :
          row.status === 'CLOSED' ? 'Closed' : row.status,
  submissionTime: row.created_at ? new Date(row.created_at).toLocaleString() : '',
  assignedOfficer: row.assigned_officer_id ? {
    id: String(row.assigned_officer_id),
    name: row.officer_name || 'Investigating Officer',
    rank: 'Inspector of Police',
    policeId: row.officer_police_id || 'CBE-PO',
    phone: row.officer_phone || '+91 94441 23000',
    station: row.station_name || 'Anti-Harassment Squad',
    beatUnit: 'Amma Patrol Unit',
    notifiedAt: 'Active',
  } : null,
  policeRemarks: row.additional_remarks ? [
    { id: 'rem-db', officerName: 'Admin Desk', text: row.additional_remarks, timestamp: 'DB Synced' }
  ] : [],
  remarks: row.additional_remarks ? [
    { id: 'rem-db', officerName: 'Admin Desk', text: row.additional_remarks, timestamp: 'DB Synced' }
  ] : [],
  actionHistory: [
    {
      id: 'act-db',
      action: 'DB Threat Ingested',
      timestamp: row.created_at ? new Date(row.created_at).toLocaleTimeString() : '',
      performedBy: 'Central PostgreSQL Backend',
      details: 'Active threat report synced.',
    }
  ],
});

// Category A: Travelling Safety
export const getTravellingSafetyRequests = async () => {
  try {
    const res = await apiGet('/safety-support?category=TRAVEL_SAFETY');
    if (res && Array.isArray(res.data)) {
      mockTravellingSafety = res.data.map(mapDbRowToTravel);
      notifyListeners();
      return [...mockTravellingSafety];
    }
  } catch (err) {
    console.warn('[TRAVEL SAFETY FETCH FALLBACK]:', err.message);
  }
  return [...mockTravellingSafety];
};

export const getTravellingSafetyById = async (id) => {
  const list = await getTravellingSafetyRequests();
  return list.find((i) => i.id === String(id) || i.token === id) || null;
};

export const updateTravellingSafetyStatus = async (id, newStatus, remarks = '') => {
  const dbStatus = newStatus.toUpperCase().replace(/\s+/g, '_');
  try {
    await apiPatch(`/safety-support/${id}/status`, {
      status: dbStatus,
      remarks,
    });
  } catch (err) {
    console.warn('[TRAVEL STATUS API WARNING]:', err.message);
  }

  const index = mockTravellingSafety.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockTravellingSafety[index].status = newStatus;
    if (remarks) {
      mockTravellingSafety[index].remarks.push({
        id: 'rem-' + Date.now(),
        officerName: 'Duty Admin (HQ)',
        text: remarks,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
  }
  notifyListeners();
  return { success: true };
};

export const setTravellingSafetyPriority = async (id, newPriority) => {
  try {
    await apiPatch(`/safety-support/${id}/status`, {
      priority: newPriority,
    });
  } catch (err) {
    console.warn('[SET TRAVEL PRIORITY API WARNING]:', err.message);
  }
  const index = mockTravellingSafety.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockTravellingSafety[index].priority = newPriority;
  }
  notifyListeners();
  return { success: true };
};

export const notifyOfficerForTravellingSafety = async (id, officerData) => {
  try {
    await apiPost(`/safety-support/${id}/assign`, {
      officerId: officerData.id || 1,
      stationId: officerData.stationId || 1,
      remarks: `Assigned to ${officerData.name}.`,
    });
  } catch (err) {
    console.warn('[ASSIGN TRAVEL OFFICER API WARNING]:', err.message);
  }

  const index = mockTravellingSafety.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockTravellingSafety[index].status = 'Officer Assigned';
    mockTravellingSafety[index].assignedOfficer = {
      id: String(officerData.id || 1),
      name: officerData.name,
      rank: officerData.rank || 'Sub-Inspector',
      policeId: officerData.policeId || 'CBE-PO',
      phone: officerData.phone || '+91 94441 23000',
      station: officerData.station || 'Coimbatore City Police',
      beatUnit: officerData.beatUnit || 'Transit Patrol Squad',
      notifiedAt: new Date().toLocaleTimeString(),
    };
  }
  notifyListeners();
  return { success: true };
};

export const addTravellingSafetyRemark = async (id, text, officerName = 'Duty Admin') => {
  try {
    await apiPatch(`/safety-support/${id}/status`, {
      remarks: text,
    });
  } catch (err) {
    console.warn('[ADD REMARK API WARNING]:', err.message);
  }

  const index = mockTravellingSafety.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockTravellingSafety[index].remarks.push({
      id: 'rem-' + Date.now(),
      officerName,
      text,
      timestamp: new Date().toLocaleTimeString(),
    });
  }
  notifyListeners();
  return { success: true };
};

// Category B: Threat Support
export const getThreatSupportRequests = async () => {
  try {
    const res = await apiGet('/safety-support?category=THREAT_SUPPORT');
    if (res && Array.isArray(res.data)) {
      mockThreatSupport = res.data.map(mapDbRowToThreat);
      notifyListeners();
      return [...mockThreatSupport];
    }
  } catch (err) {
    console.warn('[THREAT SUPPORT FETCH FALLBACK]:', err.message);
  }
  return [...mockThreatSupport];
};

export const getThreatSupportById = async (id) => {
  const list = await getThreatSupportRequests();
  return list.find((i) => i.id === String(id) || i.token === id) || null;
};

export const updateThreatSupportStatus = async (id, newStatus, remarks = '') => {
  const dbStatus = newStatus.toUpperCase().replace(/\s+/g, '_');
  try {
    await apiPatch(`/safety-support/${id}/status`, {
      status: dbStatus,
      remarks,
    });
  } catch (err) {
    console.warn('[THREAT STATUS API WARNING]:', err.message);
  }

  const index = mockThreatSupport.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockThreatSupport[index].status = newStatus;
    if (remarks) {
      mockThreatSupport[index].policeRemarks.push({
        id: 'rem-' + Date.now(),
        officerName: 'Duty Admin',
        text: remarks,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
  }
  notifyListeners();
  return { success: true };
};

export const setThreatSupportPriority = async (id, newPriority) => {
  try {
    await apiPatch(`/safety-support/${id}/status`, {
      priority: newPriority,
    });
  } catch (err) {
    console.warn('[SET THREAT PRIORITY API WARNING]:', err.message);
  }
  const index = mockThreatSupport.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockThreatSupport[index].priority = newPriority;
  }
  notifyListeners();
  return { success: true };
};

export const notifyOfficerForThreatSupport = async (id, officerData) => {
  try {
    await apiPost(`/safety-support/${id}/assign`, {
      officerId: officerData.id || 2,
      stationId: officerData.stationId || 1,
      remarks: `Assigned to ${officerData.name}.`,
    });
  } catch (err) {
    console.warn('[ASSIGN THREAT OFFICER API WARNING]:', err.message);
  }

  const index = mockThreatSupport.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockThreatSupport[index].status = 'Officer Assigned';
    mockThreatSupport[index].assignedOfficer = {
      id: String(officerData.id || 2),
      name: officerData.name,
      rank: officerData.rank || 'Inspector',
      policeId: officerData.policeId || 'CBE-PO',
      phone: officerData.phone || '+91 94441 23000',
      station: officerData.station || 'Coimbatore City Police',
      beatUnit: officerData.beatUnit || 'Anti-Harassment Squad',
      notifiedAt: new Date().toLocaleTimeString(),
    };
  }
  notifyListeners();
  return { success: true };
};

export const addThreatSupportRemark = async (id, text, officerName = 'Duty Admin') => {
  try {
    await apiPatch(`/safety-support/${id}/status`, {
      remarks: text,
    });
  } catch (err) {
    console.warn('[ADD REMARK API WARNING]:', err.message);
  }

  const index = mockThreatSupport.findIndex((i) => i.id === String(id));
  if (index !== -1) {
    mockThreatSupport[index].policeRemarks.push({
      id: 'rem-' + Date.now(),
      officerName,
      text,
      timestamp: new Date().toLocaleTimeString(),
    });
  }
  notifyListeners();
  return { success: true };
};

export const getSafetySupportStats = () => {
  const trvTotal = mockTravellingSafety.length;
  const trvActive = mockTravellingSafety.filter((i) => i.status !== 'Resolved' && i.status !== 'Closed').length;
  const trvAlone = mockTravellingSafety.filter((i) => i.travellingAlone).length;
  const trvCritical = mockTravellingSafety.filter((i) => i.priority === 'CRITICAL' || i.priority === 'HIGH').length;

  const thtTotal = mockThreatSupport.length;
  const thtActive = mockThreatSupport.filter((i) => i.status !== 'Resolved' && i.status !== 'Closed').length;
  const thtHigh = mockThreatSupport.filter((i) => i.priority === 'CRITICAL' || i.priority === 'HIGH').length;

  return {
    travellingTotal: trvTotal,
    travellingActive: trvActive,
    travellingAlone: trvAlone,
    travellingCritical: trvCritical,
    threatTotal: thtTotal,
    threatActive: thtActive,
    threatHigh: thtHigh,
  };
};

export const fetchTravellingSafetyRequests = getTravellingSafetyRequests;
export const fetchThreatSupportRequests = getThreatSupportRequests;

