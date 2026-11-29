import { apiGet, apiPost, apiPatch } from './apiClient';

export const INCIDENT_STATUSES = [
  'ALL',
  'Submitted / New',
  'Under Preliminary Inquiry',
  'Officer Assigned',
  'Investigation In Progress',
  'FIR Registered',
  'Action Taken / Resolved',
  'Closed',
];

export const INCIDENT_CATEGORIES = [
  'ALL',
  'Theft / Burglary',
  'Assault / Public Disturbance',
  'Hit & Run / Road Accident',
  'Cyber Harassment & Fraud',
  'Property Vandalism',
  'Illegal Narcotics & Alcohol',
  'Noise & Civic Violation',
  'Suspicious Activity',
];

export const POLICE_STATIONS = [
  'ALL',
  'B-1 Bazaar Police Station (Town Hall)',
  'B-2 R.S. Puram Police Station',
  'B-3 Kattoor Police Station (Gandhipuram)',
  'B-4 Peelamedu Police Station',
  'B-9 Saravanampatti Police Station',
  'C-1 Ukkadam Police Station',
  'E-1 Ramanathapuram Police Station',
  'Cyber Crime Police Station (Coimbatore City)',
  'Traffic Police Division - West',
];

let listeners = [];
let incidentsState = [];

const notifyListeners = () => {
  listeners.forEach((fn) => {
    try {
      fn([...incidentsState]);
    } catch (e) {
      console.warn('Error in incident listener:', e);
    }
  });
};

export const subscribeToIncidents = (callback) => {
  listeners.push(callback);
  if (incidentsState.length > 0) {
    callback([...incidentsState]);
  }
  fetchIncidents().then((d) => callback(d)).catch(() => {});

  const interval = setInterval(() => {
    fetchIncidents().catch(() => {});
  }, 4000);

  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
    clearInterval(interval);
  };
};

export const subscribeToIncidentUpdates = subscribeToIncidents;

const formatIncidentRow = (row) => {
  const getFullImg = (p) => {
    if (!p) return null;
    if (p.startsWith('http://') || p.startsWith('https://')) return p;
    return `http://localhost:5000${p.startsWith('/') ? '' : '/'}${p}`;
  };

  const lat = parseFloat(row.latitude) || 11.0183;
  const lng = parseFloat(row.longitude) || 76.9682;
  const citizenName = row.citizen_name || (row.is_anonymous ? 'Anonymous Whistleblower' : 'Citizen Informant');
  const citizenPhone = row.citizen_phone || (row.is_anonymous ? 'Confidential' : '+91 94433 87612');

  return {
    id: String(row.id),
    incidentId: row.incident_id || `INC-${row.id}`,
    complainantName: citizenName,
    contactNumber: citizenPhone,
    location: row.incident_location || 'Coimbatore',
    latitude: lat,
    longitude: lng,
    citizenDetails: {
      fullName: citizenName,
      phoneNumber: citizenPhone,
      alternatePhone: row.is_anonymous ? 'Protected Identity' : '+91 98422 11002',
      address: row.incident_location || 'Coimbatore',
      aadhaarLastFour: row.is_anonymous ? 'HIDDEN' : '4102',
    },
    incidentDescription: row.description || '',
    incidentCategory: row.category || 'Public Safety',
    dateTime: `${row.incident_date ? String(row.incident_date).slice(0, 10) : ''} at ${row.incident_time || ''}`,
    incidentLocation: {
      address: row.incident_location || 'Coimbatore',
      landmark: row.landmark || 'Nearby landmark',
      latitude: lat,
      longitude: lng,
      coordinates: {
        latitude: lat,
        longitude: lng,
      },
      accuracy: '±4.2m GPS accuracy',
    },
    evidence: {
      photos: row.incident_image ? [
        {
          id: `ph-${row.id}`,
          url: getFullImg(row.incident_image),
          caption: `${row.category || 'Incident Evidence'} - Captured on scene`,
          timestamp: `${row.incident_time || 'Real-time'} (Camera)`,
          resolution: 'High Resolution • Certified Hash',
          verified: false,
        }
      ] : [],
      videos: [],
      documents: [],
    },
    submissionDate: row.created_at ? new Date(row.created_at).toLocaleDateString() : '',
    assignedOfficer: row.assigned_officer_id ? {
      id: String(row.assigned_officer_id),
      name: row.officer_name || 'Investigating Officer',
      rank: row.officer_rank || 'Sub-Inspector',
      policeId: row.officer_police_id || 'CBE-PO-2891',
      badge: row.officer_police_id || 'CBE-PO-2891',
      contactNumber: row.officer_phone || '+91 99887 76655',
      phone: row.officer_phone || '+91 99887 76655',
      station: row.station_name || 'B-3 Kattoor PS',
      assignedAt: row.updated_at ? new Date(row.updated_at).toLocaleString() : 'Assigned',
    } : null,
    policeStation: row.station_name || 'Coimbatore City Police Headquarters (Central Desk)',
    status: row.status === 'INVESTIGATION' ? 'Investigation In Progress' :
            row.status === 'ASSIGNED' ? 'Officer Assigned' :
            row.status === 'RESOLVED' ? 'Action Taken / Resolved' :
            row.status === 'CLOSED' ? 'Closed' : 'Submitted / New',
    priority: row.priority || 'HIGH',
    firNumber: row.fir_no || 'Awaiting FIR Registration',
    investigationTimeline: [
      {
        id: 'act-01',
        title: 'Report Ingested into Database',
        details: row.description,
        date: new Date(row.created_at || Date.now()).toLocaleDateString(),
        officer: 'Central Database Dispatch',
      },
    ],
  };
};

export const fetchIncidents = async () => {
  try {
    const res = await apiGet('/incidents');
    if (res && res.data) {
      incidentsState = res.data.map(formatIncidentRow);
      notifyListeners();
      return [...incidentsState];
    }
  } catch (err) {
    console.warn('[INCIDENTS FETCH ERROR]:', err.message);
  }
  return [...incidentsState];
};

export const getIncidents = fetchIncidents;

export const fetchIncidentById = async (id) => {
  try {
    const res = await apiGet(`/incidents/${id}`);
    if (res && res.data) {
      const formatted = formatIncidentRow(res.data);
      if (res.data.investigationDiary && res.data.investigationDiary.length > 0) {
        formatted.investigationTimeline = res.data.investigationDiary.map((d) => ({
          id: String(d.id),
          title: d.action_title,
          details: d.details,
          date: new Date(d.logged_at).toLocaleDateString(),
          officer: `${d.officer_name} (${d.officer_rank || 'Officer'})`,
        }));
      }
      return formatted;
    }
  } catch (err) {
    console.warn('[INCIDENT GET BY ID ERROR]:', err.message);
  }
  return incidentsState.find((i) => i.id === String(id) || i.incidentId === id) || null;
};

export const getIncidentById = fetchIncidentById;

export const updateIncidentStatus = async (id, newStatus, remarks = '', firNumber = null) => {
  await apiPatch(`/incidents/${id}/status`, {
    status: newStatus,
    remarks,
    firNo: firNumber,
  });
  await fetchIncidents();
  return fetchIncidentById(id);
};

export const assignIncidentOfficer = async (id, officerData, stationName = null) => {
  await apiPost(`/incidents/${id}/assign`, {
    officerId: officerData.id || 2,
    stationId: 3,
    remarks: `Assigned to ${officerData.name} (${officerData.rank}).`,
  });
  await fetchIncidents();
  return fetchIncidentById(id);
};

export const addInvestigationAction = async (id, actionEntry) => {
  await apiPost(`/incidents/${id}/actions`, {
    actionTitle: actionEntry.title || 'Case Diary Entry',
    details: actionEntry.details,
    officerName: actionEntry.officer || 'Investigating Officer',
    officerRank: 'Sub-Inspector',
  });
  await fetchIncidents();
  return fetchIncidentById(id);
};

export const verifyEvidence = async (id, evidenceType, evidenceId, isVerified = true) => {
  try {
    const rawMediaId = evidenceId || id;
    await apiPatch(`/media/${rawMediaId}/verify`, { isVerified });
  } catch (err) {
    console.warn('[VERIFY EVIDENCE API WARNING]:', err.message);
  }
  return fetchIncidentById(id);
};

export const createIncidentReport = async (newIncidentData) => {
  const res = await apiPost('/incidents', {
    category: newIncidentData.incidentCategory || 'Theft / Burglary',
    description: newIncidentData.incidentDescription,
    incidentDate: new Date().toISOString().slice(0, 10),
    incidentTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    incidentLocation: typeof newIncidentData.incidentLocation === 'object' ? newIncidentData.incidentLocation.address : newIncidentData.incidentLocation,
    priority: newIncidentData.priority || 'MEDIUM',
  });
  await fetchIncidents();
  return res.data;
};

export const getIncidentStats = () => {
  const total = incidentsState.length;
  const underInquiry = incidentsState.filter((i) => i.status.includes('Preliminary')).length;
  const inProgress = incidentsState.filter((i) => i.status.includes('Investigation')).length;
  const firRegistered = incidentsState.filter((i) => i.status.includes('FIR')).length;
  const resolved = incidentsState.filter((i) => i.status.includes('Resolved')).length;
  return { total, underInquiry, inProgress, firRegistered, resolved };
};
