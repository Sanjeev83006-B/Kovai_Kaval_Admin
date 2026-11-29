// src/services/complaintService.js
// Module: Police Complaint Management & Departmental Escalation Service
import { apiGet, apiPost, apiPatch } from './apiClient';
//
// Backend Integration & Database Schema Specification:
// ----------------------------------------------------
// REST API Endpoints:
// - GET    /api/v1/complaints              -> List all citizen complaints (with status/type filters)
// - GET    /api/v1/complaints/:id          -> Fetch complete complaint dossier
// - POST   /api/v1/complaints              -> Ingestion from Citizen Mobile App / CCTNS sync
// - POST   /api/v1/complaints/:id/remind   -> Admin triggers reminder notification to police station SHO or officer
// - POST   /api/v1/complaints/:id/remarks  -> Append administrative supervisory note
// - PATCH  /api/v1/complaints/:id/status   -> Update lifecycle status (CCTNS / Station sync)
//
// Database Tables / Collections (PostgreSQL / Firestore):
// - table: complaints (id, complaint_id, csr_number, citizen_name, citizen_phone, citizen_email,
//          citizen_address, citizen_id_proof, complaint_type, description, lodged_date, address,
//          landmark, lat, lng, station_id, assigned_officer_id, status, priority)
// - table: complaint_reminders (id, complaint_id, target_type, target_name, urgency, message,
//          sent_by_admin_id, sent_at, delivery_status)
// - table: complaint_remarks (id, complaint_id, author_name, remark_text, created_at)

export const COMPLAINT_STATUSES = [
  'ALL',
  'Pending Verification',
  'Under Preliminary Inquiry',
  'Enquiry Summon Issued',
  'Action Taken',
  'CSR Closed',
  'Disposed',
];

export const COMPLAINT_TYPES = [
  'ALL',
  'Civic Nuisance & Public Order',
  'Neighbor / Boundary Dispute',
  'Financial Cheating & Fraud',
  'Property Encroachment',
  'Public Health & Sanitation',
  'Missing Documents & Certificate',
  'Harassment & Verbal Abuse',
  'Domestic & Family Discord',
  'Noise Pollution Violation',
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
  'Traffic Police Division - West',
];

export const INITIAL_COMPLAINTS = [
  {
    id: 'cmp-001',
    complaintId: 'CMP-CBE-2026-1049',
    csrNumber: 'CSR No. 142/2026',
    citizen: {
      name: 'V. Sundaramurthy',
      phone: '+91 98422 10982',
      email: 'sundaramurthy.v@gmail.com',
      address: 'No. 15, DB Road 3rd Cross, RS Puram, Coimbatore - 641002',
      idProof: 'Aadhaar: XXXX-XXXX-4412',
    },
    complaintType: 'Neighbor / Boundary Dispute',
    description:
      'Persistent dispute regarding illegal construction of concrete parking ramp encroaching 4 feet into the public lane, blocking rainwater storm drain and hindering access of emergency vehicles. Complainant made verbal requests to neighbor which were met with abusive intimidation.',
    date: '2026-09-15 11:20 AM',
    location: {
      address: '15, DB Road 3rd Cross, RS Puram, Coimbatore',
      landmark: 'Near Corporation Ward Office',
      coordinates: { latitude: 11.0078, longitude: 76.9542 },
      mapX: 42,
      mapY: 52,
    },
    policeStation: 'B-2 R.S. Puram Police Station',
    assignedOfficer: {
      name: 'SI R. Selvam',
      rank: 'Sub-Inspector of Police (Law & Order)',
      badge: 'POL-4820',
      phone: '+91 94441 23001',
      station: 'B-2 R.S. Puram Police Station',
    },
    status: 'Under Preliminary Inquiry',
    priority: 'MEDIUM',
    remarks: [
      {
        id: 'rem-1',
        date: '2026-09-15 11:45 AM',
        author: 'Station Duty Desk',
        text: 'Complaint registered from Citizen App. CSR receipt No. 142/2026 issued to citizen.',
      },
      {
        id: 'rem-2',
        date: '2026-09-16 03:30 PM',
        author: 'SI R. Selvam',
        text: 'Initial site visit conducted. Physical encroachment of municipal stormwater drain observed. Notice issued to respondent to appear for inquiry.',
      },
    ],
    reminders: [
      {
        id: 'remind-1',
        timestamp: '2026-09-17 10:00 AM',
        sentBy: 'Admin Central (ADM-9402)',
        target: 'Assigned Officer (SI R. Selvam)',
        urgency: 'ROUTINE',
        message: 'Inquiry follow-up reminder: Please submit final spot inspection note before Friday.',
        deliveryStatus: 'TRANSMITTED',
      },
    ],
  },
  {
    id: 'cmp-002',
    complaintId: 'CMP-CBE-2026-1050',
    csrNumber: 'CSR No. 143/2026',
    citizen: {
      name: 'K. Meenakshi',
      phone: '+91 97890 55432',
      email: 'meenakshi.k@kovaitextile.com',
      address: 'Flat 2B, Lakshmi Towers, Cross Cut Road, Gandhipuram, Coimbatore - 641012',
      idProof: 'Aadhaar: XXXX-XXXX-9102',
    },
    complaintType: 'Financial Cheating & Fraud',
    description:
      'Complainant paid an advance token amount of ₹45,000 for rented commercial shop space to a person claiming to be property power-of-attorney holder. Respondent vanished, phone switched off, and actual property owner denies leasing space. Complainant has bank UPI transaction receipts.',
    date: '2026-09-14 04:45 PM',
    location: {
      address: 'Shop 8A, Cross Cut Road, 4th Street Junction, Gandhipuram, Coimbatore',
      landmark: 'Behind Kalyan Silks Complex',
      coordinates: { latitude: 11.0182, longitude: 76.9665 },
      mapX: 52,
      mapY: 46,
    },
    policeStation: 'B-3 Kattoor Police Station (Gandhipuram)',
    assignedOfficer: {
      name: 'Inspector K. Arumugam',
      rank: 'Inspector of Police',
      badge: 'POL-1904',
      phone: '+91 94441 23003',
      station: 'B-3 Kattoor Police Station (Gandhipuram)',
    },
    status: 'Pending Verification',
    priority: 'HIGH',
    remarks: [
      {
        id: 'rem-21',
        date: '2026-09-14 05:00 PM',
        author: 'Station Duty Officer',
        text: 'Citizen statement recorded with bank transaction slip attachments.',
      },
    ],
    reminders: [
      {
        id: 'remind-21',
        timestamp: '2026-09-16 11:15 AM',
        sentBy: 'Admin Central (ADM-9402)',
        target: 'Station SHO (Inspector K. Arumugam)',
        urgency: 'URGENT',
        message: 'Action overdue beyond 48 hours: Beneficiary account freeze order required to prevent cash withdrawal.',
        deliveryStatus: 'TRANSMITTED',
      },
    ],
  },
  {
    id: 'cmp-003',
    complaintId: 'CMP-CBE-2026-1051',
    csrNumber: 'CSR No. 144/2026',
    citizen: {
      name: 'Dr. S. Karthik',
      phone: '+91 94431 88720',
      email: 'dr.karthik.s@carehospital.in',
      address: '74, Avinashi Road, Near PSG Tech, Peelamedu, Coimbatore - 641004',
      idProof: 'Aadhaar: XXXX-XXXX-3381',
    },
    complaintType: 'Noise Pollution Violation',
    description:
      'Unlicensed open-air events banquet hall using high-decibel DJ speakers beyond 11:30 PM on consecutive weeknights, causing acute distress to elderly cardiac patients and preparing students in the neighboring residential colony. Multiple oral requests ignored by hall management.',
    date: '2026-09-16 11:15 PM',
    location: {
      address: 'Avinashi Road Link, Near Hope College, Peelamedu, Coimbatore',
      landmark: 'Opposite GRG Matriculation School',
      coordinates: { latitude: 11.0258, longitude: 77.0012 },
      mapX: 66,
      mapY: 42,
    },
    policeStation: 'B-4 Peelamedu Police Station',
    assignedOfficer: {
      name: 'SI P. Murugan',
      rank: 'Sub-Inspector of Police',
      badge: 'POL-3490',
      phone: '+91 94441 23015',
      station: 'B-4 Peelamedu Police Station',
    },
    status: 'Action Taken',
    priority: 'LOW',
    remarks: [
      {
        id: 'rem-31',
        date: '2026-09-16 11:40 PM',
        author: 'Night Patrol Beat P-2',
        text: 'Patrol team visited banquet hall premises at 11:40 PM. Loudspeakers switched off and sound equipment seized temporarily. Hall proprietor warned with Sec 107 undertaking.',
      },
    ],
    reminders: [],
  },
  {
    id: 'cmp-004',
    complaintId: 'CMP-CBE-2026-1052',
    csrNumber: 'CSR No. 145/2026',
    citizen: {
      name: 'R. Sangeetha',
      phone: '+91 98940 22119',
      email: 'sangeetha.r@rediffmail.com',
      address: '38, Big Bazaar Street, Town Hall, Coimbatore - 641001',
      idProof: 'Aadhaar: XXXX-XXXX-6510',
    },
    complaintType: 'Missing Documents & Certificate',
    description:
      'Lost original Property Title Deed (Document No. 2814/2004) and original Land Registry Patta while travelling in an autorickshaw from District Registrar Office to Big Bazaar Street on 12th September 2026. Non-traceable certificate requested after newspaper publication.',
    date: '2026-09-17 10:30 AM',
    location: {
      address: 'Big Bazaar Street, Near Koniamman Temple, Town Hall, Coimbatore',
      landmark: 'Near Town Hall Clock Tower',
      coordinates: { latitude: 10.9972, longitude: 76.9631 },
      mapX: 48,
      mapY: 60,
    },
    policeStation: 'B-1 Bazaar Police Station (Town Hall)',
    assignedOfficer: {
      name: 'HC M. Vignesh',
      rank: 'Head Constable',
      badge: 'POL-5521',
      phone: '+91 94441 23002',
      station: 'B-1 Bazaar Police Station (Town Hall)',
    },
    status: 'Enquiry Summon Issued',
    priority: 'LOW',
    remarks: [
      {
        id: 'rem-41',
        date: '2026-09-17 11:00 AM',
        author: 'Station Sub-Registrar Helpdesk',
        text: 'Lost document memo registered. Citizen advised to produce copies of newspaper advertisement and advocate undertaking.',
      },
    ],
    reminders: [],
  },
  {
    id: 'cmp-005',
    complaintId: 'CMP-CBE-2026-1053',
    csrNumber: 'CSR No. 146/2026',
    citizen: {
      name: 'N. Rajesh Kannan',
      phone: '+91 94425 77881',
      email: 'rajesh.k@cbeinfra.in',
      address: '102, Trichy Road, Ramanathapuram, Coimbatore - 641045',
      idProof: 'Aadhaar: XXXX-XXXX-8920',
    },
    complaintType: 'Civic Nuisance & Public Order',
    description:
      'Unauthorized dumping of commercial construction debris and hazardous chemical plaster sacks along public pavement adjacent to government school compound wall overnight. Streetlights tampered with to prevent detection.',
    date: '2026-09-17 08:00 AM',
    location: {
      address: 'Trichy Road, Near Ramanathapuram Signal, Coimbatore',
      landmark: 'Adjacent to Government Higher Secondary School',
      coordinates: { latitude: 10.9942, longitude: 76.9854 },
      mapX: 62,
      mapY: 62,
    },
    policeStation: 'E-1 Ramanathapuram Police Station',
    assignedOfficer: {
      name: 'SI A. Devaraj',
      rank: 'Sub-Inspector of Police',
      badge: 'POL-4128',
      phone: '+91 94441 23019',
      station: 'E-1 Ramanathapuram Police Station',
    },
    status: 'Pending Verification',
    priority: 'MEDIUM',
    remarks: [
      {
        id: 'rem-51',
        date: '2026-09-17 08:30 AM',
        author: 'E-1 Station Duty Desk',
        text: 'Complaint logged. Joint inspection notice sent to Coimbatore City Municipal Corporation Health Inspector.',
      },
    ],
    reminders: [],
  },
  {
    id: 'cmp-006',
    complaintId: 'CMP-CBE-2026-1054',
    csrNumber: 'CSR No. 147/2026',
    citizen: {
      name: 'A. Fathima',
      phone: '+91 98433 44091',
      email: 'fathima.a@outlook.com',
      address: '45, Kottaimedu Main Road, Ukkadam, Coimbatore - 641001',
      idProof: 'Aadhaar: XXXX-XXXX-2190',
    },
    complaintType: 'Harassment & Verbal Abuse',
    description:
      'Petty shop owner constantly facing harassment and extortion demands of ₹500/week by local youth gang loitering near Ukkadam fish market bus stop. When citizen refused, shop display board was kicked down and complainant was threatened with assault.',
    date: '2026-09-16 07:15 PM',
    location: {
      address: 'Kottaimedu Main Road, Near Ukkadam Market, Coimbatore',
      landmark: 'Near Fish Market Gate #3',
      coordinates: { latitude: 10.9912, longitude: 76.9589 },
      mapX: 46,
      mapY: 64,
    },
    policeStation: 'C-1 Ukkadam Police Station',
    assignedOfficer: {
      name: 'Inspector M. Hameed',
      rank: 'Inspector of Police',
      badge: 'POL-2890',
      phone: '+91 94441 23012',
      station: 'C-1 Ukkadam Police Station',
    },
    status: 'Under Preliminary Inquiry',
    priority: 'HIGH',
    remarks: [
      {
        id: 'rem-61',
        date: '2026-09-16 07:45 PM',
        author: 'C-1 Ukkadam Station Desk',
        text: 'Complainant statement recorded. 2 suspects detained for interrogation by evening market patrol.',
      },
    ],
    reminders: [
      {
        id: 'remind-61',
        timestamp: '2026-09-17 03:00 PM',
        sentBy: 'Admin Central (ADM-9402)',
        target: 'Station SHO (Inspector M. Hameed)',
        urgency: 'URGENT',
        message: 'Security assurance reminder: Ensure sustained beat presence near Ukkadam fish market to prevent retaliation.',
        deliveryStatus: 'TRANSMITTED',
      },
    ],
  },
];

const mapDbRow = (row) => {
  const stationName = row.station_name || 'B-1 Bazaar Police Station (Town Hall)';
  const formattedDate = row.created_at ? String(row.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10);
  const citizenObj = {
    name: row.complainant_name || 'Citizen Complainant',
    fullName: row.complainant_name || 'Citizen Complainant',
    phone: row.phone || 'N/A',
    email: 'citizen@coimbatore.in',
    address: 'Coimbatore',
    idProof: 'Aadhaar Verified',
  };
  const locationObj = {
    address: row.address || 'Coimbatore Jurisdiction',
    landmark: 'Police Station Area',
    latitude: 11.0168,
    longitude: 76.9558,
    coordinates: { latitude: 11.0168, longitude: 76.9558 },
    mapX: 50,
    mapY: 50,
  };
  const officerObj = row.officer_name ? {
    name: row.officer_name,
    rank: row.officer_rank || 'Sub-Inspector',
    badge: row.officer_police_id || 'CBE-PO',
    policeId: row.officer_police_id || 'CBE-PO',
    phone: row.officer_phone || '+91 94441 23000',
    contact: row.officer_phone || '+91 94441 23000',
    station: stationName,
  } : null;

  return {
    id: String(row.id),
    complaintId: row.petition_no || `PET-${row.id}`,
    csrNumber: `CSR-CBE-2026-${row.id}`,
    date: formattedDate,
    lodgedDate: formattedDate,
    status: row.status === 'PENDING' ? 'Pending Verification' :
            row.status === 'UNDER_INQUIRY' ? 'Under Preliminary Inquiry' :
            row.status === 'ACTION_TAKEN' ? 'Action Taken' :
            row.status === 'DISPOSED' ? 'Disposed' :
            row.status === 'CLOSED' ? 'CSR Closed' : (row.status || 'Pending Verification'),
    priority: 'ROUTINE',
    complaintType: row.subject || 'Civic Nuisance & Public Order',
    description: row.description || '',
    citizen: citizenObj,
    complainant: citizenObj,
    location: locationObj,
    incidentLocation: locationObj,
    latitude: 11.0168,
    longitude: 76.9558,
    policeStation: stationName,
    assignedOfficer: officerObj,
    jurisdiction: {
      stationName,
      assignedOfficer: officerObj,
      inquiryDate: formattedDate,
    },
    actionTakenReport: row.action_taken_report || null,
    remarks: row.action_taken_report ? [
      {
        id: 'rem-db',
        date: new Date(row.updated_at || row.created_at || Date.now()).toLocaleString(),
        author: 'Station Officer',
        text: row.action_taken_report,
      }
    ] : [],
    reminders: row.reminders_sent ? [
      {
        id: 'remind-db',
        timestamp: new Date(row.updated_at || Date.now()).toLocaleString(),
        sentBy: 'Admin Central',
        target: 'Station SHO',
        urgency: 'ROUTINE',
        message: 'Active complaint status review reminder.',
        deliveryStatus: 'TRANSMITTED',
      }
    ] : [],
  };
};

let complaintsState = [];
let subscribers = [];

const notifyListeners = () => {
  const data = [...complaintsState];
  subscribers.forEach((cb) => {
    try {
      cb(data);
    } catch (err) {
      console.error('Error in complaint subscriber callback:', err);
    }
  });
};

export const fetchComplaints = async () => {
  try {
    const res = await apiGet('/complaints');
    if (res && Array.isArray(res.data)) {
      complaintsState = res.data.map(mapDbRow);
      notifyListeners();
      return [...complaintsState];
    }
  } catch (err) {
    console.warn('[COMPLAINTS FETCH FALLBACK]:', err.message);
  }
  return [...complaintsState];
};

export const fetchComplaintById = (id) => {
  return complaintsState.find((c) => c.id === id || c.complaintId === id) || null;
};

export const subscribeToComplaintUpdates = (callback) => {
  subscribers.push(callback);
  callback([...complaintsState]);
  fetchComplaints().then((d) => callback(d)).catch(() => {});
  return () => {
    subscribers = subscribers.filter((cb) => cb !== callback);
  };
};

export const getComplaintStats = () => {
  const total = complaintsState.length;
  const pending = complaintsState.filter((c) => c.status === 'Pending Verification').length;
  const underInquiry = complaintsState.filter(
    (c) => c.status === 'Under Preliminary Inquiry' || c.status === 'Enquiry Summon Issued'
  ).length;
  const actionTaken = complaintsState.filter((c) => c.status === 'Action Taken').length;
  const disposed = complaintsState.filter((c) => c.status === 'CSR Closed' || c.status === 'Disposed').length;
  const totalRemindersSent = complaintsState.reduce((acc, curr) => acc + (curr.reminders ? curr.reminders.length : 0), 0);

  return {
    total,
    pending,
    underInquiry,
    actionTaken,
    disposed,
    totalRemindersSent,
  };
};

/**
 * Trigger an Administrative Reminder Notification to Police Station SHO or Assigned Officer
 */
export const sendPoliceReminder = async (id, reminderData) => {
  try {
    await apiPatch(`/complaints/${id}/status`, {
      remindersSent: 1,
      actionTakenReport: `[REMINDER] ${reminderData.message || 'Departmental reminder for pending inquiry'}`,
    });
  } catch (err) {
    console.warn('[REMINDER API WARNING]:', err.message);
  }

  complaintsState = complaintsState.map((cmp) => {
    if (cmp.id !== id) return cmp;

    const newReminder = {
      id: `remind-${Date.now()}`,
      timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      sentBy: reminderData.sentBy || 'Admin Central (ADM-9402)',
      target: reminderData.target || 'Station SHO',
      urgency: reminderData.urgency || 'ROUTINE',
      message: reminderData.message || 'Departmental reminder for pending citizen complaint inquiry.',
      deliveryStatus: 'TRANSMITTED',
    };

    const updatedReminders = [newReminder, ...(cmp.reminders || [])];
    const updatedRemarks = [
      ...(cmp.remarks || []),
      {
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        author: 'Admin Central (Escalation Engine)',
        text: `[REMINDER TRIGGERED to ${newReminder.target} (${newReminder.urgency})]: "${newReminder.message}"`,
      },
    ];

    return {
      ...cmp,
      reminders: updatedReminders,
      remarks: updatedRemarks,
    };
  });

  notifyListeners();
  return fetchComplaintById(id);
};

/**
 * Add an Administrative Remark / Audit note to a complaint
 */
export const addComplaintRemark = async (id, text, author = 'Admin Central') => {
  try {
    await apiPatch(`/complaints/${id}/status`, {
      actionTakenReport: text,
    });
  } catch (err) {
    console.warn('[ADD REMARK API WARNING]:', err.message);
  }

  complaintsState = complaintsState.map((cmp) => {
    if (cmp.id !== id) return cmp;

    const updatedRemarks = [
      ...(cmp.remarks || []),
      {
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        author,
        text,
      },
    ];

    return {
      ...cmp,
      remarks: updatedRemarks,
    };
  });

  notifyListeners();
  return fetchComplaintById(id);
};

/**
 * Update lifecycle status of a complaint (station sync or resolution)
 */
export const updateComplaintStatus = async (id, newStatus, note = '', author = 'Station Desk') => {
  const dbStatus = newStatus === 'Pending Verification' ? 'PENDING' :
                   newStatus === 'Under Preliminary Inquiry' ? 'UNDER_INQUIRY' :
                   newStatus === 'Action Taken' ? 'ACTION_TAKEN' :
                   newStatus === 'Disposed' ? 'DISPOSED' : 'CLOSED';

  try {
    await apiPatch(`/complaints/${id}/status`, {
      status: dbStatus,
      actionTakenReport: note,
    });
  } catch (err) {
    console.warn('[COMPLAINT STATUS API WARNING]:', err.message);
  }

  complaintsState = complaintsState.map((cmp) => {
    if (cmp.id !== id) return cmp;

    const updatedRemarks = [...(cmp.remarks || [])];
    if (note) {
      updatedRemarks.push({
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        author,
        text: `[Status Updated to ${newStatus}]: ${note}`,
      });
    }

    return {
      ...cmp,
      status: newStatus,
      remarks: updatedRemarks,
    };
  });

  notifyListeners();
  return fetchComplaintById(id);
};

/**
 * External CCTNS Portal link for Tamil Nadu Police complaint status checking
 */
export const CCTNS_COMPLAINT_PORTAL_URL = 'https://eservices.tnpolice.gov.in/CCTNSNICSDC/Index?action=viewComplaintStatus';
