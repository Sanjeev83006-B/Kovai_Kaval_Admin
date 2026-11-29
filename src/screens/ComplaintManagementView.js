// src/screens/ComplaintManagementView.js
// Module: Police Complaint Management & Station Reminder System
//
// Features:
// - Citizen complaint registry integrated via API / CCTNS sync.
// - Admin Telemetry: Complaint ID, CSR No, Citizen details, Complaint type, Description, Date, Location, Station, Assigned Officer, Status, Remarks.
// - Key Admin Action:
//   * Admin CANNOT assign officer (View-only assignment as per station jurisdiction).
//   * Admin CAN send reminder notification triggers to Police Station SHO or Assigned Officer (e.g. overdue inquiry nudge, status update request).
//   * Admin can review chronological reminder logs, add supervisory remarks, and view complaint location on Tactical Map.

import React, { useState, useEffect } from 'react';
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
  Platform,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import {
  subscribeToComplaintUpdates,
  getComplaintStats,
  sendPoliceReminder,
  addComplaintRemark,
  updateComplaintStatus,
  COMPLAINT_STATUSES,
  COMPLAINT_TYPES,
  POLICE_STATIONS,
  CCTNS_COMPLAINT_PORTAL_URL,
} from '../services/complaintService';

const { width } = Dimensions.get('window');

// Custom Official Emblem for Police Complaint Management
export const ComplaintSystemLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    {/* Shield of Public Redressal */}
    <Path
      d="M32 4L54 13.5V31C54 44.5 44.5 56.5 32 60C19.5 56.5 10 44.5 10 31V13.5L32 4Z"
      fill="#0B132B"
      stroke="#38BDF8"
      strokeWidth="2.5"
    />
    {/* Document / Petition Fold */}
    <Rect x="21" y="19" width="22" height="26" rx="3" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
    <Path d="M26 26H38M26 31H38M26 36H34" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
    {/* Golden Notification / Reminder Bell */}
    <Path
      d="M42 38C42 34 38 31 38 31V28C38 26.8954 37.1046 26 36 26C34.8954 26 34 26.8954 34 28V31C34 31 30 34 30 38H42Z"
      fill="#F59E0B"
      stroke="#D97706"
      strokeWidth="1.2"
    />
    <Path d="M34 40C34 41.1046 34.8954 42 36 42C37.1046 42 38 41.1046 38 40" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" />
  </Svg>
);

const ComplaintManagementView = ({ onBackToHub, navigation }) => {
  const { colors, isDarkMode } = useTheme();

  // Data State
  const [complaintsList, setComplaintsList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    underInquiry: 0,
    actionTaken: 0,
    disposed: 0,
    totalRemindersSent: 0,
  });

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('ALL');

  // Selected Dossier State
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [activeDossierTab, setActiveDossierTab] = useState('overview'); // 'overview' | 'reminders' | 'remarks'

  // Reminder Trigger Modal State
  const [reminderModalVisible, setReminderModalVisible] = useState(false);
  const [reminderTarget, setReminderTarget] = useState('Station SHO'); // 'Station SHO' | 'Assigned Officer'
  const [reminderUrgency, setReminderUrgency] = useState('URGENT'); // 'URGENT' | 'ROUTINE'
  const [reminderMessage, setReminderMessage] = useState('');

  // Remark Modal State
  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [newRemarkText, setNewRemarkText] = useState('');

  // Preset Reminder Messages
  const presetReminderMessages = [
    'Action overdue beyond 48 hours: Please expedite preliminary enquiry and update portal.',
    'Complainant awaiting status update: Conduct witness examination and file CSR report.',
    'Re-summon respondent for physical verification at station before Friday.',
    'Dispute involves public safety risk: Dispatch beat patrol for physical site inspection.',
  ];

  // Real-time Subscriptions
  useEffect(() => {
    const unsubscribe = subscribeToComplaintUpdates((list) => {
      setComplaintsList(list);
      setStats(getComplaintStats());
    });
    return () => unsubscribe();
  }, []);

  // Keep open dossier in sync
  useEffect(() => {
    if (selectedComplaint) {
      const updated = complaintsList.find((c) => c.id === selectedComplaint.id);
      if (updated) setSelectedComplaint(updated);
    }
  }, [complaintsList]);

  // Filtered Complaints
  const filteredComplaints = complaintsList.filter((item) => {
    const matchesStatus =
      selectedStatusFilter === 'ALL' || item.status.toLowerCase() === selectedStatusFilter.toLowerCase();
    const matchesType =
      selectedTypeFilter === 'ALL' || item.complaintType.toLowerCase() === selectedTypeFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.complaintId.toLowerCase().includes(q) ||
      item.csrNumber.toLowerCase().includes(q) ||
      item.citizen.name.toLowerCase().includes(q) ||
      item.citizen.phone.includes(q) ||
      item.location.address.toLowerCase().includes(q) ||
      item.policeStation.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);

    return matchesStatus && matchesType && matchesSearch;
  });

  // Action: Call Phone
  const handleDialPhone = (phone, name) => {
    if (!phone || phone.includes('Unknown') || phone.includes('N/A')) {
      Alert.alert('Phone Unavailable', 'No valid contact number provided.');
      return;
    }
    Alert.alert(
      'Dial Contact',
      `Establish telephone connection to ${name}?\nNumber: ${phone}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call Now',
          onPress: () => {
            const url = `tel:${phone.replace(/\s+/g, '')}`;
            Linking.canOpenURL(url)
              .then((supported) => {
                if (supported) Linking.openURL(url);
                else Alert.alert('Dialer Unavailable', `Please dial ${phone} manually.`);
              })
              .catch(() => Alert.alert('Dialer Unavailable', `Please dial ${phone} manually.`));
          },
        },
      ]
    );
  };

  // Action: View on Tactical Map
  const handleViewOnMap = (complaint) => {
    if (selectedComplaint) setSelectedComplaint(null);
    navigation.navigate('LocationMap', {
      caseItem: {
        id: complaint.id,
        caseNo: complaint.complaintId,
        title: `COMPLAINT: ${complaint.citizen.name}`,
        category: 'Public Incident',
        categoryColor: '#0284C7',
        status: complaint.status,
        priority: complaint.priority,
        timeAgo: `Lodged: ${complaint.date}`,
        locationName: complaint.location.landmark || complaint.location.address.split(',')[0],
        address: `${complaint.location?.address || 'Coimbatore'} (${complaint.policeStation || 'Central'})`,
        latitude: complaint.location?.coordinates?.latitude || complaint.latitude,
        longitude: complaint.location?.coordinates?.longitude || complaint.longitude,
        officer: complaint.assignedOfficer ? `${complaint.assignedOfficer.name} (${complaint.assignedOfficer.rank})` : 'Station In-Charge',
        phone: complaint.citizen.phone,
        reportedBy: `${complaint.citizen.name} (${complaint.complaintType})`,
        desc: `${complaint.description}\n\nStation: ${complaint.policeStation}. Status: ${complaint.status}. Reminders Triggered: ${complaint.reminders?.length || 0}.`,
        mapX: complaint.location.mapX || 50,
        mapY: complaint.location.mapY || 50,
        icon: 'document-text',
      },
    });
  };

  // Action: Open External CCTNS Portal
  const handleOpenCCTNSPortal = () => {
    Alert.alert(
      'Open Police CCTNS Portal',
      'Launch the official Tamil Nadu Police Citizen Complaint Portal (CCTNS) in browser?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Portal',
          onPress: () => {
            Linking.openURL(CCTNS_COMPLAINT_PORTAL_URL).catch(() => {
              Alert.alert('Unable to open URL', CCTNS_COMPLAINT_PORTAL_URL);
            });
          },
        },
      ]
    );
  };

  // Action: Trigger Reminder to Police Station or Officer
  const handleTriggerReminderSubmit = async () => {
    if (!reminderMessage.trim()) {
      Alert.alert('Missing Message', 'Please enter or select a reminder message.');
      return;
    }
    try {
      const targetLabel =
        reminderTarget === 'Station SHO'
          ? `Station SHO (${selectedComplaint.policeStation})`
          : `Assigned Officer (${selectedComplaint.assignedOfficer?.name || 'In-Charge'})`;

      await sendPoliceReminder(selectedComplaint.id, {
        target: targetLabel,
        urgency: reminderUrgency,
        message: reminderMessage.trim(),
        sentBy: 'Admin Central (ADM-9402)',
      });

      setReminderModalVisible(false);
      setReminderMessage('');
      Alert.alert(
        'Reminder Notification Triggered',
        `Urgent departmental reminder successfully transmitted to ${targetLabel}.\nRecorded in complaint escalation history.`
      );
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Action: Add Admin Remark
  const handleAddRemarkSubmit = async () => {
    if (!newRemarkText.trim()) return;
    try {
      await addComplaintRemark(selectedComplaint.id, newRemarkText.trim(), 'Admin Central (Supervisory Review)');
      setRemarkModalVisible(false);
      setNewRemarkText('');
      Alert.alert('Remark Logged', 'Administrative supervisory remark recorded.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Helper status styling
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Pending Verification':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'Under Preliminary Inquiry':
        return { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' };
      case 'Enquiry Summon Issued':
        return { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF' };
      case 'Action Taken':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'CSR Closed':
      case 'Disposed':
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
      default:
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Module Header */}
      <View style={[styles.moduleNavHeader, { backgroundColor: isDarkMode ? colors.headerBackground : '#FFFFFF', borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.backNavBtn, { backgroundColor: isDarkMode ? colors.cardBackground : '#F1F5F9' }]}
          onPress={onBackToHub}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={18} color={colors.textPrimary} />
          <Text style={[styles.backNavBtnText, { color: colors.textPrimary }]}>Citizen Services</Text>
        </TouchableOpacity>

        <View style={styles.headerTitleGroup}>
          <ComplaintSystemLogo size={36} />
          <View style={{ marginLeft: 10, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.mainHeaderTitle, { color: colors.textPrimary }]}>Police Complaint System</Text>
              <View style={[styles.moduleTag, { backgroundColor: '#E0F2FE', borderColor: '#BAE6FD' }]}>
                <Text style={[styles.moduleTagText, { color: '#0284C7' }]}>CCTNS SYNC</Text>
              </View>
            </View>
            <Text style={[styles.mainHeaderSubtitle, { color: colors.textMuted }]}>
              Citizen grievance petitions & station reminder trigger escalation
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* KPI Counter Row */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Total Complaints</Text>
            <Text style={[styles.kpiValue, { color: '#1E293B' }]}>{stats.total}</Text>
            <Text style={styles.kpiSub}>Registered CSR</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Pending</Text>
            <Text style={[styles.kpiValue, { color: '#D97706' }]}>{stats.pending}</Text>
            <Text style={styles.kpiSub}>Verification</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Under Inquiry</Text>
            <Text style={[styles.kpiValue, { color: '#2563EB' }]}>{stats.underInquiry}</Text>
            <Text style={styles.kpiSub}>Summon/Inquiry</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
            <Text style={[styles.kpiLabel, { color: '#B45309' }]}>Reminders Sent</Text>
            <Text style={[styles.kpiValue, { color: '#B45309' }]}>{stats.totalRemindersSent}</Text>
            <Text style={[styles.kpiSub, { color: '#B45309' }]}>Nudges Triggered</Text>
          </View>
        </View>

        {/* Informational Banner on User App & CCTNS Integration */}
        <View style={[styles.cctnsInfoBanner, { backgroundColor: isDarkMode ? colors.headerBackground : '#F0F9FF', borderColor: '#BAE6FD' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            <Ionicons name="link" size={18} color="#0284C7" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.cctnsBannerTitle, { color: '#0369A1' }]}>
                CCTNS Complaint Service Sync
              </Text>
              <Text style={[styles.cctnsBannerSub, { color: colors.textMuted }]}>
                User App forwards petitions to police complaint desk. Admin can monitor inquiry progress and trigger station reminders.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.cctnsPortalBtn, { backgroundColor: '#0284C7' }]}
            onPress={handleOpenCCTNSPortal}
          >
            <Ionicons name="open-outline" size={14} color="#FFFFFF" />
            <Text style={styles.cctnsPortalBtnText}>Open CCTNS</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.textDark }]}
            placeholder="Search Complaint ID, CSR No, citizen name, phone, station..."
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

        {/* Status Filter Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsRow}>
          {COMPLAINT_STATUSES.map((st) => (
            <TouchableOpacity
              key={st}
              style={[
                styles.filterPill,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
                selectedStatusFilter === st && [styles.activeFilterPill, { backgroundColor: '#0284C7', borderColor: '#0284C7' }],
              ]}
              onPress={() => setSelectedStatusFilter(st)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: colors.textMuted },
                  selectedStatusFilter === st && styles.activeFilterPillText,
                ]}
              >
                {st}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Complaint Type Filter Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.filterPillsRow, { marginTop: -4 }]}>
          {COMPLAINT_TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.filterPill,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
                selectedTypeFilter === type && [styles.activeFilterPill, { backgroundColor: colors.primary, borderColor: colors.primary }],
              ]}
              onPress={() => setSelectedTypeFilter(type)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: colors.textMuted },
                  selectedTypeFilter === type && styles.activeFilterPillText,
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Complaints List */}
        {filteredComplaints.length === 0 ? (
          <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Ionicons name="document-text-outline" size={42} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Complaints Found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              No complaint petitions match your search or filter parameters.
            </Text>
          </View>
        ) : (
          filteredComplaints.map((cmp) => {
            const statusStyle = getStatusBadgeStyle(cmp.status);
            const remindersCount = cmp.reminders?.length || 0;

            return (
              <TouchableOpacity
                key={cmp.id}
                style={[styles.complaintCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => {
                  setSelectedComplaint(cmp);
                  setActiveDossierTab('overview');
                }}
                activeOpacity={0.85}
              >
                {/* Header: Complaint ID & Badges */}
                <View style={styles.cardHeaderRow}>
                  <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={[styles.tokenText, { color: colors.textPrimary }]}>{cmp.complaintId}</Text>
                      <View style={styles.csrBadge}>
                        <Text style={styles.csrBadgeText}>{cmp.csrNumber}</Text>
                      </View>
                    </View>
                    <Text style={[styles.dateText, { color: colors.textMuted }]}>
                      Lodged: {cmp.date}
                    </Text>
                  </View>

                  <View style={[styles.badge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                    <Text style={[styles.badgeText, { color: statusStyle.text }]}>{cmp.status}</Text>
                  </View>
                </View>

                {/* Complaint Type & Snippet */}
                <View style={[styles.typeBanner, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <Ionicons name="pricetag" size={13} color="#0284C7" style={{ marginRight: 5 }} />
                    <Text style={[styles.typeTitle, { color: colors.textPrimary }]}>{cmp.complaintType}</Text>
                  </View>
                  <Text style={[styles.descriptionSummary, { color: colors.textMuted }]} numberOfLines={2}>
                    {cmp.description}
                  </Text>
                </View>

                {/* Citizen Info & Contact */}
                <View style={styles.citizenRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.citizenName, { color: colors.textDark }]}>
                      {cmp.citizen.name}
                    </Text>
                    <Text style={[styles.locationSummary, { color: colors.textMuted }]} numberOfLines={1}>
                      📍 {cmp.location.address}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.phoneBtn, { backgroundColor: colors.iconBoxBackground }]}
                    onPress={() => handleDialPhone(cmp.citizen.phone, cmp.citizen.name)}
                  >
                    <Ionicons name="call" size={14} color="#059669" />
                    <Text style={styles.phoneBtnText}>Call</Text>
                  </TouchableOpacity>
                </View>

                {/* Station & Assigned Officer (View-Only) */}
                <View style={[styles.metaRow, { borderTopColor: colors.border }]}>
                  <View style={styles.metaItem}>
                    <Ionicons name="business-outline" size={13} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
                      {cmp.policeStation.split('(')[0]}
                    </Text>
                  </View>

                  <View style={styles.metaItem}>
                    <Ionicons name="person-outline" size={13} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
                      Officer: {cmp.assignedOfficer ? `${cmp.assignedOfficer.name} (${cmp.assignedOfficer.rank.split(' ')[0]})` : 'Pending'}
                    </Text>
                  </View>
                </View>

                {/* Reminders Tag & Actions */}
                <View style={styles.reminderCountRow}>
                  {remindersCount > 0 ? (
                    <View style={styles.reminderPillActive}>
                      <Ionicons name="notifications" size={12} color="#D97706" />
                      <Text style={styles.reminderPillActiveText}>
                        {remindersCount} Reminder{remindersCount > 1 ? 's' : ''} Sent to Station
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.reminderPillInactive}>
                      <Ionicons name="notifications-outline" size={12} color="#94A3B8" />
                      <Text style={styles.reminderPillInactiveText}>No reminders sent yet</Text>
                    </View>
                  )}
                </View>

                {/* Action Buttons Row */}
                <View style={[styles.cardActionsRow, { borderTopColor: colors.border }]}>
                  <TouchableOpacity
                    style={styles.cardSecBtn}
                    onPress={() => handleViewOnMap(cmp)}
                  >
                    <Ionicons name="map-outline" size={14} color="#0284C7" />
                    <Text style={[styles.cardSecBtnText, { color: '#0284C7' }]}>View Location</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.remindTriggerQuickBtn, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}
                    onPress={() => {
                      setSelectedComplaint(cmp);
                      setReminderModalVisible(true);
                    }}
                  >
                    <Ionicons name="notifications" size={14} color="#B45309" />
                    <Text style={styles.remindTriggerQuickText}>Remind Police</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.cardPrimBtn, { backgroundColor: colors.primary }]}
                    onPress={() => {
                      setSelectedComplaint(cmp);
                      setActiveDossierTab('overview');
                    }}
                  >
                    <Text style={styles.cardPrimBtnText}>Details</Text>
                    <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* MODAL: COMPREHENSIVE COMPLAINT DOSSIER                                    */}
      {/* ========================================================================= */}
      <Modal
        visible={!!selectedComplaint}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedComplaint(null)}
      >
        {selectedComplaint && (
          <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.cardBackground }]}>
            {/* Modal Header */}
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                    {selectedComplaint.complaintId}
                  </Text>
                  <View style={[styles.badge, getStatusBadgeStyle(selectedComplaint.status)]}>
                    <Text style={[styles.badgeText, { color: getStatusBadgeStyle(selectedComplaint.status).text }]}>
                      {selectedComplaint.status}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.modalSubtitle, { color: colors.textMuted }]}>
                  {selectedComplaint.csrNumber} • {selectedComplaint.policeStation}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.modalCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                onPress={() => setSelectedComplaint(null)}
              >
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Dossier Tabs */}
            <View style={[styles.dossierTabBar, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderBottomColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'overview' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('overview')}
              >
                <Ionicons
                  name="document-text"
                  size={15}
                  color={activeDossierTab === 'overview' ? '#0284C7' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'overview' ? '#0284C7' : colors.textMuted },
                  ]}
                >
                  Complaint Details
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'reminders' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('reminders')}
              >
                <Ionicons
                  name="notifications"
                  size={15}
                  color={activeDossierTab === 'reminders' ? '#0284C7' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'reminders' ? '#0284C7' : colors.textMuted },
                  ]}
                >
                  Reminders Sent ({selectedComplaint.reminders?.length || 0})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'remarks' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('remarks')}
              >
                <Ionicons
                  name="chatbubble-ellipses"
                  size={15}
                  color={activeDossierTab === 'remarks' ? '#0284C7' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'remarks' ? '#0284C7' : colors.textMuted },
                  ]}
                >
                  Remarks ({selectedComplaint.remarks?.length || 0})
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 50 }}>
              {/* TAB 1: OVERVIEW & DETAILS */}
              {activeDossierTab === 'overview' && (
                <>
                  {/* Status Banner */}
                  <View style={[styles.dossierStatusBanner, { backgroundColor: getStatusBadgeStyle(selectedComplaint.status).bg, borderColor: getStatusBadgeStyle(selectedComplaint.status).border }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierStatusLabel, { color: getStatusBadgeStyle(selectedComplaint.status).text }]}>
                        INQUIRY STATUS
                      </Text>
                      <Text style={[styles.dossierStatusValue, { color: getStatusBadgeStyle(selectedComplaint.status).text }]}>
                        {selectedComplaint.status}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.remindTriggerActionBtn, { backgroundColor: '#F59E0B' }]}
                      onPress={() => setReminderModalVisible(true)}
                    >
                      <Ionicons name="notifications" size={15} color="#FFFFFF" />
                      <Text style={styles.remindTriggerActionBtnText}>Remind Police Station</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Section 1: Complaint Narrative */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="document-text-outline" size={18} color="#0284C7" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>1. Grievance Summary</Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Complaint Type:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedComplaint.complaintType}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Lodged Date & Time:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedComplaint.date}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>CSR Register No:</Text>
                      <Text style={[styles.dossierVal, { color: '#0284C7', fontWeight: '800' }]}>
                        {selectedComplaint.csrNumber}
                      </Text>
                    </View>

                    <View style={[styles.narrativeBox, { backgroundColor: isDarkMode ? colors.cardBackground : '#FFFFFF', borderColor: colors.border }]}>
                      <Text style={[styles.narrativeLabel, { color: colors.textMuted }]}>CITIZEN PETITION STATEMENT:</Text>
                      <Text style={[styles.narrativeText, { color: colors.textDark }]}>
                        "{selectedComplaint.description}"
                      </Text>
                    </View>
                  </View>

                  {/* Section 2: Citizen Details */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="person-outline" size={18} color="#2563EB" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>2. Citizen Complainant Details</Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Complainant Name:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedComplaint.citizen.name}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Phone Number:</Text>
                      <TouchableOpacity
                        style={styles.clickablePhone}
                        onPress={() => handleDialPhone(selectedComplaint.citizen.phone, selectedComplaint.citizen.name)}
                      >
                        <Text style={[styles.clickablePhoneText, { color: '#2563EB' }]}>
                          {selectedComplaint.citizen.phone} 📞
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Email Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedComplaint.citizen.email}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Residential Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedComplaint.citizen.address}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Identity Proof:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedComplaint.citizen.idProof}
                      </Text>
                    </View>
                  </View>

                  {/* Section 3: Location & Jurisdiction */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="location-outline" size={18} color="#0284C7" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>3. Incident Location & Police Station</Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Location Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedComplaint.location.address}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Landmark:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedComplaint.location.landmark}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Police Station:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedComplaint.policeStation}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.mapActionButton, { backgroundColor: '#0284C7', marginTop: 12 }]}
                      onPress={() => handleViewOnMap(selectedComplaint)}
                    >
                      <Ionicons name="map" size={15} color="#FFFFFF" />
                      <Text style={styles.mapActionButtonText}>View Location on Tactical Map</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Section 4: Assigned Officer (View-Only) */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="shield-checkmark-outline" size={18} color="#059669" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>
                        4. Station Assigned Officer (View-Only)
                      </Text>
                    </View>

                    <View style={styles.viewOnlyBadge}>
                      <Ionicons name="information-circle" size={13} color="#475569" />
                      <Text style={styles.viewOnlyBadgeText}>
                        Designated by Police Station Jurisdiction • Admin Monitors & Reminds
                      </Text>
                    </View>

                    {selectedComplaint.assignedOfficer ? (
                      <>
                        <View style={styles.dossierInfoRow}>
                          <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Officer Name:</Text>
                          <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                            {selectedComplaint.assignedOfficer.name} ({selectedComplaint.assignedOfficer.rank})
                          </Text>
                        </View>

                        <View style={styles.dossierInfoRow}>
                          <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Badge Number:</Text>
                          <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                            {selectedComplaint.assignedOfficer.badge}
                          </Text>
                        </View>

                        <View style={styles.dossierInfoRow}>
                          <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Direct Station Phone:</Text>
                          <TouchableOpacity
                            style={styles.clickablePhone}
                            onPress={() => handleDialPhone(selectedComplaint.assignedOfficer.phone, selectedComplaint.assignedOfficer.name)}
                          >
                            <Text style={[styles.clickablePhoneText, { color: '#059669' }]}>
                              {selectedComplaint.assignedOfficer.phone} 📞
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </>
                    ) : (
                      <Text style={[styles.emptySubtitle, { color: colors.textMuted, marginVertical: 8 }]}>
                        Station pending officer allocation.
                      </Text>
                    )}
                  </View>
                </>
              )}

              {/* TAB 2: REMINDERS SENT TO POLICE / STATION */}
              {activeDossierTab === 'reminders' && (
                <>
                  <View style={styles.remindersHeaderBox}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                        Reminders & Escalation Nudges ({selectedComplaint.reminders?.length || 0})
                      </Text>
                      <Text style={[styles.vaultSectionSub, { color: colors.textMuted }]}>
                        Administrative notifications triggered to Station SHO / Investigating Officer
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.addReminderBtn, { backgroundColor: '#F59E0B' }]}
                      onPress={() => setReminderModalVisible(true)}
                    >
                      <Ionicons name="notifications" size={15} color="#FFFFFF" />
                      <Text style={styles.addReminderBtnText}>Trigger Reminder</Text>
                    </TouchableOpacity>
                  </View>

                  {!selectedComplaint.reminders || selectedComplaint.reminders.length === 0 ? (
                    <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                      <Ionicons name="notifications-outline" size={36} color={colors.textMuted} />
                      <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Reminders Sent Yet</Text>
                      <Text style={[styles.emptySubtitle, { color: colors.textMuted, marginVertical: 6 }]}>
                        Tap "Trigger Reminder" to send a nudge notification to the police station or officer.
                      </Text>
                    </View>
                  ) : (
                    selectedComplaint.reminders.map((rem) => (
                      <View
                        key={rem.id}
                        style={[
                          styles.reminderCard,
                          { backgroundColor: isDarkMode ? colors.headerBackground : '#FEF3C7', borderColor: '#FDE68A' },
                        ]}
                      >
                        <View style={styles.reminderCardHeader}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Ionicons name="notifications" size={16} color="#B45309" />
                            <Text style={styles.reminderTargetText}>{rem.target}</Text>
                          </View>
                          <View
                            style={[
                              styles.urgencyBadge,
                              { backgroundColor: rem.urgency === 'URGENT' ? '#FEE2E2' : '#EFF6FF' },
                            ]}
                          >
                            <Text
                              style={[
                                styles.urgencyBadgeText,
                                { color: rem.urgency === 'URGENT' ? '#DC2626' : '#2563EB' },
                              ]}
                            >
                              {rem.urgency}
                            </Text>
                          </View>
                        </View>

                        <Text style={[styles.reminderMsgText, { color: colors.textDark }]}>
                          "{rem.message}"
                        </Text>

                        <View style={styles.reminderFooterRow}>
                          <Text style={[styles.reminderMetaText, { color: colors.textMuted }]}>
                            🕒 {rem.timestamp} • Sent by {rem.sentBy}
                          </Text>
                          <View style={styles.deliveredTag}>
                            <Ionicons name="checkmark-done" size={13} color="#059669" />
                            <Text style={styles.deliveredTagText}>TRANSMITTED</Text>
                          </View>
                        </View>
                      </View>
                    ))
                  )}
                </>
              )}

              {/* TAB 3: REMARKS & STATION AUDIT */}
              {activeDossierTab === 'remarks' && (
                <>
                  <View style={styles.remindersHeaderBox}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                        Administrative & Station Remarks ({selectedComplaint.remarks?.length || 0})
                      </Text>
                      <Text style={[styles.vaultSectionSub, { color: colors.textMuted }]}>
                        Audit notes from station desks, case diary, and supervisory reviews
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.addReminderBtn, { backgroundColor: colors.primary }]}
                      onPress={() => setRemarkModalVisible(true)}
                    >
                      <Ionicons name="add" size={16} color="#FFFFFF" />
                      <Text style={styles.addReminderBtnText}>Add Remark</Text>
                    </TouchableOpacity>
                  </View>

                  {selectedComplaint.remarks && selectedComplaint.remarks.map((item) => (
                    <View
                      key={item.id}
                      style={[styles.remarkCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}
                    >
                      <View style={styles.remarkHeaderRow}>
                        <Text style={[styles.remarkAuthorText, { color: colors.textPrimary }]}>
                          {item.author}
                        </Text>
                        <Text style={[styles.remarkDateText, { color: colors.textMuted }]}>
                          {item.date}
                        </Text>
                      </View>
                      <Text style={[styles.remarkBodyText, { color: colors.textDark }]}>
                        {item.text}
                      </Text>
                    </View>
                  ))}
                </>
              )}
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: TRIGGER POLICE / STATION REMINDER NOTIFICATION                     */}
      {/* ========================================================================= */}
      <Modal visible={reminderModalVisible} transparent animationType="slide" onRequestClose={() => setReminderModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="notifications" size={20} color="#F59E0B" />
                <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Send Police Reminder Trigger</Text>
              </View>
              <TouchableOpacity onPress={() => setReminderModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Notification Target</Text>
              <View style={styles.targetSelectorRow}>
                <TouchableOpacity
                  style={[
                    styles.targetBtn,
                    { borderColor: colors.border },
                    reminderTarget === 'Station SHO' && { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
                  ]}
                  onPress={() => setReminderTarget('Station SHO')}
                >
                  <Ionicons name="business" size={16} color={reminderTarget === 'Station SHO' ? '#2563EB' : colors.textMuted} />
                  <Text style={[styles.targetBtnText, { color: reminderTarget === 'Station SHO' ? '#2563EB' : colors.textDark }]}>
                    Station SHO
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.targetBtn,
                    { borderColor: colors.border },
                    reminderTarget === 'Assigned Officer' && { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
                  ]}
                  onPress={() => setReminderTarget('Assigned Officer')}
                >
                  <Ionicons name="person" size={16} color={reminderTarget === 'Assigned Officer' ? '#2563EB' : colors.textMuted} />
                  <Text style={[styles.targetBtnText, { color: reminderTarget === 'Assigned Officer' ? '#2563EB' : colors.textDark }]}>
                    Assigned Officer
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Reminder Urgency Level</Text>
              <View style={styles.targetSelectorRow}>
                <TouchableOpacity
                  style={[
                    styles.targetBtn,
                    { borderColor: colors.border },
                    reminderUrgency === 'URGENT' && { backgroundColor: '#FEE2E2', borderColor: '#FECACA' },
                  ]}
                  onPress={() => setReminderUrgency('URGENT')}
                >
                  <Text style={[styles.targetBtnText, { color: reminderUrgency === 'URGENT' ? '#DC2626' : colors.textDark, fontWeight: '700' }]}>
                    🚨 URGENT (Overdue)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.targetBtn,
                    { borderColor: colors.border },
                    reminderUrgency === 'ROUTINE' && { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
                  ]}
                  onPress={() => setReminderUrgency('ROUTINE')}
                >
                  <Text style={[styles.targetBtnText, { color: reminderUrgency === 'ROUTINE' ? '#2563EB' : colors.textDark, fontWeight: '700' }]}>
                    📋 ROUTINE (Follow-up)
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Preset Reminder Messages</Text>
              {presetReminderMessages.map((preset, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.presetRow, { borderColor: colors.border }]}
                  onPress={() => setReminderMessage(preset)}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={14} color="#0284C7" />
                  <Text style={[styles.presetText, { color: colors.textDark }]}>{preset}</Text>
                </TouchableOpacity>
              ))}

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Custom Reminder Text</Text>
              <TextInput
                style={[styles.dialogInputArea, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="Enter specific notification instructions for police..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
                value={reminderMessage}
                onChangeText={setReminderMessage}
              />
            </ScrollView>

            <View style={styles.dialogActionsRow}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setReminderModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: '#F59E0B' }]}
                onPress={handleTriggerReminderSubmit}
              >
                <Ionicons name="paper-plane" size={15} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.dialogConfirmText}>Trigger Reminder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: ADD SUPERVISORY REMARK                                            */}
      {/* ========================================================================= */}
      <Modal visible={remarkModalVisible} transparent animationType="slide" onRequestClose={() => setRemarkModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Add Supervisory Remark</Text>
              <TouchableOpacity onPress={() => setRemarkModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.dialogInputArea, { color: colors.textDark, borderColor: colors.border }]}
              placeholder="Record administrative audit observations..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              value={newRemarkText}
              onChangeText={setNewRemarkText}
            />

            <View style={styles.dialogActionsRow}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setRemarkModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddRemarkSubmit}
              >
                <Text style={styles.dialogConfirmText}>Save Remark</Text>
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
  moduleNavHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  backNavBtnText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700',
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  mainHeaderSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  moduleTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  moduleTagText: {
    fontSize: 9,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  kpiCard: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  kpiLabel: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    marginVertical: 2,
  },
  kpiSub: {
    fontSize: 8.5,
    color: '#94A3B8',
  },
  cctnsInfoBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    gap: 10,
  },
  cctnsBannerTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  cctnsBannerSub: {
    fontSize: 10.5,
    marginTop: 2,
    lineHeight: 14,
  },
  cctnsPortalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
  },
  cctnsPortalBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
  },
  filterPillsRow: {
    marginBottom: 10,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 6,
  },
  activeFilterPill: {
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  activeFilterPillText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  complaintCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  tokenText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  csrBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  csrBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#475569',
  },
  dateText: {
    fontSize: 10.5,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  typeBanner: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  typeTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  descriptionSummary: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  citizenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  citizenName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  locationSummary: {
    fontSize: 11,
    marginTop: 2,
  },
  phoneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
  },
  phoneBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 8,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  metaText: {
    fontSize: 10.5,
  },
  reminderCountRow: {
    marginBottom: 10,
  },
  reminderPillActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  reminderPillActiveText: {
    fontSize: 10.5,
    color: '#B45309',
    fontWeight: '700',
  },
  reminderPillInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  reminderPillInactiveText: {
    fontSize: 10.5,
    color: '#94A3B8',
    fontWeight: '600',
  },
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  cardSecBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#E0F2FE',
  },
  cardSecBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  remindTriggerQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  remindTriggerQuickText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#B45309',
  },
  cardPrimBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  cardPrimBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  modalSafeArea: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  modalSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dossierTabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 12,
  },
  dossierTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeDossierTabBtn: {
    borderBottomColor: '#0284C7',
  },
  dossierTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalScroll: {
    flex: 1,
    padding: 16,
  },
  dossierStatusBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 14,
  },
  dossierStatusLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  dossierStatusValue: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  remindTriggerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
  },
  remindTriggerActionBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  dossierCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  dossierCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  dossierCardTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  dossierInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
  },
  dossierKey: {
    fontSize: 12,
    flex: 1,
  },
  dossierVal: {
    fontSize: 12,
    flex: 1.5,
    textAlign: 'right',
  },
  narrativeBox: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 12,
  },
  narrativeLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  narrativeText: {
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  clickablePhone: {
    flex: 1.5,
    alignItems: 'flex-end',
  },
  clickablePhoneText: {
    fontSize: 12,
    fontWeight: '700',
  },
  mapActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  mapActionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  viewOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  viewOnlyBadgeText: {
    fontSize: 10.5,
    color: '#475569',
    fontWeight: '600',
  },
  remindersHeaderBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  vaultSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  vaultSectionSub: {
    fontSize: 11,
    marginTop: 2,
  },
  addReminderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addReminderBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  reminderCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  reminderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  reminderTargetText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
  },
  urgencyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  urgencyBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  reminderMsgText: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 6,
    fontStyle: 'italic',
  },
  reminderFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reminderMetaText: {
    fontSize: 10,
  },
  deliveredTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  deliveredTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#059669',
  },
  remarkCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    marginBottom: 8,
  },
  remarkHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  remarkAuthorText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  remarkDateText: {
    fontSize: 10,
  },
  remarkBodyText: {
    fontSize: 12,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialogBox: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 14,
    padding: 18,
  },
  dialogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  dialogTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  targetSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  targetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  targetBtnText: {
    fontSize: 11.5,
  },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 5,
    backgroundColor: '#F8FAFC',
  },
  presetText: {
    fontSize: 11,
    flex: 1,
  },
  dialogInputArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  dialogActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  dialogCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  dialogCancelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dialogConfirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dialogConfirmText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

export default ComplaintManagementView;
