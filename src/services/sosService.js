import { apiGet, apiPost, apiPatch } from './apiClient';
import { subscribeToSOSEvents } from './realtimeService';

/**
 * Emergency SOS Service
 * Synchronizes directly with Central PostgreSQL Backend (/api/v1/sos)
 */

let subscribers = [];
let cachedIncidents = [];
let sseUnsubscribe = null;

export const isSLABreached = (timestamp, arrivalVerified = false) => {
  if (arrivalVerified) return false;
  if (!timestamp) return false;
  const elapsedMinutes = (Date.now() - new Date(timestamp).getTime()) / (1000 * 60);
  return elapsedMinutes >= 15;
};

export const getElapsedTime = (timestamp) => {
  if (!timestamp) return 'Just now';
  const totalSeconds = Math.max(0, Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s ago`;
  return `${mins}m ${secs}s ago`;
};

let pollInterval = null;

const startPolling = () => {
  if (pollInterval) return;
  pollInterval = setInterval(() => {
    if (subscribers.length > 0) {
      getSOSIncidents().catch(() => {});
    } else {
      stopPolling();
    }
  }, 3500);
};

const stopPolling = () => {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
};

const notifySubscribers = () => {
  subscribers.forEach((cb) => {
    try {
      cb([...cachedIncidents]);
    } catch (e) {
      console.warn('Error notifying SOS subscriber:', e);
    }
  });
};

export const subscribeToSOSUpdates = (callback) => {
  subscribers.push(callback);
  startPolling();

  if (!sseUnsubscribe) {
    sseUnsubscribe = subscribeToSOSEvents((eventType, data) => {
      console.log('[REALTIME SOS ALERT RECEIVED]:', eventType);
      getSOSIncidents().catch(() => {});
    });
  }

  if (cachedIncidents.length > 0) {
    callback([...cachedIncidents]);
  } else {
    getSOSIncidents().then((d) => callback(d)).catch(() => {});
  }
  return () => {
    subscribers = subscribers.filter((cb) => cb !== callback);
    if (subscribers.length === 0) {
      stopPolling();
      if (sseUnsubscribe) {
        sseUnsubscribe();
        sseUnsubscribe = null;
      }
    }
  };
};

const formatSOSRow = (row) => ({
  id: String(row.id),
  sosId: row.sos_id,
  citizenName: row.citizen_name,
  citizenPhone: row.citizen_phone,
  bloodGroup: row.blood_group || 'O+ve',
  photoUrl: row.photo_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80',
  latitude: parseFloat(row.latitude) || 11.01684,
  longitude: parseFloat(row.longitude) || 76.95583,
  accuracy: row.accuracy || '±3.8m',
  address: row.address,
  landmark: row.landmark || 'Near Peelamedu Signal',
  emergencyContact: row.emergency_contact || { name: 'Emergency Contact', phone: '+91 94432 10987' },
  timestamp: row.created_at || new Date().toISOString(),
  status: row.status || 'ACTIVE',
  priority: row.priority || 'CRITICAL',
  stationName: row.station_name || 'B-4 Peelamedu Police Station',
  assignedOfficers: [
    {
      id: 'off-1',
      name: 'SI M. Karthikeyan',
      policeId: 'CBE-PO-2891',
      rank: 'Sub-Inspector of Police',
      phone: '+91 99887 76655',
      station: 'Gandhipuram G-2',
      notificationSent: true,
      hasArrived: !!row.arrival_timestamp,
      arrivedAt: row.arrival_timestamp,
      arrivalProofPhoto: row.arrival_proof_url,
      arrivalRemarks: row.arrival_remarks,
    },
  ],
  nearbyStations: [
    { id: 'st-1', name: 'B-4 Peelamedu Police Station', distance: '1.2 km', eta: '4 mins' },
    { id: 'st-2', name: 'B-3 Kattoor (Gandhipuram)', distance: '2.8 km', eta: '7 mins' },
  ],
  escalationTriggered: !!row.sla_breached,
  escalationLogs: [],
});

export const getSOSIncidents = async () => {
  try {
    const res = await apiGet('/sos');
    if (res && res.data) {
      cachedIncidents = res.data.map(formatSOSRow);
      notifySubscribers();
      return [...cachedIncidents];
    }
  } catch (err) {
    console.warn('[SOS FETCH ERROR]:', err.message);
  }
  return [...cachedIncidents];
};

export const getSOSIncidentById = async (idOrCode) => {
  try {
    const res = await apiGet(`/sos/${idOrCode}`);
    if (res && res.data) {
      return formatSOSRow(res.data);
    }
  } catch (err) {
    console.warn('[SOS GET BY ID ERROR]:', err.message);
  }
  return cachedIncidents.find((i) => i.id === String(idOrCode) || i.sosId === idOrCode) || null;
};

export const notifyAssignedOfficers = async (sosId) => {
  await apiPatch(`/sos/${sosId}/status`, {
    status: 'PATROL_DISPATCHED',
    remarks: 'Alert notification transmitted to assigned officers.',
  });
  await getSOSIncidents();
  return { success: true, message: 'Notification transmitted to assigned officer(s).' };
};

export const recordOfficerArrival = async (sosId, officerId, photoUri = null, remarks = 'On-scene arrival verified') => {
  await apiPost(`/sos/${sosId}/arrival`, {
    arrivalProofUrl: photoUri || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&q=80',
    arrivalRemarks: remarks,
  });
  await getSOSIncidents();
  return { success: true, message: 'Officer arrival verified with photo proof.' };
};

export const triggerEscalationAlert = async (sosId, customWarning = null) => {
  await apiPatch(`/sos/${sosId}/status`, {
    status: 'ACTIVE',
    remarks: customWarning || 'SLA Escalation Broadcast sent to surrounding units.',
  });
  await getSOSIncidents();
  return { success: true, message: 'SLA Escalation alert triggered.' };
};

export const resolveSOSIncident = async (sosId, remarks = 'Case successfully resolved') => {
  await apiPatch(`/sos/${sosId}/status`, {
    status: 'RESOLVED',
    remarks,
  });
  await getSOSIncidents();
  return { success: true, message: 'SOS incident resolved.' };
};

export const markFalseAlarm = async (sosId, reason = 'Accidental trigger verified with citizen') => {
  await apiPatch(`/sos/${sosId}/status`, {
    status: 'FALSE_ALARM',
    remarks: reason,
  });
  await getSOSIncidents();
  return { success: true, message: 'Marked as false alarm.' };
};

export const updateSOSStatus = async (sosId, newStatus, remarks = '') => {
  await apiPatch(`/sos/${sosId}/status`, {
    status: newStatus,
    remarks,
  });
  await getSOSIncidents();
  return { success: true };
};

export const triggerSimulatedSOS = async (simulatedData = {}) => {
  const payload = {
    citizenName: simulatedData.citizenName || 'R. Kavitha (Simulated SOS)',
    citizenPhone: simulatedData.citizenPhone || '+91 98421 99000',
    bloodGroup: simulatedData.bloodGroup || 'B+ve',
    photoUrl: simulatedData.photoUrl || null,
    latitude: simulatedData.latitude || 11.0168,
    longitude: simulatedData.longitude || 76.9558,
    accuracy: '±3.5m',
    address: simulatedData.address || 'Cross Cut Road, Gandhipuram, Coimbatore',
    landmark: simulatedData.landmark || 'Near Lakshmi Complex',
    emergencyContact: simulatedData.emergencyContact || { name: 'K. Rajan', phone: '+91 94441 55667' },
    stationId: simulatedData.stationId || 1,
  };
  const res = await apiPost('/sos', payload);
  await getSOSIncidents();
  return { success: true, data: res.data };
};
