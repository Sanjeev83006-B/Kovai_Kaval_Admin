// src/services/eventPermissionService.js
// Event Permission Service — Civic Assemblies, Processions & Public Event Registry
import { apiGet, apiPost, apiPatch } from './apiClient';

export const EVENT_PERMISSION_STATUSES = [
  'ALL',
  'Submitted',
  'Under Review',
  'Field Verification',
  'Approved',
  'Rejected',
  'Event Completed',
  'Closed',
];

export const EVENT_TYPES = [
  'ALL',
  'Religious Procession',
  'Sports / Marathon',
  'Public Assembly / Rally',
  'Cultural / Concert',
  'Exhibition / Expo',
];

const INITIAL_EVENT_PERMISSIONS = [
  {
    id: 'evt-001',
    token: 'TN-CBE-EVT-2026-0812',
    eventName: 'Arulmigu Koniamman Car Festival & Temple Procession',
    eventType: 'Religious Procession',
    headOrganizer: 'S. Shanmugam (Trustee, Festival Committee)',
    headOrganizerContact: '+91 94432 78190',
    organizerEmail: 'koniamman.committee@kovai.org',
    organizerAddress: 'No. 45, Big Bazaar Street, Town Hall, Coimbatore - 641001',
    eventLocation: 'Arulmigu Koniamman Temple Grounds & Surrounding Arterial Roads',
    eventJurisdiction: 'B-1 Bazaar Police Station (Town Hall)',
    coordinates: { latitude: 10.9967, longitude: 76.9628 },
    eventDate: '2026-10-14',
    startTime: '06:00 AM',
    endTime: '01:30 PM',
    route: {
      hasRoute: true,
      startPoint: 'Koniamman Temple Main Gopuram (Big Bazaar St)',
      waypoints: [
        'Raja Street Junction',
        'Oppanakara Street Cross',
        'Vysial Street Intersection',
        'Town Hall Clock Tower',
      ],
      endPoint: 'Koniamman Temple South Sannidhi',
      distanceKm: '3.8 km',
      corridors: 'Big Bazaar St -> Raja St -> Oppanakara St -> Vysial St -> Temple',
      roadClosureNotes: 'Vehicular diversion advised at Town Hall junction between 07:00 AM and 01:00 PM.',
    },
    crowdInfo: {
      totalPeople: 15000,
      maleCount: 9200,
      femaleCount: 5800,
      vipGuests: 'City Mayor, HR&CE Joint Commissioner, Local Ward Councillors',
      volunteerCount: 80,
    },
    previousRelatedEvents: 'Conducted annually during Panguni/Chithirai for the past 42 years with peaceful completion and zero communal or law & order incidents.',
    additionalInfo: 'Traditional temple wooden chariot decorated with flowers will be drawn by devotees. 80 volunteers in yellow reflective vests deployed for queue & barrier management. Temporary medical aid post requested near Raja St junction. Two ambulances stationed on standby.',
    submittedDocuments: [
      { id: 'doc-1', name: 'HR_and_CE_Department_NOC.pdf', type: 'PDF', size: '2.1 MB', uploadDate: '2026-09-15' },
      { id: 'doc-2', name: 'Corporation_Sanitation_Clearance.pdf', type: 'PDF', size: '1.4 MB', uploadDate: '2026-09-15' },
      { id: 'doc-3', name: 'Procession_Chariot_Route_Map.pdf', type: 'PDF', size: '3.2 MB', uploadDate: '2026-09-16' },
      { id: 'doc-4', name: 'Organizer_Aadhaar_ID_Proof.pdf', type: 'PDF', size: '890 KB', uploadDate: '2026-09-14' },
      { id: 'doc-5', name: 'Fire_Rescue_Safety_Readiness.pdf', type: 'PDF', size: '1.8 MB', uploadDate: '2026-09-16' },
    ],
    submissionDate: '2026-09-16 10:45 AM',
    status: 'Field Verification',
    stageIndex: 2,
  },
  {
    id: 'evt-002',
    token: 'TN-CBE-EVT-2026-0825',
    eventName: 'Coimbatore Peace & Fitness Half Marathon 2026',
    eventType: 'Sports / Marathon',
    headOrganizer: 'Dr. Kavitha Sundaram (Director, Kovai Runners Club)',
    headOrganizerContact: '+91 98421 34910',
    organizerEmail: 'contact@kovairunners.in',
    organizerAddress: 'Suite 204, Brookefields Plaza, Krishnaswamy Road, Coimbatore - 641001',
    eventLocation: 'Race Course Promenade & Outer Ring Circuit, Coimbatore',
    eventJurisdiction: 'B-2 R.S. Puram / Race Course Police Station',
    coordinates: { latitude: 11.0065, longitude: 76.9782 },
    eventDate: '2026-10-25',
    startTime: '05:00 AM',
    endTime: '09:30 AM',
    route: {
      hasRoute: true,
      startPoint: 'Race Course Thomas Park (Near Police Commissioner Office)',
      waypoints: [
        'All India Radio Junction',
        'Collectorate Link Road',
        'Stanes School Corner',
        'CSIR Road Loop',
        'South India Textile Research Loop',
      ],
      endPoint: 'Race Course Thomas Park Amphitheatre',
      distanceKm: '21.1 km Half Marathon & 10 km Loop',
      corridors: 'Thomas Park -> Circuit Loop -> Avinashi Rd Overbridge lane -> Return',
      roadClosureNotes: 'One lane of Race Course ring road reserved for runners from 05:00 AM to 08:30 AM.',
    },
    crowdInfo: {
      totalPeople: 4500,
      maleCount: 2800,
      femaleCount: 1700,
      vipGuests: 'District Collector, Coimbatore Corporation Commissioner, Arjuna Awardee Athletes',
      volunteerCount: 120,
    },
    previousRelatedEvents: 'Fifth consecutive edition. 2025 marathon concluded with 3,800 participants. Awarded best organized civic sporting run in Tamil Nadu.',
    additionalInfo: '6 water hydration stations with electrolyte drinks. 3 mobile Apollo Hospital cardiac ambulances following the runners. Timing chip bibs provided to all runners. Sound system limited to start/finish line acoustic speakers operating under 60 dB.',
    submittedDocuments: [
      { id: 'doc-6', name: 'Marathon_Route_GPS_Elevation.pdf', type: 'PDF', size: '4.5 MB', uploadDate: '2026-09-12' },
      { id: 'doc-7', name: 'Coimbatore_Corporation_Road_NOC.pdf', type: 'PDF', size: '1.9 MB', uploadDate: '2026-09-13' },
      { id: 'doc-8', name: 'Hospital_Emergency_TieUp_Letter.pdf', type: 'PDF', size: '1.1 MB', uploadDate: '2026-09-13' },
      { id: 'doc-9', name: 'Public_Liability_Insurance_Bond.pdf', type: 'PDF', size: '2.8 MB', uploadDate: '2026-09-14' },
    ],
    submissionDate: '2026-09-12 04:20 PM',
    status: 'Approved',
    stageIndex: 3,
  },
  {
    id: 'evt-003',
    token: 'TN-CBE-EVT-2026-0831',
    eventName: 'Kongu Agro-Tech & Farmers Public Expo 2026',
    eventType: 'Exhibition / Expo',
    headOrganizer: 'M. Duraisamy (President, Tamil Nadu Farmers & Agri Council)',
    headOrganizerContact: '+91 97890 12345',
    organizerEmail: 'agriexpo.kongu@tnfarmers.org',
    organizerAddress: 'Agri Federation Complex, Avinashi Road, Peelamedu, Coimbatore - 641004',
    eventLocation: 'CODISSIA Trade Fair Complex (Halls A, B & Open Grounds), Avinashi Road',
    eventJurisdiction: 'B-4 Peelamedu Police Station',
    coordinates: { latitude: 11.0289, longitude: 77.0375 },
    eventDate: '2026-11-05',
    startTime: '09:00 AM',
    endTime: '07:00 PM',
    route: {
      hasRoute: false,
      startPoint: 'Static Venue (CODISSIA Complex)',
      waypoints: [],
      endPoint: 'Static Venue (CODISSIA Complex)',
      distanceKm: 'N/A (Stationary Exhibition)',
      corridors: 'Gated Exhibition Complex with Internal Parking for 1,200 vehicles',
      roadClosureNotes: 'No road closures requested. Traffic marshals at Gate 1 and Gate 3 on Avinashi Road.',
    },
    crowdInfo: {
      totalPeople: 8500,
      maleCount: 5600,
      femaleCount: 2900,
      vipGuests: 'Minister of Agriculture, TNAU Vice Chancellor, District Agri Officers',
      volunteerCount: 65,
    },
    previousRelatedEvents: 'Annual expo running for 12 years. High turnout of farming community across Western Tamil Nadu districts.',
    additionalInfo: 'Tractor demonstration zone demarcated with steel safety railings. Fire extinguishers and water mist hydrants verified at all stalls. Private security personnel numbering 45 stationed across entrance gates. CCTV coverage active in all 3 halls.',
    submittedDocuments: [
      { id: 'doc-10', name: 'CODISSIA_Venue_Booking_Confirmation.pdf', type: 'PDF', size: '2.3 MB', uploadDate: '2026-09-16' },
      { id: 'doc-11', name: 'Fire_and_Rescue_Inspection_Certificate.pdf', type: 'PDF', size: '1.7 MB', uploadDate: '2026-09-16' },
      { id: 'doc-12', name: 'Electrical_Inspectorate_Approval.pdf', type: 'PDF', size: '2.0 MB', uploadDate: '2026-09-17' },
      { id: 'doc-13', name: 'Traffic_Management_Internal_Plan.pdf', type: 'PDF', size: '3.1 MB', uploadDate: '2026-09-17' },
    ],
    submissionDate: '2026-09-17 09:15 AM',
    status: 'Under Review',
    stageIndex: 1,
  },
  {
    id: 'evt-004',
    token: 'TN-CBE-EVT-2026-0840',
    eventName: 'State Graduate Teachers Association Awareness Rally',
    eventType: 'Public Assembly / Rally',
    headOrganizer: 'P. Balasubramanian (General Secretary, CBE Teachers Guild)',
    headOrganizerContact: '+91 94862 55678',
    organizerEmail: 'teachers.guild.cbe@gmail.com',
    organizerAddress: '12-A, Old Post Office Road, Gandhipuram, Coimbatore - 641012',
    eventLocation: 'From V.O.C. Park Grounds to District Collectorate South Gate',
    eventJurisdiction: 'B-3 Kattoor / Central Police Station',
    coordinates: { latitude: 11.0076, longitude: 76.9691 },
    eventDate: '2026-10-08',
    startTime: '10:30 AM',
    endTime: '01:00 PM',
    route: {
      hasRoute: true,
      startPoint: 'V.O.C. Park Main Entrance (Park Gate Rd)',
      waypoints: [
        'Geetha Hall Road',
        'State Bank of India Junction',
        'Railway Station Northern Underpass',
      ],
      endPoint: 'District Collectorate South Demonstration Enclosure',
      distanceKm: '2.2 km',
      corridors: 'VOC Park -> Geetha Hall Rd -> State Bank Rd -> Collectorate',
      roadClosureNotes: 'Rolling traffic hold requested during procession movement across Geetha Hall junction.',
    },
    crowdInfo: {
      totalPeople: 1200,
      maleCount: 650,
      femaleCount: 550,
      vipGuests: 'Association State President, Educational Forum Convenors',
      volunteerCount: 40,
    },
    previousRelatedEvents: 'Organized memorandum submission in 2024 with 800 teachers. Non-violent democratic demonstration completed without traffic stoppage.',
    additionalInfo: 'Procession will march in double columns on the left shoulder of State Bank Road. No sound amplification vehicles; only handheld bullhorns with audio below 65 dB. Placards will focus exclusively on educational cadre demands. 40 designated marshals in white armbands.',
    submittedDocuments: [
      { id: 'doc-14', name: 'Demonstration_Declaration_Affidavit.pdf', type: 'PDF', size: '1.2 MB', uploadDate: '2026-09-17' },
      { id: 'doc-15', name: 'March_Route_Map_Layout.pdf', type: 'PDF', size: '2.6 MB', uploadDate: '2026-09-17' },
      { id: 'doc-16', name: 'Organizer_Government_Teacher_ID.pdf', type: 'PDF', size: '750 KB', uploadDate: '2026-09-17' },
    ],
    submissionDate: '2026-09-17 01:30 PM',
    status: 'Submitted',
    stageIndex: 0,
  },
  {
    id: 'evt-005',
    token: 'TN-CBE-EVT-2026-0798',
    eventName: 'South Indian Indie Music Fest & Open Air Concert',
    eventType: 'Cultural / Concert',
    headOrganizer: 'R. Vignesh (Managing Partner, Pulse Beats Events)',
    headOrganizerContact: '+91 99524 99011',
    organizerEmail: 'vignesh@pulsebeatsevents.com',
    organizerAddress: '88, 100 Feet Road, Gandhipuram 4th Cross, Coimbatore - 641012',
    eventLocation: 'Hindusthan College Open Air Grounds, Nava India, Avinashi Road',
    eventJurisdiction: 'E-1 Ramanathapuram Police Station',
    coordinates: { latitude: 11.0182, longitude: 77.0019 },
    eventDate: '2026-10-18',
    startTime: '06:30 PM',
    endTime: '11:45 PM',
    route: {
      hasRoute: false,
      startPoint: 'Static Venue (Hindusthan College Grounds)',
      waypoints: [],
      endPoint: 'Static Venue (Hindusthan College Grounds)',
      distanceKm: 'N/A (Concert Venue)',
      corridors: 'Gated college grounds on Nava India arterial road',
      roadClosureNotes: 'Heavy crowd ingress anticipated near Nava India signal.',
    },
    crowdInfo: {
      totalPeople: 6000,
      maleCount: 3800,
      femaleCount: 2200,
      vipGuests: 'Popular Playback Singers & Independent Music Artists',
      volunteerCount: 50,
    },
    previousRelatedEvents: 'Organized in 2025 at private convention centre with moderate footfall.',
    additionalInfo: 'High-wattage acoustic line-array speakers proposed until 11:45 PM. Ticketed commercial event with online booking. Proposed stage size 40ft x 60ft with lighting trusses.',
    submittedDocuments: [
      { id: 'doc-17', name: 'Venue_Authorization_Letter.pdf', type: 'PDF', size: '1.5 MB', uploadDate: '2026-09-10' },
      { id: 'doc-18', name: 'Sound_Equipment_Acoustic_Specs.pdf', type: 'PDF', size: '2.2 MB', uploadDate: '2026-09-10' },
      { id: 'doc-19', name: 'Commercial_Entertainment_Tax_Receipt.pdf', type: 'PDF', size: '1.1 MB', uploadDate: '2026-09-11' },
    ],
    submissionDate: '2026-09-10 11:15 AM',
    status: 'Rejected',
    stageIndex: 3,
  },
  {
    id: 'evt-006',
    token: 'TN-CBE-EVT-2026-0780',
    eventName: 'District Inter-School Athletic Torch Procession',
    eventType: 'Sports / Marathon',
    headOrganizer: 'S. Muthuvel (Secretary, Coimbatore District Sports Council)',
    headOrganizerContact: '+91 94425 67801',
    organizerEmail: 'sports.council.cbe@gov.in',
    organizerAddress: 'Nehru Stadium Sports Pavilion, VOC Park, Coimbatore - 641018',
    eventLocation: 'From Nehru Stadium to RS Puram Corporation Sports Ground',
    eventJurisdiction: 'B-1 Bazaar / B-2 R.S. Puram Police Stations',
    coordinates: { latitude: 11.0084, longitude: 76.9635 },
    eventDate: '2026-09-14',
    startTime: '07:30 AM',
    endTime: '10:00 AM',
    route: {
      hasRoute: true,
      startPoint: 'Nehru Stadium Gate 2',
      waypoints: [
        'Court Road Cross',
        'State Bank of India Corner',
        'Diwan Bahadur Road Entrance',
      ],
      endPoint: 'RS Puram Corporation Sports Ground',
      distanceKm: '3.4 km',
      corridors: 'Nehru Stadium -> Court Rd -> DB Rd -> RS Puram Ground',
      roadClosureNotes: 'Rolling police escort provided during torch relay.',
    },
    crowdInfo: {
      totalPeople: 850,
      maleCount: 480,
      femaleCount: 370,
      vipGuests: 'District Sports Officer, Senior Athletic Coaches',
      volunteerCount: 30,
    },
    previousRelatedEvents: 'Conducted biennially without incident. Fully escorted by traffic police pilot patrol.',
    additionalInfo: 'Student athlete torchbearers escorted by 2 police interceptor motorcycles. Ceremony concluded peacefully on 14th Sept. Final report archived in departmental database.',
    submittedDocuments: [
      { id: 'doc-20', name: 'School_Education_Dept_Permit.pdf', type: 'PDF', size: '1.3 MB', uploadDate: '2026-09-08' },
      { id: 'doc-21', name: 'Student_Safety_and_Medical_Plan.pdf', type: 'PDF', size: '1.6 MB', uploadDate: '2026-09-08' },
      { id: 'doc-22', name: 'Completion_Verification_Report.pdf', type: 'PDF', size: '1.8 MB', uploadDate: '2026-09-14' },
    ],
    submissionDate: '2026-09-08 10:00 AM',
    status: 'Event Completed',
    stageIndex: 4,
  },
];

const mapDbRow = (row) => ({
  id: String(row.id),
  token: row.token,
  eventName: row.event_name,
  eventType: row.event_type,
  headOrganizer: row.organizer_name,
  headOrganizerContact: row.organizer_phone,
  organizerEmail: 'organizer@coimbatore.gov.in',
  organizerAddress: row.organizer_address || 'Coimbatore',
  eventLocation: row.location,
  eventJurisdiction: row.station_name || 'Coimbatore City Police',
  coordinates: {
    latitude: parseFloat(row.latitude) || 10.9967,
    longitude: parseFloat(row.longitude) || 76.9628,
  },
  eventDate: row.event_date ? row.event_date.slice(0, 10) : '',
  startTime: row.start_time || '08:00 AM',
  endTime: row.end_time || '05:00 PM',
  route: (() => {
    const rd = (row.route_details && typeof row.route_details === 'object') ? row.route_details : {};
    const waypoints = Array.isArray(rd.waypoints) ? rd.waypoints : [];
    const hasRoute = typeof rd.hasRoute === 'boolean' ? rd.hasRoute : Boolean(rd.route || (rd.start && rd.end && rd.start !== rd.end) || waypoints.length > 0);
    return {
      hasRoute,
      startPoint: rd.startPoint || rd.start || row.location || 'Coimbatore',
      waypoints,
      endPoint: rd.endPoint || rd.end || row.location || 'Coimbatore',
      distanceKm: rd.distanceKm || '0 km',
      corridors: rd.corridors || rd.route || row.location || 'Designated Venue',
      roadClosureNotes: rd.roadClosureNotes || 'Standard public safety guidelines apply.',
    };
  })(),
  crowdInfo: {
    totalPeople: row.expected_crowd_total || 500,
    maleCount: row.expected_crowd_male || 300,
    femaleCount: row.expected_crowd_female || 200,
    vipGuests: 'Dignitaries on record',
    volunteerCount: 20,
  },
  previousRelatedEvents: row.previous_events_details || 'Recorded on police registry.',
  additionalInfo: row.additional_info || 'Administrative review completed.',
  submittedDocuments: [
    { id: 'doc-db', name: 'Event_Sanction_Application.pdf', type: 'PDF', size: '1.2 MB', uploadDate: row.created_at ? row.created_at.slice(0, 10) : '' }
  ],
  submissionDate: row.created_at ? new Date(row.created_at).toLocaleString() : '',
  status: row.status === 'SUBMITTED' ? 'Submitted' :
          row.status === 'UNDER_REVIEW' ? 'Under Review' :
          row.status === 'FIELD_VERIFICATION' ? 'Field Verification' :
          row.status === 'APPROVED' ? 'Approved' :
          row.status === 'REJECTED' ? 'Rejected' :
          row.status === 'EVENT_COMPLETED' ? 'Event Completed' :
          row.status === 'CLOSED' ? 'Closed' : row.status,
  stageIndex: row.status === 'SUBMITTED' ? 0 :
              row.status === 'UNDER_REVIEW' ? 1 :
              row.status === 'FIELD_VERIFICATION' ? 2 :
              row.status === 'APPROVED' ? 3 : 4,
});

let eventPermissionsState = [];
let subscribers = [];

const notifySubscribers = () => {
  subscribers.forEach((cb) => {
    try {
      cb([...eventPermissionsState]);
    } catch (e) {
      console.warn('Error in event subscriber:', e);
    }
  });
};

export const fetchEventPermissions = async () => {
  try {
    const res = await apiGet('/event-permissions');
    if (res && Array.isArray(res.data)) {
      eventPermissionsState = res.data.map(mapDbRow);
      notifySubscribers();
      return [...eventPermissionsState];
    }
  } catch (err) {
    console.warn('[EVENT PERMISSIONS FETCH FALLBACK]:', err.message);
  }
  return [...eventPermissionsState];
};

export const subscribeToEventPermissionUpdates = (callback) => {
  subscribers.push(callback);
  callback([...eventPermissionsState]);
  fetchEventPermissions().then((d) => callback(d)).catch(() => {});
  return () => {
    subscribers = subscribers.filter((cb) => cb !== callback);
  };
};

export const getEventPermissionStats = () => {
  const total = eventPermissionsState.length;
  const submitted = eventPermissionsState.filter((e) => e.status === 'Submitted').length;
  const underReview = eventPermissionsState.filter((e) => e.status === 'Under Review').length;
  const fieldVerification = eventPermissionsState.filter((e) => e.status === 'Field Verification').length;
  const approved = eventPermissionsState.filter((e) => e.status === 'Approved').length;
  const rejected = eventPermissionsState.filter((e) => e.status === 'Rejected').length;
  const completed = eventPermissionsState.filter((e) => e.status === 'Event Completed').length;
  const closed = eventPermissionsState.filter((e) => e.status === 'Closed').length;

  return {
    total,
    submitted,
    underReview,
    fieldVerification,
    approved,
    rejected,
    completed,
    closed,
  };
};
