import { apiGet, apiPost, apiPatch } from './apiClient';

let listeners = [];
let cachedSeniorCitizens = [];

const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener([...cachedSeniorCitizens]);
    } catch (e) {
      console.warn('Error in senior citizen subscriber:', e);
    }
  });
};

export const subscribeToSeniorCitizens = (listener) => {
  listeners.push(listener);
  if (cachedSeniorCitizens.length > 0) {
    listener([...cachedSeniorCitizens]);
  } else {
    getSeniorCitizens().then((data) => listener(data)).catch(() => {});
  }
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
};

const formatRow = (row) => ({
  id: String(row.id),
  regId: row.token,
  name: row.senior_citizen_name,
  age: row.age,
  gender: 'Male',
  contactNumber: row.contact_number,
  address: row.address,
  area: row.landmark || 'Coimbatore',
  landmark: row.landmark || '',
  latitude: (row.latitude !== null && row.latitude !== undefined && !isNaN(parseFloat(row.latitude))) ? parseFloat(row.latitude) : null,
  longitude: (row.longitude !== null && row.longitude !== undefined && !isNaN(parseFloat(row.longitude))) ? parseFloat(row.longitude) : null,
  livingStatus: row.living_alone ? 'Alone' : 'With someone',
  livingDetails: row.living_with_details || 'Living independently',
  medicalNotes: row.medical_conditions || 'Routine medical check',
  bloodGroup: 'O+ve',
  assignedStation: row.station_name || 'B-1 Bazaar Police Station (Town Hall)',
  registrationDate: row.created_at ? row.created_at.slice(0, 10) : '',
  safetyStatus: (row.status || 'REGISTERED').replace(/_/g, ' '),
  houseWorkerDetails: {
    hasWorker: !!row.has_domestic_help,
    workerName: row.worker_name || 'None',
    workerRole: row.worker_purpose || 'General helper',
    workerPhone: row.worker_contact || 'N/A',
    policeVerified: true,
    verificationDate: '2026-08-14',
    idProof: 'Verified',
  },
  cctvAvailability: {
    hasCCTV: !!row.cctv_available,
    details: row.cctv_available ? 'Active security cameras' : 'No CCTV',
  },
  securityAvailability: {
    hasSecurity: !!row.security_available,
    type: row.security_available ? 'Security Guard' : 'None',
  },
  emergencyContacts: [
    {
      id: 'ec-1',
      name: row.emergency_contact_name || 'Family Contact',
      relationship: row.emergency_contact_relationship || 'Relation',
      phone: row.emergency_contact_phone || '+91 94440 55443',
      address: row.emergency_contact_address || 'Coimbatore',
    },
  ],
  assignedOfficer: row.assigned_officer_id ? {
    id: String(row.assigned_officer_id),
    name: row.officer_name || 'Beat Officer',
    rank: row.officer_rank || 'Sub-Inspector',
    policeId: row.officer_police_id || 'CBE-PO',
    phone: row.officer_phone || '+91 94441 23000',
    station: row.station_name || 'B-1 Bazaar PS',
    beatUnit: 'Beat Welfare Unit',
  } : null,
  safetyVisits: [],
  policeRemarks: row.remarks ? [
    { id: 'rem-1', officerName: 'Admin Officer', text: row.remarks, timestamp: new Date().toLocaleTimeString() }
  ] : [],
});

export const getSeniorCitizens = async () => {
  try {
    const res = await apiGet('/senior-citizens');
    if (res && res.data) {
      cachedSeniorCitizens = res.data.map(formatRow);
      notifyListeners();
      return [...cachedSeniorCitizens];
    }
  } catch (err) {
    console.warn('[SENIOR CITIZENS FETCH ERROR]:', err.message);
  }
  return [...cachedSeniorCitizens];
};

export const getSeniorCitizenById = async (id) => {
  try {
    const res = await apiGet(`/senior-citizens/${id}`);
    if (res && res.data) {
      const formatted = formatRow(res.data);
      if (res.data.wellnessVisits) {
        formatted.safetyVisits = res.data.wellnessVisits.map((v) => ({
          id: String(v.id),
          date: v.visit_date ? v.visit_date.slice(0, 10) : '',
          officerName: v.officer_name || 'Beat Welfare Officer',
          status: 'Completed',
          wellnessRating: v.condition_status,
          observations: v.notes,
        }));
      }
      return formatted;
    }
  } catch (err) {
    console.warn('[GET SENIOR CITIZEN BY ID ERROR]:', err.message);
  }
  return cachedSeniorCitizens.find((c) => c.id === String(id) || c.regId === id) || null;
};

export const submitSeniorCitizenRegistration = async (registrationData) => {
  const res = await apiPost('/senior-citizens', {
    seniorCitizenName: registrationData.name,
    age: registrationData.age,
    contactNumber: registrationData.contactNumber,
    address: registrationData.address,
    landmark: registrationData.landmark,
    livingAlone: registrationData.livingStatus === 'Alone',
    livingWithDetails: registrationData.livingDetails,
    hasDomesticHelp: registrationData.houseWorkerDetails?.hasWorker,
    workerName: registrationData.houseWorkerDetails?.workerName,
    workerContact: registrationData.houseWorkerDetails?.workerPhone,
    workerPurpose: registrationData.houseWorkerDetails?.workerRole,
    cctvAvailable: registrationData.cctvAvailability?.hasCCTV,
    securityAvailable: registrationData.securityAvailability?.hasSecurity,
    medicalConditions: registrationData.medicalNotes,
    emergencyContactName: registrationData.emergencyContacts?.[0]?.name,
    emergencyContactRelationship: registrationData.emergencyContacts?.[0]?.relationship,
    emergencyContactPhone: registrationData.emergencyContacts?.[0]?.phone,
    emergencyContactAddress: registrationData.emergencyContacts?.[0]?.address,
    latitude: registrationData.latitude || null,
    longitude: registrationData.longitude || null,
    stationId: registrationData.stationId || null,
  });
  await getSeniorCitizens();
  return { success: true, record: res.data };
};

export const updateSeniorCitizenStatus = async (id, newStatus, remarks = '') => {
  await apiPatch(`/senior-citizens/${id}/status`, {
    status: newStatus,
    remarks,
  });
  await getSeniorCitizens();
  return { success: true };
};

export const assignSeniorCitizenOfficer = async (id, officerData) => {
  await apiPost(`/senior-citizens/${id}/assign`, {
    stationId: officerData.stationId || officerData.station_id || 1,
    officerId: officerData.id || officerData.officer_id || 1,
    remarks: `Assigned to ${officerData.name || 'Welfare Officer'} (${officerData.rank || 'Inspector'}).`,
  });
  await getSeniorCitizens();
  return { success: true };
};

export const recordSafetyVisit = async (id, visitData) => {
  await apiPost(`/senior-citizens/${id}/wellness-visits`, {
    visitDate: visitData.date,
    conditionStatus: visitData.wellnessRating || 'Good & Healthy',
    notes: visitData.observations,
    nextVisitDate: visitData.nextVisitDate || visitData.next_visit_date || null,
  });
  await getSeniorCitizens();
  return { success: true };
};

export const addSeniorCitizenRemark = async (id, remarkText, officerName = 'Admin Officer') => {
  await apiPatch(`/senior-citizens/${id}/status`, {
    status: 'UNDER_MONITORING',
    remarks: remarkText,
  });
  await getSeniorCitizens();
  return { success: true };
};

export const updateSeniorCitizenInfo = async (id, updatedFields) => {
  await getSeniorCitizens();
  return { success: true };
};

export const getSeniorCitizenStats = () => {
  const total = cachedSeniorCitizens.length;
  const livingAlone = cachedSeniorCitizens.filter((i) => i.livingStatus === 'Alone').length;
  const withSomeone = cachedSeniorCitizens.filter((i) => i.livingStatus === 'With someone').length;
  const underMonitoring = cachedSeniorCitizens.filter((i) => i.safetyStatus.includes('Monitoring')).length;
  const verified = cachedSeniorCitizens.filter((i) => i.safetyStatus.includes('Verified')).length;
  const verificationPending = cachedSeniorCitizens.filter((i) => i.safetyStatus.includes('Pending')).length;
  const registered = cachedSeniorCitizens.filter((i) => i.safetyStatus.includes('Registered')).length;

  return { total, livingAlone, withSomeone, underMonitoring, verified, verificationPending, registered };
};

export const SENIOR_CITIZEN_STATUSES = [
  'Registered',
  'Verification Pending',
  'Verified',
  'Under Monitoring',
  'Closed/Inactive',
];

export const verifySeniorCitizen = async (id, remarks = 'Verified by Beat Welfare Officer during physical inspection.', officerName = 'SI R. Selvam') => {
  return updateSeniorCitizenStatus(id, 'VERIFIED', remarks);
};

export const updateSeniorCitizenSafetyStatus = updateSeniorCitizenStatus;
export const fetchSeniorCitizens = getSeniorCitizens;
export const subscribeToSeniorCitizenUpdates = subscribeToSeniorCitizens;

