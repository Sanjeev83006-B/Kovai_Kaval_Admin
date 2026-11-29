// src/screens/CyberFraudManagementView.js
// Module 10: Cyber Fraud Quick Alert & Bank Account Freeze Management
// 100% Centralized PostgreSQL Database Integration

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Linking,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import {
  fetchCyberFraudReports,
  getCyberFraudById,
  updateCyberFraudStatus,
  assignCyberFraudOfficer,
  archiveCyberFraudReport,
} from '../services/cyberFraudService';
import { fetchPoliceStations } from '../services/officerService';

const { width } = Dimensions.get('window');

// Custom Official Emblem for Cyber Fraud & Financial Crime Cell
export const CyberFraudLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M32 4L54 13.5V31C54 44.5 44.5 56.5 32 60C19.5 56.5 10 44.5 10 31V13.5L32 4Z"
      fill="#0F172A"
      stroke="#06B6D4"
      strokeWidth="2.5"
    />
    <Circle cx="32" cy="28" r="10" stroke="#38BDF8" strokeWidth="2" fill="#1E293B" />
    <Path d="M28 28L31 31L36 25" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Rect x="25" y="38" width="14" height="10" rx="2" fill="#0EA5E9" />
    <Path d="M29 38V35C29 33.34 30.34 32 32 32C33.66 32 35 33.34 35 35V38" stroke="#F8FAFC" strokeWidth="1.8" />
  </Svg>
);

const STATUS_CONFIG = {
  ALERT_RECEIVED: { label: 'Alert Received', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)' },
  UNDER_INQUIRY: { label: 'Under Inquiry', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)' },
  FREEZE_REQUESTED: { label: 'Freeze Requested (1930)', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.15)' },
  RESOLVED: { label: 'Resolved / Recovered', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)' },
  CLOSED: { label: 'Closed', color: '#6B7280', bg: 'rgba(107, 114, 128, 0.15)' },
};

const CyberFraudManagementView = ({ onBackToHub, navigation }) => {
  const { colors, isDark } = useTheme();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reports, setReports] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  // Detail Modal
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  // Bank Freeze Modal
  const [freezeModalVisible, setFreezeModalVisible] = useState(false);
  const [targetFreezeReport, setTargetFreezeReport] = useState(null);
  const [ack1930Input, setAck1930Input] = useState('');
  const [freezeRemarks, setFreezeRemarks] = useState('');
  const [isSubmittingFreeze, setIsSubmittingFreeze] = useState(false);

  // Status Change Modal
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [targetStatusReport, setTargetStatusReport] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusRemarks, setStatusRemarks] = useState('');

  // Assign Officer Modal
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [targetAssignReport, setTargetAssignReport] = useState(null);
  const [stations, setStations] = useState([]);
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [officerIdInput, setOfficerIdInput] = useState('');
  const [assignRemarks, setAssignRemarks] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchCyberFraudReports({
        status: selectedFilter === 'ALL' ? undefined : selectedFilter,
        search: searchQuery.trim() || undefined,
      });
      setReports(data || []);

      const stList = await fetchPoliceStations();
      setStations(stList || []);
    } catch (err) {
      console.error('Error loading cyber fraud records:', err);
      Alert.alert('Data Error', 'Unable to fetch cyber fraud alerts from server.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedFilter, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Stats calculation
  const totalCount = reports.length;
  const freezeCount = reports.filter((r) => r.freeze_requested || r.status === 'FREEZE_REQUESTED').length;
  const underInquiryCount = reports.filter((r) => r.status === 'UNDER_INQUIRY').length;
  const resolvedCount = reports.filter((r) => r.status === 'RESOLVED' || r.status === 'CLOSED').length;

  const handleOpenDetail = (item) => {
    setSelectedReport(item);
    setDetailModalVisible(true);
  };

  const handleOpenFreezeModal = (item) => {
    setTargetFreezeReport(item);
    setAck1930Input(item.ack_1930_number || '');
    setFreezeRemarks(item.remarks || '');
    setFreezeModalVisible(true);
  };

  const handleSubmitFreeze = async () => {
    if (!targetFreezeReport) return;
    try {
      setIsSubmittingFreeze(true);
      await updateCyberFraudStatus(targetFreezeReport.id, {
        status: 'FREEZE_REQUESTED',
        freezeRequested: true,
        ack1930Number: ack1930Input.trim(),
        remarks: freezeRemarks.trim() || 'Bank account freeze initiated via 1930 national cyber crime portal.',
      });
      Alert.alert('Freeze Dispatched', 'Account freeze request has been logged to central database & audit history.');
      setFreezeModalVisible(false);
      loadData();
    } catch (err) {
      Alert.alert('Action Failed', err.message || 'Could not request bank freeze.');
    } finally {
      setIsSubmittingFreeze(false);
    }
  };

  const handleOpenStatusModal = (item) => {
    setTargetStatusReport(item);
    setNewStatus(item.status);
    setStatusRemarks('');
    setStatusModalVisible(true);
  };

  const handleSubmitStatus = async () => {
    if (!targetStatusReport || !newStatus) return;
    try {
      await updateCyberFraudStatus(targetStatusReport.id, {
        status: newStatus,
        remarks: statusRemarks.trim() || `Status updated to ${newStatus}`,
      });
      Alert.alert('Status Updated', `Report status changed to ${newStatus}.`);
      setStatusModalVisible(false);
      loadData();
    } catch (err) {
      Alert.alert('Update Failed', err.message || 'Could not update status.');
    }
  };

  const handleOpenAssignModal = (item) => {
    setTargetAssignReport(item);
    setSelectedStationId(item.station_id || (stations[0] ? stations[0].id : 1));
    setOfficerIdInput(item.assigned_officer_id ? String(item.assigned_officer_id) : '1');
    setAssignRemarks('');
    setAssignModalVisible(true);
  };

  const handleSubmitAssign = async () => {
    if (!targetAssignReport) return;
    try {
      await assignCyberFraudOfficer(targetAssignReport.id, {
        stationId: selectedStationId,
        officerId: officerIdInput ? parseInt(officerIdInput, 10) : null,
        remarks: assignRemarks.trim() || 'Cyber crime investigation officer assigned.',
      });
      Alert.alert('Officer Assigned', 'Assigned officer and station recorded to central registry.');
      setAssignModalVisible(false);
      loadData();
    } catch (err) {
      Alert.alert('Assignment Failed', err.message || 'Could not assign officer.');
    }
  };

  const handleArchive = (item) => {
    Alert.alert(
      'Archive Alert',
      `Are you sure you want to archive cyber fraud report ${item.token}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            try {
              await archiveCyberFraudReport(item.id);
              Alert.alert('Archived', 'Record safely soft-deleted from operational view.');
              loadData();
            } catch (err) {
              Alert.alert('Archive Error', err.message || 'Failed to archive record.');
            }
          },
        },
      ]
    );
  };

  const callNumber = (phone) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('Dialer Error', 'Cannot open telephone dialer.');
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header Bar */}
      <View style={[styles.headerBar, { backgroundColor: colors.cardBackground, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={onBackToHub} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>CYBER FRAUD DESK</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
            1930 Helpline Quick Alert & Account Freezing Registry
          </Text>
        </View>
        <View style={styles.logoBadge}>
          <CyberFraudLogo size={38} />
        </View>
      </View>

      {/* KPI Stats Bar */}
      <View style={styles.statsContainer}>
        <View style={[styles.statBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: '#06B6D4' }]}>{totalCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Alerts</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: '#8B5CF6' }]}>{freezeCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Freeze Dispatched</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: '#F59E0B' }]}>{underInquiryCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Under Inquiry</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: '#10B981' }]}>{resolvedCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Resolved</Text>
        </View>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search token, victim, UTR/Transaction ID, bank..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {['ALL', 'ALERT_RECEIVED', 'FREEZE_REQUESTED', 'UNDER_INQUIRY', 'RESOLVED', 'CLOSED'].map((filter) => {
            const active = selectedFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? '#06B6D4' : colors.cardBackground,
                    borderColor: active ? '#06B6D4' : colors.border,
                  },
                ]}
                onPress={() => setSelectedFilter(filter)}
              >
                <Text style={[styles.filterChipText, { color: active ? '#FFFFFF' : colors.textMuted }]}>
                  {filter.replace(/_/g, ' ')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Report Cards List */}
      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#06B6D4" />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading Cyber Fraud Registry...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {reports.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="shield-checkmark-outline" size={56} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Cyber Fraud Records</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                No reports matching the selected status filter or search parameters.
              </Text>
            </View>
          ) : (
            reports.map((item) => {
              const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.ALERT_RECEIVED;
              return (
                <View
                  key={item.id}
                  style={[styles.reportCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                >
                  {/* Card Top Row: Token & Status */}
                  <View style={styles.cardHeader}>
                    <View style={styles.tokenBox}>
                      <Text style={styles.tokenText}>{item.token}</Text>
                      {item.freeze_requested && (
                        <View style={styles.freezeBadge}>
                          <Ionicons name="snow" size={12} color="#FFFFFF" />
                          <Text style={styles.freezeBadgeText}>FREEZE SENT</Text>
                        </View>
                      )}
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                      <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
                    </View>
                  </View>

                  {/* Victim & Fraud Info */}
                  <View style={styles.cardBody}>
                    <View style={styles.victimRow}>
                      <Text style={[styles.victimName, { color: colors.textPrimary }]}>{item.complainant_name}</Text>
                      <TouchableOpacity
                        style={styles.phoneCallBtn}
                        onPress={() => callNumber(item.complainant_phone)}
                      >
                        <Ionicons name="call" size={14} color="#059669" />
                        <Text style={styles.phoneText}>{item.complainant_phone}</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.detailsGrid}>
                      <View style={styles.detailCol}>
                        <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Fraud Type</Text>
                        <Text style={[styles.detailValue, { color: colors.textPrimary }]}>{item.incident_type}</Text>
                      </View>
                      <View style={styles.detailCol}>
                        <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Amount Defrauded</Text>
                        <Text style={[styles.detailValue, { color: '#EF4444', fontWeight: '700' }]}>
                          ₹{item.amount_defrauded ? Number(item.amount_defrauded).toLocaleString('en-IN') : '0.00'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.detailsGrid}>
                      <View style={styles.detailCol}>
                        <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Bank / Platform</Text>
                        <Text style={[styles.detailValue, { color: colors.textPrimary }]}>
                          {item.bank_platform || 'Not Specified'}
                        </Text>
                      </View>
                      <View style={styles.detailCol}>
                        <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Transaction ID / UTR</Text>
                        <Text style={[styles.detailValue, { color: '#06B6D4' }]}>
                          {item.transaction_id || 'N/A'}
                        </Text>
                      </View>
                    </View>

                    {item.ack_1930_number ? (
                      <View style={styles.ackBanner}>
                        <Ionicons name="receipt-outline" size={14} color="#8B5CF6" />
                        <Text style={styles.ackBannerText}>1930 Portal Ack: {item.ack_1930_number}</Text>
                      </View>
                    ) : null}

                    {item.station_name && (
                      <View style={styles.assignedRow}>
                        <Ionicons name="business-outline" size={13} color={colors.textMuted} />
                        <Text style={[styles.assignedText, { color: colors.textMuted }]}>
                          {item.station_name} | {item.officer_name ? `Off: ${item.officer_name}` : 'Unassigned Officer'}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Actions Bar */}
                  <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                    <TouchableOpacity
                      style={[styles.footerBtn, { backgroundColor: 'rgba(6, 182, 212, 0.12)' }]}
                      onPress={() => handleOpenDetail(item)}
                    >
                      <Ionicons name="eye-outline" size={16} color="#06B6D4" />
                      <Text style={[styles.footerBtnText, { color: '#06B6D4' }]}>Dossier</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.footerBtn, { backgroundColor: 'rgba(139, 92, 246, 0.12)' }]}
                      onPress={() => handleOpenFreezeModal(item)}
                    >
                      <Ionicons name="snow-outline" size={16} color="#8B5CF6" />
                      <Text style={[styles.footerBtnText, { color: '#8B5CF6' }]}>Freeze (1930)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.footerBtn, { backgroundColor: 'rgba(59, 130, 246, 0.12)' }]}
                      onPress={() => handleOpenAssignModal(item)}
                    >
                      <Ionicons name="person-add-outline" size={16} color="#3B82F6" />
                      <Text style={[styles.footerBtnText, { color: '#3B82F6' }]}>Assign</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.footerBtn, { backgroundColor: 'rgba(245, 158, 11, 0.12)' }]}
                      onPress={() => handleOpenStatusModal(item)}
                    >
                      <Ionicons name="sync-outline" size={16} color="#F59E0B" />
                      <Text style={[styles.footerBtnText, { color: '#F59E0B' }]}>Status</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.footerBtn, { backgroundColor: 'rgba(239, 68, 68, 0.12)' }]}
                      onPress={() => handleArchive(item)}
                    >
                      <Ionicons name="archive-outline" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* DETAIL DOSSIER MODAL */}
      <Modal visible={detailModalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>CYBER FRAUD DOSSIER</Text>
                <Text style={{ color: '#06B6D4', fontSize: 13, fontWeight: '600' }}>
                  {selectedReport?.token}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
                <Ionicons name="close-circle" size={28} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 450 }}>
              {selectedReport && (
                <View style={styles.dossierContainer}>
                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Complainant:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textPrimary }]}>
                      {selectedReport.complainant_name} ({selectedReport.complainant_phone})
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Incident Category:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textPrimary }]}>
                      {selectedReport.incident_type}
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Defrauded Amount:</Text>
                    <Text style={[styles.dossierVal, { color: '#EF4444', fontWeight: 'bold' }]}>
                      ₹{selectedReport.amount_defrauded ? Number(selectedReport.amount_defrauded).toLocaleString('en-IN') : '0'}
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Target Bank / Portal:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textPrimary }]}>
                      {selectedReport.bank_platform || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Transaction ID / UTR:</Text>
                    <Text style={[styles.dossierVal, { color: '#06B6D4' }]}>
                      {selectedReport.transaction_id || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Transaction Time:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textPrimary }]}>
                      {selectedReport.fraud_date ? String(selectedReport.fraud_date).slice(0, 10) : 'N/A'}{' '}
                      {selectedReport.fraud_time || ''}
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Suspect Link / Phone:</Text>
                    <Text style={[styles.dossierVal, { color: '#EF4444' }]}>
                      {selectedReport.suspect_phone_url || 'None identified'}
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>1930 Portal Ack:</Text>
                    <Text style={[styles.dossierVal, { color: '#8B5CF6', fontWeight: '600' }]}>
                      {selectedReport.ack_1930_number || 'Freeze not dispatched'}
                    </Text>
                  </View>

                  <View style={styles.dossierRow}>
                    <Text style={styles.dossierLabel}>Modus Operandi:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textPrimary, flex: 1 }]}>
                      {selectedReport.description}
                    </Text>
                  </View>

                  {selectedReport.remarks && (
                    <View style={styles.dossierRow}>
                      <Text style={styles.dossierLabel}>Latest Remarks:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textMuted, flex: 1 }]}>
                        {selectedReport.remarks}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>

            <TouchableOpacity
              style={[styles.closeModalBtn, { backgroundColor: '#06B6D4' }]}
              onPress={() => setDetailModalVisible(false)}
            >
              <Text style={styles.closeModalBtnText}>Dismiss Dossier</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* BANK ACCOUNT FREEZE (1930) MODAL */}
      <Modal visible={freezeModalVisible} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: '#8B5CF6' }]}>REQUEST BANK ACCOUNT FREEZE</Text>
            <Text style={[styles.modalSub, { color: colors.textMuted }]}>
              Immediate dispatch to nodal bank officers via 1930 National Cyber Crime Reporting Portal.
            </Text>

            <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>1930 Portal Acknowledgment No.</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="e.g. 1930-2026-TN-849182"
              placeholderTextColor={colors.textMuted}
              value={ack1930Input}
              onChangeText={setAck1930Input}
            />

            <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>Freeze Directive Remarks</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.textPrimary, borderColor: colors.border, height: 75 }]}
              placeholder="Specify target account, IFSC, or payment gateway details..."
              placeholderTextColor={colors.textMuted}
              value={freezeRemarks}
              onChangeText={setFreezeRemarks}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                onPress={() => setFreezeModalVisible(false)}
              >
                <Text style={{ color: colors.textMuted }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: '#8B5CF6' }]}
                onPress={handleSubmitFreeze}
                disabled={isSubmittingFreeze}
              >
                {isSubmittingFreeze ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.confirmBtnText}>Dispatch Freeze</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* STATUS UPDATE MODAL */}
      <Modal visible={statusModalVisible} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>UPDATE ALERT STATUS</Text>

            <View style={styles.statusOptions}>
              {Object.keys(STATUS_CONFIG).map((st) => (
                <TouchableOpacity
                  key={st}
                  style={[
                    styles.statusOptionChip,
                    {
                      backgroundColor: newStatus === st ? STATUS_CONFIG[st].bg : colors.background,
                      borderColor: newStatus === st ? STATUS_CONFIG[st].color : colors.border,
                    },
                  ]}
                  onPress={() => setNewStatus(st)}
                >
                  <Text style={{ color: STATUS_CONFIG[st].color, fontWeight: '600', fontSize: 13 }}>
                    {STATUS_CONFIG[st].label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.inputLabel, { color: colors.textPrimary, marginTop: 12 }]}>Action Remarks</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.textPrimary, borderColor: colors.border, height: 70 }]}
              placeholder="Reason for status change..."
              placeholderTextColor={colors.textMuted}
              value={statusRemarks}
              onChangeText={setStatusRemarks}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                onPress={() => setStatusModalVisible(false)}
              >
                <Text style={{ color: colors.textMuted }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: '#F59E0B' }]}
                onPress={handleSubmitStatus}
              >
                <Text style={styles.confirmBtnText}>Confirm Status</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ASSIGN OFFICER MODAL */}
      <Modal visible={assignModalVisible} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: '#3B82F6' }]}>ASSIGN CYBER OFFICER</Text>

            <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>Select Police Station</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {stations.map((st) => (
                <TouchableOpacity
                  key={st.id}
                  style={[
                    styles.stationChip,
                    {
                      backgroundColor: selectedStationId === st.id ? '#3B82F6' : colors.background,
                      borderColor: selectedStationId === st.id ? '#3B82F6' : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedStationId(st.id)}
                >
                  <Text style={{ color: selectedStationId === st.id ? '#FFFFFF' : colors.textPrimary, fontSize: 12 }}>
                    {st.station_name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>Officer ID</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="Officer ID (e.g. 1)"
              placeholderTextColor={colors.textMuted}
              value={officerIdInput}
              onChangeText={setOfficerIdInput}
              keyboardType="number-pad"
            />

            <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>Assignment Remarks</Text>
            <TextInput
              style={[styles.modalInput, { color: colors.textPrimary, borderColor: colors.border, height: 60 }]}
              placeholder="Assignment instructions..."
              placeholderTextColor={colors.textMuted}
              value={assignRemarks}
              onChangeText={setAssignRemarks}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                onPress={() => setAssignModalVisible(false)}
              >
                <Text style={{ color: colors.textMuted }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: '#3B82F6' }]}
                onPress={handleSubmitAssign}
              >
                <Text style={styles.confirmBtnText}>Assign Officer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 6,
    marginRight: 8,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  logoBadge: {
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  statBox: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  searchSection: {
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
  },
  filterScroll: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 14,
    paddingBottom: 24,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySub: {
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
    maxWidth: 260,
  },
  reportCard: {
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  tokenBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tokenText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#06B6D4',
  },
  freezeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  freezeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardBody: {
    padding: 12,
  },
  victimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  victimName: {
    fontSize: 15,
    fontWeight: '700',
  },
  phoneCallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  phoneText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  detailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailCol: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  ackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 4,
    marginBottom: 6,
  },
  ackBannerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  assignedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  assignedText: {
    fontSize: 11,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 6,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
  },
  footerBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalContent: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 14,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalSub: {
    fontSize: 12,
    marginBottom: 12,
  },
  dossierContainer: {
    paddingVertical: 6,
  },
  dossierRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  dossierLabel: {
    width: 140,
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  dossierVal: {
    fontSize: 12,
  },
  closeModalBtn: {
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeModalBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  cancelBtn: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 10,
  },
  statusOptionChip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  stationChip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 6,
  },
});

export default CyberFraudManagementView;
