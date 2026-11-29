// src/services/donationSponsorService.js
// Module 11: Sponsors & Civic Donations Management Service
import { apiGet, apiPost, apiPatch } from './apiClient';
//
// Allows Admin to manage organizations/individuals offering donations or support to the police.
// Handles Organization Credentials, Verification, Donation Specifications, Acceptance/Rejection,
// Unit/Department Allocation, Contact Triggers, Remarks, and Chronological Audit History.

export const DONATION_STATUSES = [
  'ALL',
  'Submitted / Pending Review',
  'Under Review',
  'Accepted / Approved',
  'Assigned to Unit',
  'Handed Over / Completed',
  'Rejected',
];

export const DONATION_TYPES = [
  'ALL',
  'Equipment & Surveillance',
  'Patrol Vehicles & Mobility',
  'Medical & Emergency Aid',
  'IT & Tech Infrastructure',
  'Station Renovation & Amenities',
  'Financial Grant / Welfare Fund',
  'Community Relief & Logistics',
  'Other Support',
];

export const POLICE_UNITS_DEPARTMENTS = [
  'City Central Police Control Room',
  'Coimbatore City Traffic Police Wing',
  'Cyber Crime Investigation Cell',
  'Armed Reserve (AR) Motor Transport Unit',
  'All-Women Police Stations (AWPS Network)',
  'Modern Control Room & Drone Surveillance Squad',
  'B-1 Bazaar Police Station (Town Hall)',
  'B-2 R.S. Puram Police Station',
  'B-3 Kattoor Police Station (Gandhipuram)',
  'B-4 Peelamedu Police Station',
  'Law & Order West Sub-Division',
];

const INITIAL_SPONSOR_DONATIONS = [
  {
    id: 'spon-001',
    token: 'TN-CBE-SPON-2026-0101',
    
    // Organization Details
    organization: {
      name: 'Roots CSR Foundation (Roots Industries India)',
      type: 'Corporate CSR Wing',
      contactPerson: 'K. Ramachandran (Head of CSR & Community Welfare)',
      contactNumber: '+91 98422 10850',
      email: 'csr.initiatives@rootsindustries.com',
      address: 'Roots Towers, R.K.G. Industrial Estate, Ganapathy, Coimbatore - 641006',
      registrationDetails: 'CIN: U27104TZ1985PLC001633 • CSR-1 Reg: CSR00018421 • PAN: AAACR1842K • 80G Compliant',
      website: 'https://www.rootsindustries.com/csr',
      isVerified: true,
      verificationBadge: 'Verified Corporate CSR Partner',
      verificationDate: '2026-08-10',
      verificationOfficer: 'Joint Commissioner of Police (Admin)',
    },

    // Donation Details
    donation: {
      willingToDonate: 'Complete turnkey provision of 10 Electric Patrol Scooters with integrated police siren, wireless beacons, and fast-charging docks.',
      type: 'Patrol Vehicles & Mobility',
      description: '10 Units of Ather 450X Custom Police Edition Electric Two-Wheelers equipped with dual flashing LED strobe lights, compact PA siren system, waterproof document trunk, and GPS telematics. Fully sponsored for 3 years comprehensive maintenance & insurance.',
      quantity: '10 Electric Scooters + 5 Fast DC Chargers',
      estimatedValue: '₹16,50,000',
      purpose: 'Rapid response mobility for Women Police Beat Officers & patrolling in dense market lanes of Town Hall, Gandhipuram, and RS Puram.',
      preferredStationUnit: 'All-Women Police Stations (AWPS Network) & Traffic Wing',
      proposedDate: '2026-10-02', // Gandhi Jayanti Handover
      additionalRemarks: 'Delivery directly to Armed Reserve grounds. Company engineers will provide 2-day operational training and helmet kits for designated officers.',
      attachments: [
        { name: 'Ather_Police_Fleet_Spec_Sheet.pdf', size: '2.4 MB' },
        { name: 'CSR_Board_Sanction_Resolution.pdf', size: '1.1 MB' },
        { name: 'Three_Year_Free_AMC_Letter.pdf', size: '940 KB' },
      ],
    },

    status: 'Accepted / Approved',
    assignedUnit: {
      unitName: 'All-Women Police Stations (AWPS Network)',
      assignedBy: 'Commissioner of Police, Coimbatore City',
      assignedDate: '2026-09-12',
      inChargeOfficer: 'ACP M. Meenakshi (Women & Child Safety Wing)',
      handoverLocation: 'Armed Reserve Police Grounds, PRS Campus',
    },

    adminRemarks: [
      {
        id: 'rem-1',
        date: '2026-09-08 11:30 AM',
        author: 'Admin Central',
        text: 'Proposal received via Coimbatore Police Civic Partnership Portal. Documentation verified against MCA CSR registry.',
      },
      {
        id: 'rem-2',
        date: '2026-09-12 03:45 PM',
        author: 'Commissioner of Police',
        text: 'Proposal approved with commendation. Allocated to AWPS unit for beat patrol. Form 80G donation receipt sanctioned.',
      },
    ],

    history: [
      { step: 'Proposal Submitted', date: '2026-09-08 10:15 AM', status: 'Submitted / Pending Review', notes: 'Initial submission by Roots CSR Foundation' },
      { step: 'Organization Verified', date: '2026-09-09 02:00 PM', status: 'Under Review', notes: 'Corporate registration & CSR-1 confirmed genuine' },
      { step: 'Proposal Accepted', date: '2026-09-12 03:45 PM', status: 'Accepted / Approved', notes: 'Board approval granted by City Police HQ' },
      { step: 'Assigned to Unit', date: '2026-09-14 11:00 AM', status: 'Assigned to Unit', notes: 'Designated for All-Women Police Patrol Beat' },
    ],

    submissionDate: '2026-09-08 10:15 AM',
  },
  {
    id: 'spon-002',
    token: 'TN-CBE-SPON-2026-0102',
    
    organization: {
      name: 'Rotary Club of Coimbatore Central (Trust)',
      type: 'Philanthropic Trust / NGO',
      contactPerson: 'Rtn. Dr. S. Balasubramanian (President & Project Chairman)',
      contactNumber: '+91 94430 45192',
      email: 'president@rotarycoimbatorecentral.org',
      address: 'Rotary Community Hall, Race Course Road, Coimbatore - 641018',
      registrationDetails: 'Trust Reg No: 412/1982 • NGO Darpan ID: TN/2017/0154921 • 12A/80G Reg: CIT/CBE/12A/89',
      website: 'https://www.rotarycoimbatorecentral.org',
      isVerified: true,
      verificationBadge: 'Verified Rotary Partner',
      verificationDate: '2026-07-22',
      verificationOfficer: 'DCP Headquarters',
    },

    donation: {
      willingToDonate: '50 High-Definition Night-Vision Body Worn Cameras with 6-bay automated docking and video archiving servers.',
      type: 'Equipment & Surveillance',
      description: '50 Transcend DrivePro Body 60 police body-worn cameras with 1080p 60fps recording, infrared night vision up to 10 meters, IP67 rugged weatherproofing, tamper-evident AES-256 encryption, and 6-slot docking stations with automated evidence ingest software.',
      quantity: '50 Body Cameras + 5 Docking Stations + 1 Server',
      estimatedValue: '₹9,80,000',
      purpose: 'Enforcement transparency, officer safety, and unalterable audio-video evidence during traffic enforcement and night vehicle checks.',
      preferredStationUnit: 'Coimbatore City Traffic Police Wing',
      proposedDate: '2026-09-28',
      additionalRemarks: 'Rotary technical volunteers will assist Police IT Wing with docking server installation and training for 100 frontline traffic police personnel.',
      attachments: [
        { name: 'Rotary_Body_Cam_Project_Charter.pdf', size: '1.8 MB' },
        { name: 'Transcend_Body60_Specs.pdf', size: '3.1 MB' },
      ],
    },

    status: 'Under Review',
    assignedUnit: null,

    adminRemarks: [
      {
        id: 'rem-1',
        date: '2026-09-14 09:30 AM',
        author: 'Admin Central',
        text: 'Proposal forwarded to Traffic ACP for technical review regarding compatibility with existing smart police video management system.',
      },
    ],

    history: [
      { step: 'Proposal Submitted', date: '2026-09-14 09:00 AM', status: 'Submitted / Pending Review', notes: 'Submitted by Rotary Central' },
      { step: 'Under Review', date: '2026-09-14 09:30 AM', status: 'Under Review', notes: 'Sent for IT & Traffic Wing technical verification' },
    ],

    submissionDate: '2026-09-14 09:00 AM',
  },
  {
    id: 'spon-003',
    token: 'TN-CBE-SPON-2026-0103',
    
    organization: {
      name: 'Kovai Lifeline Disaster Care Society (NGO)',
      type: 'Registered NGO',
      contactPerson: 'Dr. M. Sangeetha (Secretary & Medical Director)',
      contactNumber: '+91 97899 33412',
      email: 'sangeetha.doc@kovailifeline.org',
      address: '34, Trichy Road, Singanallur, Coimbatore - 641005',
      registrationDetails: 'Tamil Nadu Societies Reg: 148/2004 • NGO Darpan: TN/2019/0228190 • 80G Certified',
      website: 'https://www.kovailifeline.org',
      isVerified: true,
      verificationBadge: 'Verified Emergency Healthcare NGO',
      verificationDate: '2026-06-15',
      verificationOfficer: 'ACP Central Crime Branch',
    },

    donation: {
      willingToDonate: '25 Automated External Defibrillator (AED) Trauma Resuscitation Kits with BLS First Responder Backpacks for highway and city patrol cars.',
      type: 'Medical & Emergency Aid',
      description: '25 Philips HeartStart FRx automated portable defibrillators designed for emergency use by non-medical first responders. Includes CPR metronome, paediatric key, heavy-duty trauma shears, tourniquets, and oxygen bag in reflective high-visibility tactical bag.',
      quantity: '25 AED Devices & Trauma Backpacks',
      estimatedValue: '₹14,50,000',
      purpose: 'Immediate golden-hour cardiac and accident resuscitation by Highway Patrol & Cheetah Beat Officers prior to ambulance arrival.',
      preferredStationUnit: 'City Central Police Control Room & Highway Patrols',
      proposedDate: '2026-10-15',
      additionalRemarks: 'NGO will conduct certified American Heart Association BLS training for 60 patrol officers at no cost.',
      attachments: [
        { name: 'AED_Medical_Kit_Standardization.pdf', size: '1.5 MB' },
        { name: 'First_Responder_Training_Plan.pdf', size: '890 KB' },
      ],
    },

    status: 'Accepted / Approved',
    assignedUnit: {
      unitName: 'City Central Police Control Room (Cheetah Mobile Units)',
      assignedBy: 'DCP Traffic & Safety',
      assignedDate: '2026-09-15',
      inChargeOfficer: 'Inspector P. Arumugam (Patrol Dispatch)',
      handoverLocation: 'Police Control Room, Commissioner Office Complex',
    },

    adminRemarks: [
      {
        id: 'rem-1',
        date: '2026-09-11 10:00 AM',
        author: 'Admin Central',
        text: 'Medical committee of Police Hospital reviewed equipment specs and recommended unanimous acceptance.',
      },
      {
        id: 'rem-2',
        date: '2026-09-15 04:00 PM',
        author: 'DCP Headquarters',
        text: 'MOU drafted for training and periodic battery replacement. Assigned to 25 Cheetah patrol units.',
      },
    ],

    history: [
      { step: 'Proposal Submitted', date: '2026-09-10 11:30 AM', status: 'Submitted / Pending Review', notes: 'Initial offer by Kovai Lifeline' },
      { step: 'Medical Review Passed', date: '2026-09-11 02:15 PM', status: 'Under Review', notes: 'Police surgeon clearance granted' },
      { step: 'Approved by HQ', date: '2026-09-15 04:00 PM', status: 'Accepted / Approved', notes: 'Assigned to Cheetah Emergency Patrols' },
    ],

    submissionDate: '2026-09-10 11:30 AM',
  },
  {
    id: 'spon-004',
    token: 'TN-CBE-SPON-2026-0104',
    
    organization: {
      name: 'TexCity Textile Merchants & Exporters Chamber',
      type: 'Trade & Commerce Association',
      contactPerson: 'Thiru. N. Soundararajan (Honorary General Secretary)',
      contactNumber: '+91 98431 77200',
      email: 'secretary@texcitychamber.org',
      address: 'TexChamber Bhavan, D.B. Road, RS Puram, Coimbatore - 641002',
      registrationDetails: 'Trade Assoc Reg: TN-CBE-SOC-1976-54 • PAN: AAAAT4491N',
      website: 'https://www.texcitychamber.org',
      isVerified: true,
      verificationBadge: 'Verified Trade Chamber',
      verificationDate: '2026-05-18',
      verificationOfficer: 'DCP Law & Order',
    },

    donation: {
      willingToDonate: 'Modernization and child-friendly visitor waiting lounge renovation at B-1 Town Hall and B-2 RS Puram Police Stations.',
      type: 'Station Renovation & Amenities',
      description: 'Turnkey renovation of public reception areas: Ergonomic cushioned steel waiting benches (40 seating capacity), UV water purification kiosks, air-conditioned mother-and-child nursing cubicle, informational LED display boards, and solar inverter backup (5kVA).',
      quantity: '2 Station Reception Lounges Renovated',
      estimatedValue: '₹8,20,000',
      purpose: 'Enhancing civic comfort, dignity, and accessibility for visiting senior citizens, women, and children seeking police assistance.',
      preferredStationUnit: 'B-1 Bazaar Police Station (Town Hall) & B-2 R.S. Puram Police Station',
      proposedDate: '2026-10-20',
      additionalRemarks: 'Chamber contractors will execute work without disrupting regular police station operations. Zero financial burden on state exchequer.',
      attachments: [
        { name: 'Architectural_Layout_Reception_Plan.pdf', size: '4.2 MB' },
        { name: 'Cost_Estimate_Bill_of_Quantities.pdf', size: '1.3 MB' },
      ],
    },

    status: 'Assigned to Unit',
    assignedUnit: {
      unitName: 'B-1 Bazaar Police Station & B-2 R.S. Puram Police Station',
      assignedBy: 'ACP Law & Order West',
      assignedDate: '2026-09-16',
      inChargeOfficer: 'Station House Officers of B-1 and B-2',
      handoverLocation: 'Station Premises',
    },

    adminRemarks: [
      {
        id: 'rem-1',
        date: '2026-09-16 11:30 AM',
        author: 'Admin Central',
        text: 'Site inspection completed by Police Housing Corporation liaison. Clearance granted for reception modifications.',
      },
    ],

    history: [
      { step: 'Proposal Submitted', date: '2026-09-12 04:00 PM', status: 'Submitted / Pending Review', notes: 'Submitted by TexCity Chamber' },
      { step: 'Site Verification', date: '2026-09-14 10:30 AM', status: 'Under Review', notes: 'Inspection by West Zone ACP' },
      { step: 'Proposal Approved', date: '2026-09-16 11:30 AM', status: 'Accepted / Approved', notes: 'Formal NOC issued for renovation' },
      { step: 'Assigned to Stations', date: '2026-09-16 02:00 PM', status: 'Assigned to Unit', notes: 'SHOs of B-1 and B-2 notified' },
    ],

    submissionDate: '2026-09-12 04:00 PM',
  },
  {
    id: 'spon-005',
    token: 'TN-CBE-SPON-2026-0105',
    
    organization: {
      name: 'CyberDefend Technologies Pvt Ltd',
      type: 'Private Tech Corporation',
      contactPerson: 'Arun V. Prakash (Chief Technology Officer)',
      contactNumber: '+91 99400 66521',
      email: 'csr@cyberdefend.in',
      address: 'Level 4, Tidel Park, Civil Aerodrome Post, Coimbatore - 641014',
      registrationDetails: 'CIN: U72900TZ2021PTC035128 • PAN: AAACC7820Q',
      website: 'https://www.cyberdefend.in',
      isVerified: false,
      verificationBadge: null,
      verificationDate: null,
      verificationOfficer: null,
    },

    donation: {
      willingToDonate: '15 High-Performance Forensic Workstations with dual 4K monitors and high-speed enterprise NAS storage.',
      type: 'IT & Tech Infrastructure',
      description: '15 Dell Precision 5860 Tower Workstations (Intel Xeon, 64GB DDR5 ECC RAM, RTX 4000 GPU) optimized for digital evidence examination, mobile data extraction, and deep-fake video analysis, accompanied by 64TB Synology RackStation NAS.',
      quantity: '15 Workstations + 1 RackStation NAS',
      estimatedValue: '₹22,00,000',
      purpose: 'Equipping the City Cyber Crime Investigation Wing to accelerate financial fraud tracing and mobile device forensics.',
      preferredStationUnit: 'Cyber Crime Investigation Cell',
      proposedDate: '2026-11-01',
      additionalRemarks: 'Requires dedicated air-conditioned lab space and 3-phase power supply.',
      attachments: [
        { name: 'Hardware_Specifications_Tender_Grade.pdf', size: '2.1 MB' },
      ],
    },

    status: 'Submitted / Pending Review',
    assignedUnit: null,

    adminRemarks: [
      {
        id: 'rem-1',
        date: '2026-09-16 09:15 AM',
        author: 'Admin Central',
        text: 'New submission received. Organization verification pending with Registrar of Companies (ROC) portal.',
      },
    ],

    history: [
      { step: 'Proposal Submitted', date: '2026-09-16 09:15 AM', status: 'Submitted / Pending Review', notes: 'Initial submission pending org verification' },
    ],

    submissionDate: '2026-09-16 09:15 AM',
  },
  {
    id: 'spon-006',
    token: 'TN-CBE-SPON-2026-0106',
    
    organization: {
      name: 'M. Anandhakumar (Philanthropist / Industrialist)',
      type: 'Individual Benefactor',
      contactPerson: 'M. Anandhakumar (Managing Director, Kovai Castings)',
      contactNumber: '+91 98421 55901',
      email: 'anandhakumar@kovaicastings.com',
      address: '18, Avinashi Road, Peelamedu, Coimbatore - 641004',
      registrationDetails: 'Aadhaar Verified: XXXX-XXXX-7102 • PAN: AKIPA4910M',
      website: '',
      isVerified: true,
      verificationBadge: 'Verified Individual Benefactor',
      verificationDate: '2026-04-10',
      verificationOfficer: 'Commissioner of Police',
    },

    donation: {
      willingToDonate: 'Direct financial donation of ₹5,00,000 to the Coimbatore City Police Children Higher Education & Welfare Fund.',
      type: 'Financial Grant / Welfare Fund',
      description: 'Pure corpus grant dedicated to merit scholarships for children of constables and head constables pursuing medical, engineering, and polytechnic studies.',
      quantity: '₹5,00,000 Cheque / RTGS',
      estimatedValue: '₹5,00,000',
      purpose: 'Police family welfare, children education grants, and healthcare relief for families of deceased officers.',
      preferredStationUnit: 'City Central Police Control Room / Armed Reserve Welfare',
      proposedDate: '2026-09-25',
      additionalRemarks: 'Demand draft prepared in favour of "The Commissioner of Police Welfare Fund, Coimbatore City". Exempt under 80G.',
      attachments: [
        { name: 'Cheque_Copy_and_Letter_of_Gift.pdf', size: '780 KB' },
      ],
    },

    status: 'Accepted / Approved',
    assignedUnit: {
      unitName: 'Armed Reserve (AR) Welfare & HQ Fund',
      assignedBy: 'Commissioner of Police',
      assignedDate: '2026-09-16',
      inChargeOfficer: 'Welfare Officer & AO Police Commissioner Office',
      handoverLocation: 'Commissioner Office Chamber',
    },

    adminRemarks: [
      {
        id: 'rem-1',
        date: '2026-09-16 12:00 PM',
        author: 'Admin Central',
        text: 'Cheque verified by Accounts Officer. Official 80G tax exemption receipt generated.',
      },
    ],

    history: [
      { step: 'Proposal Submitted', date: '2026-09-15 03:00 PM', status: 'Submitted / Pending Review', notes: 'Submitted by donor' },
      { step: 'Accounts Clearance', date: '2026-09-16 11:30 AM', status: 'Under Review', notes: 'Bank details verified' },
      { step: 'Accepted & Assigned', date: '2026-09-16 12:00 PM', status: 'Accepted / Approved', notes: 'Corpus sanctioned to Police Welfare Fund' },
    ],

    submissionDate: '2026-09-15 03:00 PM',
  },
];

// Reactive in-memory store
let sponsorDonations = [];
let listeners = [];

const notifyListeners = () => {
  listeners.forEach((cb) => {
    try {
      cb([...sponsorDonations]);
    } catch (e) {
      console.error('Error notifying sponsor donation listener:', e);
    }
  });
};

const mapDbRow = (row) => {
  const formattedStatus =
    row.status === 'SUBMITTED' ? 'Submitted / Pending Review' :
    row.status === 'UNDER_REVIEW' ? 'Under Review' :
    row.status === 'APPROVED' ? 'Accepted / Approved' :
    row.status === 'DONATION_RECEIVED' ? 'Assigned to Unit' :
    row.status === 'COMPLETED' ? 'Handed Over / Completed' :
    row.status === 'REJECTED' ? 'Rejected' : (row.status || 'Submitted / Pending Review');

  const estimatedVal = row.estimated_value
    ? `₹${parseFloat(row.estimated_value).toLocaleString('en-IN')}`
    : 'Not Specified';

  const donationObj = {
    willingToDonate: row.description || row.support_type || 'Civic Support Contribution',
    type: row.support_type || 'General Support',
    supportType: row.support_type || 'General Support',
    title: row.description?.slice(0, 50) || row.support_type || 'Civic Support',
    description: row.description || 'Community police welfare contribution',
    quantity: row.approx_quantity || '1 Unit',
    estimatedValue: estimatedVal,
    purpose: row.purpose || 'Civic infrastructure & public safety support',
    preferredStationUnit: row.preferred_department || row.station_name || 'Coimbatore City Police HQ',
    targetDepartment: row.preferred_department || row.station_name || 'Coimbatore City Police HQ',
    proposedDate: row.proposed_date ? String(row.proposed_date).slice(0, 10) : (row.created_at ? String(row.created_at).slice(0, 10) : ''),
    additionalRemarks: row.admin_remarks || '',
    attachments: [],
  };

  return {
    id: String(row.id),
    token: row.token || `TN-KVK-SPN-${row.id}`,
    organization: {
      name: row.org_name || 'Civic Partner Organization',
      type: row.org_type || 'Corporate CSR Wing',
      contactPerson: row.contact_person || 'Representative',
      contactNumber: row.contact_number || 'N/A',
      email: row.email || 'Not Provided',
      address: row.address || 'Coimbatore',
      registrationDetails: row.registration_id || 'Registration Details on File',
      website: row.website_social || '',
      isVerified: !!row.is_verified,
      verificationBadge: row.is_verified ? 'Verified Partner' : null,
      verificationDate: row.verified_at ? String(row.verified_at).slice(0, 10) : '',
      verificationOfficer: row.verified_by ? `Admin #${row.verified_by}` : null,
      verificationNotes: row.verification_notes || '',
    },
    donation: donationObj,
    supportDetails: donationObj,
    status: formattedStatus,
    assignedUnit: (row.status === 'DONATION_RECEIVED' || row.status === 'COMPLETED' || row.preferred_department) ? {
      unitName: row.preferred_department || row.station_name || 'District Police HQ',
      assignedBy: 'Commissioner of Police',
      assignedDate: row.created_at ? String(row.created_at).slice(0, 10) : '',
      inChargeOfficer: 'Designated SHO',
      handoverLocation: 'Police Commissioner Office',
    } : null,
    adminRemarks: row.admin_remarks ? [
      {
        id: 'rem-db',
        date: new Date(row.updated_at || row.created_at || Date.now()).toLocaleString(),
        author: 'Admin Central',
        text: row.admin_remarks,
      }
    ] : [],
    history: [
      {
        step: 'Proposal Submitted',
        date: row.created_at ? new Date(row.created_at).toLocaleString() : '',
        status: formattedStatus,
        notes: 'Logged into Central PostgreSQL database.',
      }
    ],
    submissionDate: row.created_at ? new Date(row.created_at).toLocaleString() : '',
  };
};

export const fetchSponsorDonations = async () => {
  try {
    const res = await apiGet('/sponsors');
    if (res && Array.isArray(res.data)) {
      sponsorDonations = res.data.map(mapDbRow);
      notifyListeners();
      return [...sponsorDonations];
    }
  } catch (err) {
    console.warn('[SPONSORS FETCH FALLBACK]:', err.message);
  }
  return [...sponsorDonations];
};

export const subscribeToSponsorDonationUpdates = (callback) => {
  listeners.push(callback);
  callback([...sponsorDonations]);
  fetchSponsorDonations().then((d) => callback(d)).catch(() => {});
  return () => {
    listeners = listeners.filter((cb) => cb !== callback);
  };
};

export const getSponsorDonationStats = () => {
  const total = sponsorDonations.length;
  const pending = sponsorDonations.filter((d) => d.status === 'Submitted / Pending Review').length;
  const underReview = sponsorDonations.filter((d) => d.status === 'Under Review').length;
  const accepted = sponsorDonations.filter((d) => d.status === 'Accepted / Approved').length;
  const assigned = sponsorDonations.filter((d) => d.status === 'Assigned to Unit').length;
  const completed = sponsorDonations.filter((d) => d.status === 'Handed Over / Completed').length;
  const rejected = sponsorDonations.filter((d) => d.status === 'Rejected').length;
  const verifiedOrgs = sponsorDonations.filter((d) => d.organization.isVerified).length;

  return {
    total,
    pending,
    underReview,
    accepted,
    assigned,
    completed,
    rejected,
    verifiedOrgs,
  };
};

/**
 * Toggle or set organization verification status
 */
export const verifyOrganization = async (id, isVerified, verificationBadge = 'Verified Partner', notes = '') => {
  try {
    await apiPatch(`/sponsors/${id}/verify`, {
      isVerified,
      notes: `${verificationBadge}${notes ? ' - ' + notes : ''}`,
    });
  } catch (err) {
    console.warn('[VERIFY SPONSOR API WARNING]:', err.message);
  }

  sponsorDonations = sponsorDonations.map((item) => {
    if (item.id !== id) return item;

    const newRemarks = [...(item.adminRemarks || [])];
    const newHistory = [...(item.history || [])];

    if (isVerified) {
      newRemarks.push({
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString(),
        author: 'Admin Central',
        text: `[Organization Verified] Credentials verified. Badge awarded: ${verificationBadge}. ${notes}`,
      });
      newHistory.push({
        step: 'Organization Verified',
        date: new Date().toLocaleString(),
        status: item.status,
        notes: `Verified by Admin. Badge: ${verificationBadge}`,
      });
    } else {
      newRemarks.push({
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString(),
        author: 'Admin Central',
        text: `[Verification Revoked / Pending] ${notes || 'Organization verification set to pending.'}`,
      });
    }

    return {
      ...item,
      organization: {
        ...item.organization,
        isVerified,
        verificationBadge: isVerified ? verificationBadge : null,
        verificationDate: isVerified ? new Date().toISOString().split('T')[0] : null,
        verificationOfficer: isVerified ? 'Admin Central Police Portal' : null,
      },
      adminRemarks: newRemarks,
      history: newHistory,
    };
  });

  notifyListeners();
  return sponsorDonations.find((d) => d.id === id);
};

/**
 * Update the overall donation status (e.g., Accept, Reject, Under Review, Completed)
 */
export const updateDonationStatus = async (id, newStatus, notes = '') => {
  const dbStatus = newStatus === 'Submitted / Pending Review' ? 'SUBMITTED' :
                   newStatus === 'Under Review' ? 'UNDER_REVIEW' :
                   newStatus === 'Accepted / Approved' ? 'APPROVED' :
                   newStatus === 'Assigned to Unit' ? 'DONATION_RECEIVED' :
                   newStatus === 'Handed Over / Completed' ? 'COMPLETED' :
                   newStatus === 'Rejected' ? 'REJECTED' : 'SUBMITTED';

  try {
    await apiPatch(`/sponsors/${id}/status`, {
      status: dbStatus,
      adminRemarks: notes,
    });
  } catch (err) {
    console.warn('[UPDATE SPONSOR API WARNING]:', err.message);
  }

  sponsorDonations = sponsorDonations.map((item) => {
    if (item.id !== id) return item;

    const newRemarks = [...(item.adminRemarks || [])];
    const newHistory = [...(item.history || [])];

    if (notes) {
      newRemarks.push({
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString(),
        author: 'Admin Central',
        text: `[Status: ${newStatus}] ${notes}`,
      });
    }

    newHistory.push({
      step: `Status -> ${newStatus}`,
      date: new Date().toLocaleString(),
      status: newStatus,
      notes: notes || `Donation status updated to ${newStatus}`,
    });

    return {
      ...item,
      status: newStatus,
      adminRemarks: newRemarks,
      history: newHistory,
    };
  });

  notifyListeners();
  return sponsorDonations.find((d) => d.id === id);
};

/**
 * Assign an accepted donation to a specific police department or unit
 */
export const assignDonationToUnit = async (id, unitName, inChargeOfficer = '', handoverLocation = '', notes = '') => {
  try {
    await apiPatch(`/sponsors/${id}/status`, {
      status: 'DONATION_RECEIVED',
      preferredDepartment: unitName,
      adminRemarks: `[Assigned to Unit] Allocated to: ${unitName}. Officer In-Charge: ${inChargeOfficer || 'Designated SHO'}. ${notes}`,
    });
  } catch (err) {
    console.warn('[ASSIGN UNIT SPONSOR API WARNING]:', err.message);
  }

  sponsorDonations = sponsorDonations.map((item) => {
    if (item.id !== id) return item;

    const newRemarks = [...(item.adminRemarks || [])];
    const newHistory = [...(item.history || [])];

    newRemarks.push({
      id: `rem-${Date.now()}`,
      date: new Date().toLocaleString(),
      author: 'Admin Central',
      text: `[Assigned to Unit] Allocated to: ${unitName}. Officer In-Charge: ${inChargeOfficer || 'Designated SHO'}. ${notes}`,
    });

    newHistory.push({
      step: 'Assigned to Unit',
      date: new Date().toLocaleString(),
      status: 'Assigned to Unit',
      notes: `Allocated to ${unitName}`,
    });

    return {
      ...item,
      status: 'Assigned to Unit',
      assignedUnit: {
        unitName,
        assignedBy: 'Commissioner of Police (Admin)',
        assignedDate: new Date().toISOString().split('T')[0],
        inChargeOfficer: inChargeOfficer || 'Designated Sub-Divisional Officer',
        handoverLocation: handoverLocation || 'District Police HQ',
      },
      adminRemarks: newRemarks,
      history: newHistory,
    };
  });

  notifyListeners();
  return sponsorDonations.find((d) => d.id === id);
};

/**
 * Add a remark / audit note to a donation record
 */
export const addDonationRemark = async (id, text, author = 'Admin Central') => {
  try {
    await apiPatch(`/sponsors/${id}/status`, {
      adminRemarks: text,
    });
  } catch (err) {
    console.warn('[ADD REMARK SPONSOR API WARNING]:', err.message);
  }

  sponsorDonations = sponsorDonations.map((item) => {
    if (item.id !== id) return item;

    const newRemarks = [
      ...(item.adminRemarks || []),
      {
        id: `rem-${Date.now()}`,
        date: new Date().toLocaleString(),
        author,
        text,
      },
    ];

    return {
      ...item,
      adminRemarks: newRemarks,
    };
  });

  notifyListeners();
  return sponsorDonations.find((d) => d.id === id);
};
