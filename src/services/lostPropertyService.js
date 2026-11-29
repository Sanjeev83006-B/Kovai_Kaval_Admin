// src/services/lostPropertyService.js
// Module 2: Lost Property Custody & Public Registry Service
// Connected directly to Central PostgreSQL Backend (/api/v1/lost-property)

import { apiGet, apiPost, apiPatch, API_BASE_URL } from './apiClient';

export const LOST_PROPERTY_STATUSES = [
  'ALL',
  'Submitted / In Custody',
  'Claim Verification',
  'Owner Found / Claimed',
  'Unclaimed / Safe Vault',
];

export const PROPERTY_CATEGORIES = [
  'ALL',
  'Electronics & Gadgets',
  'Valuables & Jewelry',
  'Wallets, Purses & Cash',
  'Bags & Luggage',
  'Official IDs & Documents',
  'Keys & Vehicle Access',
  'Bicycles & Personal Mobility',
  'Miscellaneous',
];

export const POLICE_STATIONS = [
  'ALL',
  'B-1 Bazaar Police Station (Town Hall)',
  'B-2 R.S. Puram Police Station',
  'B-3 Kattoor Police Station (Gandhipuram)',
  'B-4 Peelamedu Police Station',
  'B-9 Saravanampatti Police Station',
  'C-1 Ukkadam Police Station',
  'Central Property Malkhana (Commissioner Office)',
];

const INITIAL_LOST_PROPERTIES = [
  {
    id: 'lp-001',
    token: 'TN-CBE-LP-2026-0391',
    propertyName: 'Apple iPhone 15 Pro (Natural Titanium)',
    propertyCategory: 'Electronics & Gadgets',
    propertyDescription: 'Apple iPhone 15 Pro, 256GB, Natural Titanium finish, with transparent Spigen MagSafe cover. Screen locked with passcode. Minor scratch on the top-right bezel. Wallpaper shows a golden retriever dog.',
    propertyImages: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80',
    ],
    brand: 'Apple',
    color: 'Natural Titanium',
    serialImei: 'IMEI: 354892110482910 (SIM Slot 1)',
    identifyingMarks: 'Spigen MagSafe clear case with a Coimbatore Marathon 2025 sticker inside the case.',
    condition: 'Intact, powered on (42% battery), display working, locked.',
    lostDateTime: '2026-09-16 06:45 AM',
    foundLocation: 'Race Course Promenade Jogging Track, near Thomas Park Bench #12, Coimbatore',
    coordinates: { latitude: 11.0065, longitude: 76.9782 },
    citizenDetails: {
      name: 'K. Mohanraj',
      phone: '+91 98422 65410',
      aadhaarNumber: 'XXXX-XXXX-4819',
      address: 'No. 28, Bharathi Park 5th Cross, Saibaba Colony, Coimbatore - 641011',
      surrenderStatement: 'Found lying on the grass next to the park bench during morning jog. Waited 20 minutes for an incoming call, none received. Brought directly to B-2 R.S. Puram Police Station for safe custody.',
    },
    custodyStation: {
      stationName: 'B-2 R.S. Puram Police Station',
      malkhanaLocation: 'Property Vault A • Locker #07 • Bin LP-391',
      registerEntryNo: 'CBE-RSP-LPR-2026-0814',
      receivingOfficer: {
        name: 'SI R. Selvam',
        rank: 'Sub-Inspector of Police',
        policeId: 'POL-4820',
        phone: '+91 94441 23001',
      },
    },
    submissionDate: '2026-09-16 07:30 AM',
    status: 'Submitted / In Custody',
    claimantDetails: null,
    remarks: [
      {
        id: 'rem-1',
        date: '2026-09-16 07:35 AM',
        author: 'SI R. Selvam',
        text: 'Device received from citizen Mohanraj. Photographed from 3 angles, device powered down to conserve charge and kept in Faraday pouch inside Locker #07. IMEI logged in Police Central Stolen/Lost Database.',
      },
      {
        id: 'rem-2',
        date: '2026-09-16 11:20 AM',
        author: 'Admin Central',
        text: 'Device physical IMEI verified matching public report query TN-CBE-LP-2026-0391. Status confirmed in station custody.',
      },
    ],
  },
  {
    id: 'lp-002',
    token: 'TN-CBE-LP-2026-0388',
    propertyName: 'Brown Leather Fossil Bi-Fold Wallet with IDs & Cash',
    propertyCategory: 'Wallets, Purses & Cash',
    propertyDescription: 'Fossil genuine brown leather wallet containing ₹4,250 in cash (4x ₹1000/500 notes), Tamil Nadu Driving Licence in the name of M. Karthik, HDFC debit card, and Coimbatore City Bus monthly pass.',
    propertyImages: [
      'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80',
    ],
    brand: 'Fossil',
    color: 'Distressed Brown Leather',
    serialImei: 'DL No: TN-37-20220008412',
    identifyingMarks: 'Embossed initial "MK" on inner flap. Contains emergency contact card written in blue ink.',
    condition: 'Good condition, dry, all contents documented and accounted for.',
    lostDateTime: '2026-09-15 08:15 PM',
    foundLocation: 'Gandhipuram Central Bus Stand, Bay #4 (Town Bus Platform), Coimbatore',
    coordinates: { latitude: 11.0183, longitude: 76.9682 },
    citizenDetails: {
      name: 'R. Senthil Nathan',
      phone: '+91 94433 12908',
      aadhaarNumber: 'XXXX-XXXX-9021',
      address: 'Plot 12, Sri Ram Nagar, Ganapathy, Coimbatore - 641006',
      surrenderStatement: 'Noticed wallet dropped on the floor near the queue railing of Bay #4. Promptly brought to B-3 Kattoor Station outpost.',
    },
    custodyStation: {
      stationName: 'B-3 Kattoor Police Station (Gandhipuram)',
      malkhanaLocation: 'Malkhana Cash Safe #02 • Envelope #LP-388',
      registerEntryNo: 'CBE-KAT-LPR-2026-0792',
      receivingOfficer: {
        name: 'HC P. Murugan',
        rank: 'Head Constable',
        policeId: 'POL-3918',
        phone: '+91 94441 23002',
      },
    },
    submissionDate: '2026-09-15 08:45 PM',
    status: 'Claim Verification',
    claimantDetails: {
      claimantName: 'M. Karthik',
      claimantPhone: '+91 97900 34112',
      aadhaarNumber: 'XXXX-XXXX-3411',
      claimDate: '2026-09-16 02:30 PM',
      claimStatement: 'Lost wallet while boarding bus route #3D to Marudhamalai. Filed online lost report. Stated exact cash amount and branch of debit card.',
      verificationStatus: 'Under Review',
      verificationOfficer: 'SI M. Vijayakumar',
    },
    remarks: [
      {
        id: 'rem-1',
        date: '2026-09-15 08:50 PM',
        author: 'HC P. Murugan',
        text: 'Cash counted in presence of witness: ₹4,250 verified. Sealed in tamper-evident envelope #LP-388. DL details recorded.',
      },
      {
        id: 'rem-2',
        date: '2026-09-16 02:45 PM',
        author: 'SI M. Vijayakumar',
        text: 'Claimant M. Karthik attended station with duplicate DL copy and original Aadhaar card. Details match stored wallet contents. Final handover pending SHO sign-off.',
      },
    ],
  },
  {
    id: 'lp-003',
    token: 'TN-CBE-LP-2026-0374',
    propertyName: 'Gold Chain with Peacock Pendant (22 Karat, 16 Grams)',
    propertyCategory: 'Valuables & Jewelry',
    propertyDescription: 'Traditional 22K yellow gold rope chain, 16 grams net weight, featuring a finely crafted peacock pendant with miniature synthetic ruby eye stones. Hallmark "916 HM" stamped on clasp.',
    propertyImages: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611591475874-98448f72c050?w=800&auto=format&fit=crop&q=80',
    ],
    brand: 'Kalyan Jewellers Hallmark',
    color: 'Yellow Gold',
    serialImei: 'Hallmark ID: KJ-CBE-916-4190',
    identifyingMarks: 'Small repaired soldering link near the clasp junction. Micro ruby stone in pendant eye.',
    condition: 'Good, unbroken clasp, weighed on calibrated digital jeweler scale at station: 16.04g.',
    lostDateTime: '2026-09-13 11:30 AM',
    foundLocation: 'Arulmigu Koniamman Temple Outer Prakaram, Near Sannidhi Pillar #4, Town Hall',
    coordinates: { latitude: 10.9967, longitude: 76.9628 },
    citizenDetails: {
      name: 'Mrs. Jayalakshmi Sundaram',
      phone: '+91 94421 88304',
      aadhaarNumber: 'XXXX-XXXX-6712',
      address: 'Door No. 44, Vysial Street, Town Hall, Coimbatore - 641001',
      surrenderStatement: 'Spotted gleaming object on temple stone pathway after crowd dispersed following noon deeparadhana. Immediately handed to station duty officer.',
    },
    custodyStation: {
      stationName: 'B-1 Bazaar Police Station (Town Hall)',
      malkhanaLocation: 'Strong Room Locker #G-04 • Seal Tag #LP-GOLD-374',
      registerEntryNo: 'CBE-BAZ-LPR-2026-0651',
      receivingOfficer: {
        name: 'Insp. A. Radhakrishnan',
        rank: 'Inspector of Police (Law & Order)',
        policeId: 'POL-2105',
        phone: '+91 94441 23000',
      },
    },
    submissionDate: '2026-09-13 12:15 PM',
    status: 'Owner Found / Claimed',
    claimantDetails: {
      claimantName: 'Mrs. Annapoorni Venkataraman',
      claimantPhone: '+91 98430 77123',
      aadhaarNumber: 'XXXX-XXXX-1144',
      claimDate: '2026-09-14 10:00 AM',
      claimStatement: 'Lost during daughter’s wedding temple darshan on 13th Sept. Produced original Kalyan Jewellers purchase tax invoice #CBE-88912 dated 14-Nov-2023 with matching 16.04g weight and photograph.',
      verificationStatus: 'Restitution Approved',
      verificationOfficer: 'Insp. A. Radhakrishnan',
    },
    remarks: [
      {
        id: 'rem-1',
        date: '2026-09-13 12:30 PM',
        author: 'Insp. A. Radhakrishnan',
        text: 'Item tested by certified government appraiser Mr. D. Narayanan: 22K 916 purity confirmed, 16.04 grams. Deposited in Strong Room Locker #G-04.',
      },
      {
        id: 'rem-2',
        date: '2026-09-14 11:30 AM',
        author: 'Insp. A. Radhakrishnan',
        text: 'Owner Annapoorni produced original purchase invoice with photographic proof. Both parties signed restitution panchnama in presence of 2 independent witnesses. Property formally restituted.',
      },
    ],
  },
];

let lostProperties = [];
let listeners = [];

const notifyListeners = () => {
  listeners.forEach((cb) => {
    try {
      cb([...lostProperties]);
    } catch (e) {
      console.error('Error notifying lost property listener:', e);
    }
  });
};

const getFullImageUrl = (imgPath) => {
  if (!imgPath) return null;
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) return imgPath;
  const base = (API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '');
  return `${base}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;
};

/**
 * Format a PostgreSQL row from table lost_properties to UI model
 */
const formatRow = (row) => {
  const imageUrl = getFullImageUrl(row.property_image);
  const fallbackImages = [
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80',
  ];

  return {
    id: String(row.id),
    token: row.token,
    propertyName: row.property_name || row.display_name || row.property_description?.split('.')[0] || row.property_category || 'Recovered Item',
    propertyCategory: row.property_category || 'Electronics & Gadgets',
    propertyDescription: row.property_description || row.property_name || '',
    propertyImages: imageUrl ? [imageUrl] : fallbackImages,
    brand: row.property_name?.split(' ')[0] || 'N/A',
    color: 'Standard',
    serialImei: row.serial_imei_number || 'N/A',
    identifyingMarks: row.remarks || 'Logged in Central Property Custody Registry',
    condition: 'Intact in safe custody',
    lostDateTime: `${row.found_date ? String(row.found_date).slice(0, 10) : ''} ${row.found_time || ''}`.trim() || 'Today',
    foundLocation: row.lost_found_location || 'Coimbatore Jurisdiction',
    coordinates: {
      latitude: parseFloat(row.latitude) || 11.0065,
      longitude: parseFloat(row.longitude) || 76.9782,
    },
    citizenDetails: {
      name: row.citizen_name || 'Police Patrol Recovery',
      phone: row.contact_number || row.officer_phone || '+91 94440 00000',
      aadhaarNumber: 'Verified',
      address: 'Coimbatore',
      surrenderStatement: row.remarks || 'Surrendered to police custody for safe retention and public claim.',
    },
    custodyStation: {
      stationName: row.station_name || 'B-2 R.S. Puram Police Station',
      malkhanaLocation: row.custody_details || 'Property Vault A • Locker #07',
      registerEntryNo: row.token,
      receivingOfficer: {
        name: row.officer_name || 'Duty Station Officer',
        rank: 'Sub-Inspector of Police',
        policeId: row.officer_badge || row.officer_police_id || 'POL-DUTY',
        phone: row.officer_phone || '+91 94441 23001',
      },
    },
    submissionDate: row.created_at ? new Date(row.created_at).toLocaleString() : '',
    status: row.status === 'SUBMITTED' ? 'Submitted / In Custody' :
            row.status === 'UNDER_VERIFICATION' ? 'Claim Verification' :
            row.status === 'FOUND' || row.status === 'RETURNED' ? 'Owner Found / Claimed' :
            row.status === 'CLOSED' ? 'Unclaimed / Safe Vault' :
            row.status.replace(/_/g, ' '),
    claimantDetails: (() => {
      if (!row.claim_verification_notes) return null;
      try {
        const parsed = JSON.parse(row.claim_verification_notes);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
      return {
        claimantName: 'Claimant under review',
        claimStatement: row.claim_verification_notes,
        verificationStatus: 'Under Review',
      };
    })(),
    remarks: row.remarks ? [
      {
        id: 'rem-1',
        date: new Date(row.updated_at || row.created_at).toLocaleString(),
        author: row.officer_name || 'Admin Central',
        text: row.remarks,
      }
    ] : [],
  };
};

export const fetchLostProperties = async () => {
  try {
    const res = await apiGet('/lost-property');
    if (res && Array.isArray(res.data)) {
      lostProperties = res.data.map(formatRow);
      notifyListeners();
      return [...lostProperties];
    }
  } catch (err) {
    console.warn('[LOST PROPERTY FETCH FALLBACK]:', err.message);
  }
  notifyListeners();
  return [...lostProperties];
};

export const subscribeToLostPropertyUpdates = (callback) => {
  listeners.push(callback);
  callback([...lostProperties]);
  fetchLostProperties().then((data) => callback(data)).catch(() => {});
  return () => {
    listeners = listeners.filter((cb) => cb !== callback);
  };
};

export const getLostPropertyStats = () => {
  const total = lostProperties.length;
  const inCustody = lostProperties.filter((p) => p.status === 'Submitted / In Custody').length;
  const claimVerification = lostProperties.filter((p) => p.status === 'Claim Verification').length;
  const claimed = lostProperties.filter((p) => p.status === 'Owner Found / Claimed').length;
  const unclaimed = lostProperties.filter((p) => p.status === 'Unclaimed / Safe Vault').length;

  return {
    total,
    inCustody,
    claimVerification,
    claimed,
    unclaimed,
  };
};

/**
 * Update the lifecycle status of a lost property record in PostgreSQL.
 * Supports updating claimant details when owner is found / claimed.
 */
export const updateLostPropertyStatus = async (id, newStatus, resolutionNotes = '', claimantInfo = null) => {
  const dbStatus = newStatus === 'Submitted / In Custody' ? 'SUBMITTED' :
                   newStatus === 'Claim Verification' ? 'UNDER_VERIFICATION' :
                   newStatus === 'Owner Found / Claimed' ? 'FOUND' :
                   newStatus === 'Unclaimed / Safe Vault' ? 'CLOSED' :
                   newStatus.toUpperCase().replace(/\s+/g, '_');

  await apiPatch(`/lost-property/${id}/status`, {
    status: dbStatus,
    remarks: resolutionNotes || `Status updated to ${newStatus}`,
    claimNotes: claimantInfo ? JSON.stringify(claimantInfo) : null,
  });

  // Update local state immediately
  lostProperties = lostProperties.map((prop) => {
    if (String(prop.id) !== String(id)) return prop;

    const newRemarks = [...(prop.remarks || [])];
    if (resolutionNotes) {
      newRemarks.push({
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString(),
        author: 'Admin Central',
        text: `[Status Updated to ${newStatus}] ${resolutionNotes}`,
      });
    }

    return {
      ...prop,
      status: newStatus,
      claimantDetails: claimantInfo || prop.claimantDetails,
      remarks: newRemarks,
    };
  });

  notifyListeners();
  return lostProperties.find((p) => String(p.id) === String(id));
};

/**
 * Transfer property custody to another police station or central vault
 */
export const transferPropertyCustody = async (id, newStationName, newMalkhanaLocation, transferReason = '') => {
  const custodyDetails = `${newStationName} • ${newMalkhanaLocation}`;
  const remarksText = `[Custody Transferred] Moved to ${newStationName} (${newMalkhanaLocation}). Reason: ${transferReason || 'Administrative custody consolidation'}`;

  try {
    await apiPatch(`/lost-property/${id}/status`, {
      status: 'SUBMITTED',
      custodyDetails,
      remarks: remarksText,
    });
  } catch (err) {
    console.warn('[TRANSFER CUSTODY API WARNING]:', err.message);
  }

  lostProperties = lostProperties.map((prop) => {
    if (prop.id !== id) return prop;

    const newRemarks = [...(prop.remarks || [])];
    newRemarks.push({
      id: `rem-${Date.now()}`,
      date: new Date().toLocaleString(),
      author: 'Admin Central',
      text: remarksText,
    });

    return {
      ...prop,
      custodyStation: {
        ...prop.custodyStation,
        stationName: newStationName,
        malkhanaLocation: newMalkhanaLocation,
      },
      remarks: newRemarks,
    };
  });

  notifyListeners();
  return lostProperties.find((p) => p.id === id);
};

/**
 * Add a remark / audit note to a lost property record
 */
export const addLostPropertyRemark = async (id, text, author = 'Admin Central') => {
  try {
    await apiPatch(`/lost-property/${id}/status`, {
      status: 'SUBMITTED',
      remarks: text,
    });
  } catch (err) {
    console.warn('[ADD REMARK API WARNING]:', err.message);
  }

  lostProperties = lostProperties.map((prop) => {
    if (prop.id !== id) return prop;

    const newRemarks = [
      ...(prop.remarks || []),
      {
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString(),
        author,
        text,
      },
    ];

    return {
      ...prop,
      remarks: newRemarks,
    };
  });

  notifyListeners();
  return lostProperties.find((p) => p.id === id);
};
