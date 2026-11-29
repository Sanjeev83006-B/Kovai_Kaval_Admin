/**
 * Reports Service
 * Fully unified Master Case Dossier synchronizing with Central PostgreSQL Backend (/reports and operational endpoints)
 * Covers all 10 Operational Modules:
 * - Incidents (/incidents)
 * - Complaints (/complaints)
 * - Emergency SOS (/sos)
 * - Locked House (/locked-homes)
 * - Senior Citizen (/senior-citizens)
 * - Women Safety (/women-safety)
 * - Cyber Fraud (/cyber-fraud)
 * - Lost & Found (/lost-property)
 * - Event Permissions (/event-permissions)
 * - Safety Support & Threat (/safety-support)
 * - Civic Sponsors (/sponsors)
 */

import { apiGet, API_BASE_URL, getAuthToken } from './apiClient';

export const getReports = async (searchQuery = '', categoryFilter = 'All Categories') => {
  try {
    // 1. Primary: Use dedicated high-performance backend master reports aggregator
    const queryParams = [];
    if (categoryFilter && categoryFilter !== 'All Categories') {
      queryParams.push(`category=${encodeURIComponent(categoryFilter)}`);
    }
    if (searchQuery) {
      queryParams.push(`search=${encodeURIComponent(searchQuery)}`);
    }
    const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';

    const backendReportsRes = await apiGet(`/reports${queryString}`).catch(() => null);

    if (backendReportsRes && Array.isArray(backendReportsRes.data)) {
      return backendReportsRes.data.map((item) => ({
        id: `rep-${item.id}`,
        originalId: item.id,
        itemType: (item.category_group || 'GENERAL').toUpperCase().replace(/\s+/g, '_'),
        status: item.status || 'ACTIVE',
        title: item.title || item.type || 'Police Record',
        type: item.type || item.category_group || 'Case Record',
        categoryGroup: item.category_group || 'General',
        caseId: item.case_no || `REC-2026-${item.id}`,
        date: item.created_at ? new Date(item.created_at).toLocaleString() : '',
        desc: item.description || 'Registered in Coimbatore Police administrative ecosystem.',
        stationName: item.station_name || 'Coimbatore City Police HQ',
        officerName: item.officer_name || 'Assigned Officer / Patrol',
        latitude: parseFloat(item.latitude) || 11.0168,
        longitude: parseFloat(item.longitude) || 76.9558,
        priority: item.priority || 'MEDIUM',
      }));
    }

    // 2. Secondary Comprehensive Multi-Endpoint Parallel Fallback
    const [
      incRes, cmpRes, sosRes, lhRes, scRes,
      wsRes, cfRes, lpRes, epRes, ssRes, spRes
    ] = await Promise.all([
      apiGet('/incidents').catch(() => ({ data: [] })),
      apiGet('/complaints').catch(() => ({ data: [] })),
      apiGet('/sos').catch(() => ({ data: [] })),
      apiGet('/locked-homes').catch(() => ({ data: [] })),
      apiGet('/senior-citizens').catch(() => ({ data: [] })),
      apiGet('/women-safety').catch(() => ({ data: [] })),
      apiGet('/cyber-fraud').catch(() => ({ data: [] })),
      apiGet('/lost-property').catch(() => ({ data: [] })),
      apiGet('/event-permissions').catch(() => ({ data: [] })),
      apiGet('/safety-support').catch(() => ({ data: [] })),
      apiGet('/sponsors').catch(() => ({ data: [] })),
    ]);

    const incidents = (incRes?.data || []).map((i) => ({
      id: `inc-${i.id}`, originalId: i.id, itemType: 'INCIDENT', status: i.status || 'ACTIVE',
      title: i.category || 'Incident Report', type: i.category || 'General Incident', categoryGroup: 'Incidents',
      caseId: i.incident_id || `INC-${i.id}`, date: i.created_at ? new Date(i.created_at).toLocaleString() : '',
      desc: i.description || 'Police incident report.', stationName: i.station_name || 'Coimbatore City Police',
      officerName: i.officer_name || 'Investigating Officer', latitude: parseFloat(i.latitude) || 11.0168, longitude: parseFloat(i.longitude) || 76.9558,
      priority: i.priority || 'MEDIUM',
    }));

    const complaints = (cmpRes?.data || []).map((c) => ({
      id: `cmp-${c.id}`, originalId: c.id, itemType: 'COMPLAINT', status: c.status || 'PENDING',
      title: c.subject || 'Public Grievance', type: 'Grievance Petition', categoryGroup: 'Complaints',
      caseId: c.petition_no || `PET-${c.id}`, date: c.created_at ? new Date(c.created_at).toLocaleString() : '',
      desc: c.description || 'Citizen grievance petition.', stationName: c.station_name || 'Central Grievance Cell',
      officerName: c.officer_name || 'Enquiry Officer', latitude: 11.0021, longitude: 76.9691,
      priority: 'MEDIUM',
    }));

    const sosList = (sosRes?.data || []).map((s) => ({
      id: `sos-${s.id}`, originalId: s.id, itemType: 'EMERGENCY_SOS', status: s.status || 'ACTIVE',
      title: `SOS: ${s.citizen_name}`, type: 'Emergency Distress', categoryGroup: 'Emergency SOS',
      caseId: s.sos_id || `SOS-${s.id}`, date: s.created_at ? new Date(s.created_at).toLocaleString() : '',
      desc: `Distress alert at ${s.address}. Phone: ${s.citizen_phone}`, stationName: s.station_name || 'Patrol Unit',
      officerName: 'Patrol Dispatch', latitude: parseFloat(s.latitude) || 11.0168, longitude: parseFloat(s.longitude) || 76.9558,
      priority: 'CRITICAL',
    }));

    const lockedHomes = (lhRes?.data || []).map((l) => ({
      id: `lh-${l.id}`, originalId: l.id, itemType: 'LOCKED_HOME', status: l.status || 'SUBMITTED',
      title: `Surveillance: ${l.citizen_name}`, type: 'Vacation Surveillance', categoryGroup: 'Locked House',
      caseId: l.token || `LH-${l.id}`, date: l.created_at ? new Date(l.created_at).toLocaleString() : '',
      desc: `${l.house_address}. Dates: ${l.from_date?.slice(0, 10)} to ${l.end_date?.slice(0, 10)}`, stationName: l.station_name || 'Beat Station',
      officerName: l.officer_name || 'Patrol Officer', latitude: parseFloat(l.latitude) || 11.0068, longitude: parseFloat(l.longitude) || 76.9492,
      priority: 'HIGH',
    }));

    const seniorCitizens = (scRes?.data || []).map((s) => ({
      id: `sc-${s.id}`, originalId: s.id, itemType: 'SENIOR_CITIZEN', status: s.status || 'REGISTERED',
      title: `Welfare: ${s.senior_citizen_name}`, type: 'Welfare Protection', categoryGroup: 'Senior Citizen',
      caseId: s.token || `SC-${s.id}`, date: s.created_at ? new Date(s.created_at).toLocaleString() : '',
      desc: `${s.address}. Age: ${s.age}. Living: ${s.living_alone ? 'Alone' : 'With Family'}`, stationName: s.station_name || 'Beat Station',
      officerName: s.officer_name || 'Welfare Officer', latitude: parseFloat(s.latitude) || 11.0021, longitude: parseFloat(s.longitude) || 76.9745,
      priority: 'MEDIUM',
    }));

    const womenSafety = (wsRes?.data || []).map((w) => ({
      id: `ws-${w.id}`, originalId: w.id, itemType: 'WOMEN_SAFETY', status: w.status || 'RECEIVED',
      title: `Pink Patrol: ${w.citizen_name}`, type: `Women Assistance (${w.assistance_type})`, categoryGroup: 'Women Safety',
      caseId: w.token || `WS-${w.id}`, date: w.created_at ? new Date(w.created_at).toLocaleString() : '',
      desc: `Option: ${w.assistance_option}. Location: ${w.live_location || 'Coimbatore'}`, stationName: w.station_name || 'Pink Patrol HQ',
      officerName: w.officer_name || 'Pink Patrol Unit', latitude: parseFloat(w.latitude) || 11.0183, longitude: parseFloat(w.longitude) || 76.9682,
      priority: w.emergency_priority || 'HIGH',
    }));

    const cyberFraud = (cfRes?.data || []).map((c) => ({
      id: `cf-${c.id}`, originalId: c.id, itemType: 'CYBER_FRAUD', status: c.status || 'ALERT_RECEIVED',
      title: `Cyber: ${c.complainant_name}`, type: c.incident_type || 'Financial Fraud', categoryGroup: 'Cyber Fraud',
      caseId: c.token || `CF-${c.id}`, date: c.created_at ? new Date(c.created_at).toLocaleString() : '',
      desc: `Defrauded: INR ${c.amount_defrauded}. Txn: ${c.transaction_id || 'N/A'}. 1930 Ack: ${c.ack_1930_number || 'Pending'}`, stationName: 'Cyber Crime Police Station',
      officerName: c.officer_name || 'Cyber Officer', latitude: 11.0016, longitude: 76.9678,
      priority: 'HIGH',
    }));

    const lostProps = (lpRes?.data || []).map((p) => ({
      id: `lp-${p.id}`, originalId: p.id, itemType: 'LOST_PROPERTY', status: p.status || 'SUBMITTED',
      title: `Property: ${p.property_category}`, type: 'Lost & Found', categoryGroup: 'Lost Property',
      caseId: p.token || `LP-${p.id}`, date: p.created_at ? new Date(p.created_at).toLocaleString() : '',
      desc: `${p.property_description}. Location: ${p.lost_found_location}`, stationName: p.station_name || 'Central Custody',
      officerName: p.officer_name || 'Custody Officer', latitude: parseFloat(p.latitude) || 11.0112, longitude: parseFloat(p.longitude) || 76.9421,
      priority: 'LOW',
    }));

    const eventPerms = (epRes?.data || []).map((e) => ({
      id: `ep-${e.id}`, originalId: e.id, itemType: 'EVENT_PERMISSION', status: e.status || 'SUBMITTED',
      title: `Event: ${e.event_name}`, type: e.event_type || 'Public Gathering', categoryGroup: 'Event Permissions',
      caseId: e.token || `EP-${e.id}`, date: e.created_at ? new Date(e.created_at).toLocaleString() : '',
      desc: `Organizer: ${e.organizer_name}. Crowd: ${e.expected_crowd_total}. Location: ${e.location}`, stationName: e.station_name || 'Traffic & Law HQ',
      officerName: e.officer_name || 'Licensing Authority', latitude: parseFloat(e.latitude) || 10.9934, longitude: parseFloat(e.longitude) || 76.9602,
      priority: 'MEDIUM',
    }));

    const safetySupp = (ssRes?.data || []).map((s) => ({
      id: `ss-${s.id}`, originalId: s.id, itemType: 'SAFETY_SUPPORT', status: s.status || 'REQUEST_RECEIVED',
      title: `Escort: ${s.name}`, type: s.category === 'TRAVEL_SAFETY' ? 'Travelling Safety' : 'Threat Support', categoryGroup: 'Safety Support',
      caseId: s.token || `SS-${s.id}`, date: s.created_at ? new Date(s.created_at).toLocaleString() : '',
      desc: `Destination: ${s.destination || s.safety_concern || 'Escort support'}`, stationName: s.station_name || 'Patrol Unit',
      officerName: s.officer_name || 'Escort Officer', latitude: parseFloat(s.latitude) || 10.9982, longitude: parseFloat(s.longitude) || 76.9854,
      priority: 'HIGH',
    }));

    const sponsors = (spRes?.data || []).map((s) => ({
      id: `sp-${s.id}`, originalId: s.id, itemType: 'SPONSOR', status: s.status || 'SUBMITTED',
      title: `Civic Sponsor: ${s.org_name}`, type: s.support_type || 'Civic Support', categoryGroup: 'Civic Sponsors',
      caseId: s.token || `SP-${s.id}`, date: s.created_at ? new Date(s.created_at).toLocaleString() : '',
      desc: `${s.description}. Contact: ${s.contact_person} (${s.contact_number})`, stationName: 'Welfare & CSR Desk',
      officerName: 'Administrative Officer', latitude: 11.0168, longitude: 76.9558,
      priority: 'LOW',
    }));

    let allReports = [
      ...incidents, ...complaints, ...sosList, ...lockedHomes, ...seniorCitizens,
      ...womenSafety, ...cyberFraud, ...lostProps, ...eventPerms, ...safetySupp, ...sponsors
    ];

    if (categoryFilter && categoryFilter !== 'All Categories') {
      const catLower = categoryFilter.toLowerCase();
      allReports = allReports.filter(
        (r) => r.categoryGroup?.toLowerCase() === catLower || r.type?.toLowerCase().includes(catLower)
      );
    }

    if (!searchQuery) return allReports;

    const q = searchQuery.toLowerCase().trim();
    return allReports.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.caseId.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.stationName.toLowerCase().includes(q) ||
        c.officerName.toLowerCase().includes(q)
    );
  } catch (err) {
    console.error('[GET REPORTS ERROR]:', err);
    return [];
  }
};

/**
 * Direct URL for downloading the audit-ready CSV export
 */
export const getExportReportUrl = (searchQuery = '', categoryFilter = 'All Categories') => {
  const queryParams = [];
  if (categoryFilter && categoryFilter !== 'All Categories') {
    queryParams.push(`category=${encodeURIComponent(categoryFilter)}`);
  }
  if (searchQuery) {
    queryParams.push(`search=${encodeURIComponent(searchQuery)}`);
  }
  const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
  return `${API_BASE_URL}/reports/export${queryString}`;
};

/**
 * Download CSV report string
 */
export const exportReportsToCsv = async (searchQuery = '', categoryFilter = 'All Categories') => {
  const url = getExportReportUrl(searchQuery, categoryFilter);
  const token = getAuthToken();
  const headers = {
    'Accept': 'text/csv',
    'ngrok-skip-browser-warning': 'true',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Failed to generate export (Status ${res.status})`);
  }
  return await res.text();
};
