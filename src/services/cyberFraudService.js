import { apiGet, apiPost, apiPatch, apiDelete } from './apiClient';

/**
 * Fetch all Cyber Fraud quick alerts & incident records
 */
export const fetchCyberFraudReports = async (params = {}) => {
  try {
    const res = await apiGet('/cyber-fraud', params);
    if (res && res.success) {
      return res.data || [];
    }
    return [];
  } catch (error) {
    console.error('[CYBER FRAUD SERVICE] fetchCyberFraudReports error:', error);
    throw error;
  }
};

/**
 * Fetch single Cyber Fraud detail by ID
 */
export const getCyberFraudById = async (id) => {
  try {
    const res = await apiGet(`/cyber-fraud/${id}`);
    if (res && res.success) {
      return res.data;
    }
    return null;
  } catch (error) {
    console.error('[CYBER FRAUD SERVICE] getCyberFraudById error:', error);
    throw error;
  }
};

/**
 * Update Cyber Fraud report status (ALERT_RECEIVED, UNDER_INQUIRY, FREEZE_REQUESTED, RESOLVED, CLOSED)
 */
export const updateCyberFraudStatus = async (id, { status, remarks, freezeRequested, ack1930Number } = {}) => {
  try {
    const res = await apiPatch(`/cyber-fraud/${id}/status`, {
      status,
      remarks,
      freezeRequested,
      ack1930Number,
    });
    return res;
  } catch (error) {
    console.error('[CYBER FRAUD SERVICE] updateCyberFraudStatus error:', error);
    throw error;
  }
};

/**
 * Assign Cyber Crime Police Station & Investigation Officer
 */
export const assignCyberFraudOfficer = async (id, { stationId, officerId, remarks } = {}) => {
  try {
    const res = await apiPost(`/cyber-fraud/${id}/assign`, {
      stationId,
      officerId,
      remarks,
    });
    return res;
  } catch (error) {
    console.error('[CYBER FRAUD SERVICE] assignCyberFraudOfficer error:', error);
    throw error;
  }
};

/**
 * Archive / Soft-delete Cyber Fraud report
 */
export const archiveCyberFraudReport = async (id) => {
  try {
    const res = await apiDelete(`/cyber-fraud/${id}`);
    return res;
  } catch (error) {
    console.error('[CYBER FRAUD SERVICE] archiveCyberFraudReport error:', error);
    throw error;
  }
};

/**
 * Create Cyber Fraud quick report (citizen or officer)
 */
export const createCyberFraudReport = async (payload) => {
  try {
    const res = await apiPost('/cyber-fraud', payload);
    return res;
  } catch (error) {
    console.error('[CYBER FRAUD SERVICE] createCyberFraudReport error:', error);
    throw error;
  }
};

export default {
  fetchCyberFraudReports,
  getCyberFraudById,
  updateCyberFraudStatus,
  assignCyberFraudOfficer,
  archiveCyberFraudReport,
  createCyberFraudReport,
};
