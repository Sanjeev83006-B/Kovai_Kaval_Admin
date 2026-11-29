// src/screens/IncidentInformationView.js
// Module 8: Incident Information & Crime Reports Administration View
//
// Features:
// - Incident Overview (Token ID, Category, Occurrence Date/Time, Submission Date, Jurisdiction Station)
// - Citizen Details (Complainant Name, Verified Phone with 1-tap call, Address, Anonymous Whistleblower flag)
// - Incident Narrative & Geolocation (Address, Landmark, GPS Coordinates, Map deep link)
// - Admin Actions:
//   1. View Evidence: High-res Photo Gallery Lightbox & Video Evidence Player preview with metadata & verification
//   2. View Incident Location: Live GPS Radar & direct jump to Tactical Map Screen
//   3. Track Investigation / Action: Status stepper, Case Diary logger, Investigating Officer assignment & FIR tracking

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
  Image,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import {
  subscribeToIncidentUpdates,
  getIncidentStats,
  updateIncidentStatus,
  assignIncidentOfficer,
  addInvestigationAction,
  verifyEvidence,
  INCIDENT_STATUSES,
  INCIDENT_CATEGORIES,
  POLICE_STATIONS,
} from '../services/incidentInformationService';

const { width } = Dimensions.get('window');

// Custom Official Emblem for Incident Information & Crime Investigation
export const IncidentInfoLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    {/* Outer Tactical Hex Shield */}
    <Path
      d="M32 4L56 15V32C56 46 45 57 32 60C19 57 8 46 8 32V15L32 4Z"
      fill="#0F172A"
      stroke="#EF4444"
      strokeWidth="2.5"
    />
    {/* Inner Protective Core */}
    <Path
      d="M32 12L48 20V32C48 42 41 50 32 53C23 50 16 42 16 32V20L32 12Z"
      fill="#1E293B"
      stroke="#F87171"
      strokeWidth="1.5"
    />
    {/* Magnifying Glass / Evidence Loupe */}
    <Circle cx="29" cy="29" r="8" stroke="#F59E0B" strokeWidth="2.2" fill="none" />
    <Path d="M35 35L44 44" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    {/* Document / File lines inside glass */}
    <Path d="M26 27H32M26 31H30" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    {/* Red Alert Indicator Pin */}
    <Circle cx="32" cy="18" r="2.5" fill="#EF4444" />
  </Svg>
);

const IncidentInformationView = ({ onBackToHub, navigation }) => {
  const { colors, isDarkMode } = useTheme();

  // Data State
  const [incidentsList, setIncidentsList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    newReports: 0,
    underInquiry: 0,
    inProgress: 0,
    firRegistered: 0,
    resolved: 0,
  });

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');

  // Selected Dossier State
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [activeDossierTab, setActiveDossierTab] = useState('overview'); // 'overview' | 'evidence' | 'investigation'

  // Photo Lightbox State
  const [lightboxImage, setLightboxImage] = useState(null);

  // Video Preview State
  const [playingVideo, setPlayingVideo] = useState(null);

  // Officer Assignment Modal State
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [officerNameInput, setOfficerNameInput] = useState('');
  const [officerRankInput, setOfficerRankInput] = useState('Sub-Inspector of Police');
  const [officerPhoneInput, setOfficerPhoneInput] = useState('');
  const [officerStationInput, setOfficerStationInput] = useState(POLICE_STATIONS[1]);

  // Case Diary / Action Entry Modal State
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [actionTitleInput, setActionTitleInput] = useState('');
  const [actionDetailsInput, setActionDetailsInput] = useState('');
  const [firNumberInput, setFirNumberInput] = useState('');

  // Status Picker Modal State
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);
  const [statusNoteInput, setStatusNoteInput] = useState('');

  // Real-time Subscriptions
  useEffect(() => {
    const unsubscribe = subscribeToIncidentUpdates((list) => {
      setIncidentsList(list);
      setStats(getIncidentStats());
    });
    return () => unsubscribe();
  }, []);

  // Sync selected dossier if list updates
  useEffect(() => {
    if (selectedIncident) {
      const updated = incidentsList.find((i) => i.id === selectedIncident.id);
      if (updated) setSelectedIncident(updated);
    }
  }, [incidentsList]);

  // Filtering Logic
  const filteredIncidents = incidentsList.filter((item) => {
    const matchesStatus =
      selectedStatusFilter === 'ALL' || item.status.toLowerCase() === selectedStatusFilter.toLowerCase();
    const matchesCategory =
      selectedCategoryFilter === 'ALL' ||
      item.incidentCategory.toLowerCase() === selectedCategoryFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (item.incidentId || '').toLowerCase().includes(q) ||
      (item.citizenDetails?.name || item.reporterName || item.complainantName || '').toLowerCase().includes(q) ||
      (item.citizenDetails?.phone || item.contactNumber || '').includes(q) ||
      (item.incidentLocation?.address || item.location || '').toLowerCase().includes(q) ||
      (item.incidentDescription || '').toLowerCase().includes(q) ||
      (item.policeStation || '').toLowerCase().includes(q);

    return matchesStatus && matchesCategory && matchesSearch;
  });

  // Action: Call Phone
  const handleDialPhone = (phone, name) => {
    if (!phone || phone.includes('Protected') || phone.includes('Unknown')) {
      Alert.alert('Phone Unavailable', 'Contact details are confidential or protected.');
      return;
    }
    Alert.alert(
      'Dial Contact',
      `Establish departmental telephone call to ${name}?\nNumber: ${phone}`,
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
  const handleViewOnMap = (incident) => {
    if (selectedIncident) setSelectedIncident(null);
    navigation.navigate('LocationMap', {
      caseItem: {
        id: incident.id,
        caseNo: incident.incidentId,
        title: `${incident.incidentCategory || 'Incident'}: ${incident.citizenDetails?.name || incident.complainantName || 'Citizen'}`,
        category: 'Incident Information',
        categoryColor: '#EF4444',
        status: incident.status,
        priority: incident.priority,
        timeAgo: `Reported: ${incident.submissionDate || 'Recently'}`,
        locationName: incident.incidentLocation?.landmark || (incident.incidentLocation?.address ? incident.incidentLocation.address.split(',')[0] : 'Coimbatore'),
        address: incident.incidentLocation?.address || incident.location || 'Coimbatore',
        latitude: incident.incidentLocation?.coordinates?.latitude || incident.latitude,
        longitude: incident.incidentLocation?.coordinates?.longitude || incident.longitude,
        officer: incident.assignedOfficer ? `${incident.assignedOfficer.name} (${incident.assignedOfficer.rank})` : 'Unassigned',
        phone: incident.citizenDetails?.phone || incident.contactNumber || 'N/A',
        reportedBy: `${incident.citizenDetails?.name || incident.complainantName || 'Citizen'} (${incident.incidentCategory || 'Incident'})`,
        desc: `${incident.incidentDescription || ''}\n\nStation: ${incident.policeStation || 'Coimbatore Central'}. Status: ${incident.status}. Photos: ${incident.evidence?.photos?.length || 0}, Videos: ${incident.evidence?.videos?.length || 0}.`,
        mapX: incident.incidentLocation?.mapX || 50,
        mapY: incident.incidentLocation?.mapY || 50,
        icon: 'warning',
      },
    });
  };

  // Action: Open External Directions
  const handleOpenExternalMaps = (incident) => {
    const lat = incident.incidentLocation.coordinates.latitude;
    const lng = incident.incidentLocation.coordinates.longitude;
    const label = encodeURIComponent(`Incident Site: ${incident.incidentId}`);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    });
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
    });
  };

  // Action: Confirm Officer Assignment
  const handleConfirmAssignment = async () => {
    if (!officerNameInput.trim()) {
      Alert.alert('Missing Field', 'Please enter officer name.');
      return;
    }
    try {
      await assignIncidentOfficer(selectedIncident.id, {
        name: officerNameInput.trim(),
        rank: officerRankInput.trim(),
        phone: officerPhoneInput.trim() || '+91 94441 23000',
        station: officerStationInput,
      });
      setAssignModalVisible(false);
      Alert.alert('Officer Assigned', `Investigating officer assigned successfully.`);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Action: Confirm Case Diary Entry
  const handleConfirmActionLog = async () => {
    if (!actionDetailsInput.trim()) {
      Alert.alert('Missing Field', 'Please enter investigation action details.');
      return;
    }
    try {
      await addInvestigationAction(selectedIncident.id, {
        title: actionTitleInput.trim() || 'Case Investigation Milestone',
        details: actionDetailsInput.trim(),
        firNumber: firNumberInput.trim() || undefined,
        officer: selectedIncident.assignedOfficer?.name || 'Central Crime Desk',
      });
      setActionModalVisible(false);
      setActionTitleInput('');
      setActionDetailsInput('');
      setFirNumberInput('');
      Alert.alert('Milestone Recorded', 'Case diary entry successfully added.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Action: Confirm Status Update
  const handleConfirmStatusUpdate = async (newStatus) => {
    try {
      await updateIncidentStatus(selectedIncident.id, newStatus, statusNoteInput.trim() || `Status updated to ${newStatus}`);
      setStatusPickerVisible(false);
      setStatusNoteInput('');
      Alert.alert('Status Updated', `Incident status set to: ${newStatus}`);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Action: Toggle Evidence Verification
  const handleToggleEvidenceVerification = async (type, evidenceId, currentVal) => {
    try {
      await verifyEvidence(selectedIncident.id, type, evidenceId, !currentVal);
      Alert.alert(
        'Evidence Status Updated',
        !currentVal ? 'Evidence verified & certified for court submission.' : 'Evidence marked unverified.'
      );
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Helpers for badge colors
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Submitted / New':
        return { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' };
      case 'Under Preliminary Inquiry':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'Officer Assigned':
        return { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF' };
      case 'Investigation In Progress':
        return { bg: '#FFEDD5', text: '#C2410C', border: '#FED7AA' };
      case 'FIR Registered':
        return { bg: '#FEE2E2', text: '#B91C1C', border: '#FECACA' };
      case 'Action Taken / Resolved':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'Closed':
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
      default:
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
    }
  };

  const getPriorityBadgeStyle = (priority) => {
    switch (priority) {
      case 'CRITICAL':
        return { bg: '#FEE2E2', text: '#DC2626', border: '#FECACA' };
      case 'HIGH':
        return { bg: '#FFEDD5', text: '#EA580C', border: '#FED7AA' };
      case 'MEDIUM':
        return { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' };
      case 'LOW':
        return { bg: '#F1F5F9', text: '#64748B', border: '#E2E8F0' };
      default:
        return { bg: '#F1F5F9', text: '#64748B', border: '#E2E8F0' };
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Module Navigation Header */}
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
          <IncidentInfoLogo size={36} />
          <View style={{ marginLeft: 10, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.mainHeaderTitle, { color: colors.textPrimary }]}>Incident Information</Text>
              <View style={[styles.moduleTag, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}>
                <Text style={[styles.moduleTagText, { color: '#DC2626' }]}>MODULE 08</Text>
              </View>
            </View>
            <Text style={[styles.mainHeaderSubtitle, { color: colors.textMuted }]}>
              Citizen crime reports, evidence validation & action tracker
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Metric KPI Counter Row */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Total Reports</Text>
            <Text style={[styles.kpiValue, { color: '#1E293B' }]}>{stats.total}</Text>
            <Text style={styles.kpiSub}>Registered</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Under Inquiry</Text>
            <Text style={[styles.kpiValue, { color: '#D97706' }]}>{stats.underInquiry + stats.newReports}</Text>
            <Text style={styles.kpiSub}>Preliminary</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>FIR Filed</Text>
            <Text style={[styles.kpiValue, { color: '#DC2626' }]}>{stats.firRegistered}</Text>
            <Text style={styles.kpiSub}>Statutory</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Resolved</Text>
            <Text style={[styles.kpiValue, { color: '#059669' }]}>{stats.resolved}</Text>
            <Text style={styles.kpiSub}>Action taken</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.textDark }]}
            placeholder="Search Incident ID, citizen, phone, location, keyword..."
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
          {INCIDENT_STATUSES.map((st) => (
            <TouchableOpacity
              key={st}
              style={[
                styles.filterPill,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
                selectedStatusFilter === st && [styles.activeFilterPill, { backgroundColor: '#EF4444', borderColor: '#EF4444' }],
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

        {/* Category Filter Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.filterPillsRow, { marginTop: -4 }]}>
          {INCIDENT_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.filterPill,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
                selectedCategoryFilter === cat && [styles.activeFilterPill, { backgroundColor: colors.primary, borderColor: colors.primary }],
              ]}
              onPress={() => setSelectedCategoryFilter(cat)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: colors.textMuted },
                  selectedCategoryFilter === cat && styles.activeFilterPillText,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Incident List */}
        {filteredIncidents.length === 0 ? (
          <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Ionicons name="shield-outline" size={42} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Incident Reports Found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              No records match your selected criteria or search term.
            </Text>
          </View>
        ) : (
          filteredIncidents.map((incident) => {
            const statusStyle = getStatusBadgeStyle(incident.status);
            const priorityStyle = getPriorityBadgeStyle(incident.priority);

            return (
              <TouchableOpacity
                key={incident.id}
                style={[
                  styles.incidentCard,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                  incident.priority === 'CRITICAL' && { borderLeftWidth: 4, borderLeftColor: '#DC2626' },
                ]}
                onPress={() => {
                  setSelectedIncident(incident);
                  setActiveDossierTab('overview');
                }}
                activeOpacity={0.85}
              >
                {/* Card Header: Token & Badges */}
                <View style={styles.cardHeaderRow}>
                  <View>
                    <Text style={[styles.tokenText, { color: colors.textPrimary }]}>{incident.incidentId}</Text>
                    <Text style={[styles.dateText, { color: colors.textMuted }]}>
                      Filed: {incident.submissionDate}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <View style={[styles.badge, { backgroundColor: priorityStyle.bg, borderColor: priorityStyle.border }]}>
                      <Text style={[styles.badgeText, { color: priorityStyle.text }]}>{incident.priority}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                      <Text style={[styles.badgeText, { color: statusStyle.text }]}>{incident.status}</Text>
                    </View>
                  </View>
                </View>

                {/* Category & Description Banner */}
                <View style={[styles.categoryBanner, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <Ionicons name="alert-circle" size={15} color="#EF4444" style={{ marginRight: 5 }} />
                    <Text style={[styles.categoryTitle, { color: colors.textPrimary }]}>
                      {incident.incidentCategory}
                    </Text>
                  </View>
                  <Text style={[styles.descriptionSummary, { color: colors.textMuted }]} numberOfLines={2}>
                    {incident.incidentDescription}
                  </Text>
                </View>

                {/* Citizen Info & Contact */}
                <View style={styles.citizenRow}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={[styles.citizenName, { color: colors.textDark }]}>
                        {incident.citizenDetails?.name || incident.complainantName || 'Citizen'}
                      </Text>
                      {incident.citizenDetails?.isAnonymous && (
                        <View style={styles.whistleblowerBadge}>
                          <Text style={styles.whistleblowerText}>ANONYMOUS</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.locationSummary, { color: colors.textMuted }]} numberOfLines={1}>
                      📍 {incident.incidentLocation?.address || incident.location || 'Coimbatore'}
                    </Text>
                  </View>

                  {!incident.citizenDetails?.isAnonymous && (
                    <TouchableOpacity
                      style={[styles.phoneBtn, { backgroundColor: colors.iconBoxBackground }]}
                      onPress={() => handleDialPhone(incident.citizenDetails?.phone || incident.contactNumber, incident.citizenDetails?.name || 'Citizen')}
                    >
                      <Ionicons name="call" size={14} color="#059669" />
                      <Text style={styles.phoneBtnText}>Call</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Occurrence Time & Police Station */}
                <View style={[styles.metaRow, { borderTopColor: colors.border }]}>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>
                      Occurred: {incident.dateTime}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="business-outline" size={14} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
                      {incident.policeStation.split('(')[0]}
                    </Text>
                  </View>
                </View>

                {/* Evidence Indicators & Officer */}
                <View style={styles.footerRow}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={styles.evidenceTag}>
                      <Ionicons name="images-outline" size={13} color="#2563EB" />
                      <Text style={styles.evidenceTagText}>
                        {incident.evidence.photos.length} Photos
                      </Text>
                    </View>
                    <View style={styles.evidenceTag}>
                      <Ionicons name="videocam-outline" size={13} color="#7C3AED" />
                      <Text style={styles.evidenceTagText}>
                        {incident.evidence.videos.length} Videos
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.assignedOfficerText, { color: colors.textMuted }]}>
                    👮 {incident.assignedOfficer ? incident.assignedOfficer.name : 'Unassigned'}
                  </Text>
                </View>

                {/* Action Buttons Row */}
                <View style={[styles.cardActionsRow, { borderTopColor: colors.border }]}>
                  <TouchableOpacity
                    style={styles.cardSecBtn}
                    onPress={() => handleViewOnMap(incident)}
                  >
                    <Ionicons name="map-outline" size={14} color="#EF4444" />
                    <Text style={[styles.cardSecBtnText, { color: '#EF4444' }]}>View Location</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.cardPrimBtn, { backgroundColor: '#EF4444' }]}
                    onPress={() => {
                      setSelectedIncident(incident);
                      setActiveDossierTab('overview');
                    }}
                  >
                    <Text style={styles.cardPrimBtnText}>Investigation Dossier</Text>
                    <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* MODAL: COMPREHENSIVE INCIDENT INVESTIGATION DOSSIER                       */}
      {/* ========================================================================= */}
      <Modal
        visible={!!selectedIncident}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedIncident(null)}
      >
        {selectedIncident && (
          <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.cardBackground }]}>
            {/* Modal Header */}
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                    {selectedIncident.incidentId}
                  </Text>
                  <View style={[styles.badge, getStatusBadgeStyle(selectedIncident.status)]}>
                    <Text style={[styles.badgeText, { color: getStatusBadgeStyle(selectedIncident.status).text }]}>
                      {selectedIncident.status}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.modalSubtitle, { color: colors.textMuted }]}>
                  {selectedIncident.incidentCategory} • {selectedIncident.policeStation}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.modalCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                onPress={() => setSelectedIncident(null)}
              >
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Sub-Tab Navigation inside Dossier */}
            <View style={[styles.dossierTabBar, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderBottomColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'overview' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('overview')}
              >
                <Ionicons
                  name="document-text"
                  size={15}
                  color={activeDossierTab === 'overview' ? '#EF4444' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'overview' ? '#EF4444' : colors.textMuted },
                  ]}
                >
                  Overview & Case
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'evidence' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('evidence')}
              >
                <Ionicons
                  name="images"
                  size={15}
                  color={activeDossierTab === 'evidence' ? '#EF4444' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'evidence' ? '#EF4444' : colors.textMuted },
                  ]}
                >
                  Evidence Vault ({selectedIncident.evidence.photos.length + selectedIncident.evidence.videos.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'investigation' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('investigation')}
              >
                <Ionicons
                  name="git-commit"
                  size={15}
                  color={activeDossierTab === 'investigation' ? '#EF4444' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'investigation' ? '#EF4444' : colors.textMuted },
                  ]}
                >
                  Investigation Track
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 50 }}>
              {/* TAB 1: OVERVIEW & CASE DETAILS */}
              {activeDossierTab === 'overview' && (
                <>
                  {/* Status Banner */}
                  <View style={[styles.dossierStatusBanner, { backgroundColor: getStatusBadgeStyle(selectedIncident.status).bg, borderColor: getStatusBadgeStyle(selectedIncident.status).border }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierStatusLabel, { color: getStatusBadgeStyle(selectedIncident.status).text }]}>
                        CURRENT CASE STATUS
                      </Text>
                      <Text style={[styles.dossierStatusValue, { color: getStatusBadgeStyle(selectedIncident.status).text }]}>
                        {selectedIncident.status}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.quickUpdateStatusBtn, { backgroundColor: getStatusBadgeStyle(selectedIncident.status).text }]}
                      onPress={() => setStatusPickerVisible(true)}
                    >
                      <Ionicons name="refresh-circle" size={16} color="#FFFFFF" />
                      <Text style={styles.quickUpdateStatusText}>Update Status</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Section 1: Incident Description & Time */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="alert-circle-outline" size={18} color="#EF4444" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>1. Incident Narrative & Timing</Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Category:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedIncident.incidentCategory}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Occurrence Date & Time:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedIncident.dateTime}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Submission Date:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedIncident.submissionDate}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Statutory Registration:</Text>
                      <Text style={[styles.dossierVal, { color: '#B91C1C', fontWeight: '700' }]}>
                        {selectedIncident.firNumber || 'Pending Inquiry'}
                      </Text>
                    </View>

                    <View style={[styles.narrativeBox, { backgroundColor: isDarkMode ? colors.cardBackground : '#FFFFFF', borderColor: colors.border }]}>
                      <Text style={[styles.narrativeLabel, { color: colors.textMuted }]}>CITIZEN INCIDENT STATEMENT:</Text>
                      <Text style={[styles.narrativeText, { color: colors.textDark }]}>
                        "{selectedIncident.incidentDescription}"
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
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Full Name:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedIncident.citizenDetails?.name || selectedIncident.complainantName || 'Citizen'}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Phone Number:</Text>
                      <TouchableOpacity
                        style={styles.clickablePhone}
                        onPress={() => handleDialPhone(selectedIncident.citizenDetails?.phone || selectedIncident.contactNumber, selectedIncident.citizenDetails?.name || 'Citizen')}
                      >
                        <Text style={[styles.clickablePhoneText, { color: '#2563EB' }]}>
                          {selectedIncident.citizenDetails?.phone || selectedIncident.contactNumber || 'N/A'} 📞
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Email Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedIncident.citizenDetails?.email || 'N/A'}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Residential Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedIncident.citizenDetails?.address || selectedIncident.location || 'Coimbatore'}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Identity Proof:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedIncident.citizenDetails?.idProof || 'Verified in person'}
                      </Text>
                    </View>
                  </View>

                  {/* Section 3: Incident Location & Mapping */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="location-outline" size={18} color="#EF4444" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>3. Incident Location & Geotag</Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Street Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedIncident.incidentLocation.address}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Landmark / Vicinity:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedIncident.incidentLocation.landmark}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>GPS Coordinates:</Text>
                      <Text style={[styles.dossierVal, { color: '#059669', fontWeight: '700' }]}>
                        {selectedIncident.incidentLocation.coordinates.latitude}° N, {selectedIncident.incidentLocation.coordinates.longitude}° E
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Jurisdiction Station:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedIncident.policeStation}
                      </Text>
                    </View>

                    {/* Dual Map Navigation Buttons */}
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                      <TouchableOpacity
                        style={[styles.mapActionButton, { backgroundColor: '#EF4444', flex: 1 }]}
                        onPress={() => handleViewOnMap(selectedIncident)}
                      >
                        <Ionicons name="map" size={15} color="#FFFFFF" />
                        <Text style={styles.mapActionButtonText}>View on Tactical Map</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.mapActionButton, { backgroundColor: '#2563EB', flex: 1 }]}
                        onPress={() => handleOpenExternalMaps(selectedIncident)}
                      >
                        <Ionicons name="navigate" size={15} color="#FFFFFF" />
                        <Text style={styles.mapActionButtonText}>Google / GPS Route</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Section 4: Assigned Officer */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="shield-checkmark-outline" size={18} color="#059669" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>4. Assigned Investigating Officer</Text>
                    </View>

                    {selectedIncident.assignedOfficer ? (
                      <>
                        <View style={styles.dossierInfoRow}>
                          <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Officer Name:</Text>
                          <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                            {selectedIncident.assignedOfficer.name} ({selectedIncident.assignedOfficer.rank})
                          </Text>
                        </View>
                        <View style={styles.dossierInfoRow}>
                          <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Badge / Police ID:</Text>
                          <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                            {selectedIncident.assignedOfficer.badge}
                          </Text>
                        </View>
                        <View style={styles.dossierInfoRow}>
                          <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Officer Phone:</Text>
                          <TouchableOpacity
                            style={styles.clickablePhone}
                            onPress={() => handleDialPhone(selectedIncident.assignedOfficer.phone, selectedIncident.assignedOfficer.name)}
                          >
                            <Text style={[styles.clickablePhoneText, { color: '#059669' }]}>
                              {selectedIncident.assignedOfficer.phone} 📞
                            </Text>
                          </TouchableOpacity>
                        </View>
                        <View style={styles.dossierInfoRow}>
                          <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Assigned At:</Text>
                          <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                            {selectedIncident.assignedOfficer.assignedAt}
                          </Text>
                        </View>

                        <TouchableOpacity
                          style={[styles.reassignBtn, { borderColor: colors.border, backgroundColor: colors.cardBackground }]}
                          onPress={() => {
                            setOfficerNameInput(selectedIncident.assignedOfficer.name);
                            setOfficerRankInput(selectedIncident.assignedOfficer.rank);
                            setOfficerPhoneInput(selectedIncident.assignedOfficer.phone);
                            setOfficerStationInput(selectedIncident.policeStation);
                            setAssignModalVisible(true);
                          }}
                        >
                          <Ionicons name="swap-horizontal" size={15} color={colors.primary} />
                          <Text style={[styles.reassignBtnText, { color: colors.primary }]}>Reassign Investigating Officer</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <View style={{ alignItems: 'center', paddingVertical: 14 }}>
                        <Ionicons name="person-add-outline" size={32} color={colors.textMuted} />
                        <Text style={[styles.emptySubtitle, { color: colors.textMuted, marginVertical: 6 }]}>
                          No investigating officer assigned to this case yet.
                        </Text>
                        <TouchableOpacity
                          style={[styles.assignPrimaryBtn, { backgroundColor: colors.primary }]}
                          onPress={() => {
                            setOfficerNameInput('SI R. Selvam');
                            setOfficerRankInput('Sub-Inspector of Police');
                            setOfficerPhoneInput('+91 94441 23001');
                            setOfficerStationInput(selectedIncident.policeStation);
                            setAssignModalVisible(true);
                          }}
                        >
                          <Ionicons name="person-add" size={15} color="#FFFFFF" />
                          <Text style={styles.assignPrimaryBtnText}>Assign Investigating Officer</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </>
              )}

              {/* TAB 2: EVIDENCE VAULT (PHOTOS & VIDEOS) */}
              {activeDossierTab === 'evidence' && (
                <>
                  <View style={styles.evidenceVaultHeader}>
                    <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                      Photo Evidence ({selectedIncident.evidence.photos.length})
                    </Text>
                    <Text style={[styles.vaultSectionSub, { color: colors.textMuted }]}>
                      Photographs uploaded by citizen at time of incident reporting
                    </Text>
                  </View>

                  {selectedIncident.evidence.photos.length === 0 ? (
                    <View style={[styles.noEvidenceBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                      <Ionicons name="images-outline" size={32} color={colors.textMuted} />
                      <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>No photographic evidence submitted.</Text>
                    </View>
                  ) : (
                    selectedIncident.evidence.photos.map((photo) => (
                      <View
                        key={photo.id}
                        style={[styles.evidenceCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}
                      >
                        <TouchableOpacity
                          activeOpacity={0.9}
                          onPress={() => setLightboxImage(photo)}
                        >
                          <Image source={{ uri: photo.url }} style={styles.evidenceImagePreview} />
                          <View style={styles.zoomOverlayBadge}>
                            <Ionicons name="scan-outline" size={14} color="#FFFFFF" />
                            <Text style={styles.zoomOverlayText}>Tap to Inspect High-Res</Text>
                          </View>
                        </TouchableOpacity>

                        <View style={styles.evidenceInfoBox}>
                          <Text style={[styles.evidenceCaption, { color: colors.textDark }]}>
                            {photo.caption}
                          </Text>
                          <View style={styles.evidenceMetaRow}>
                            <Text style={[styles.evidenceMetaText, { color: colors.textMuted }]}>
                              🕒 {photo.timestamp} • {photo.resolution}
                            </Text>
                            <TouchableOpacity
                              style={[
                                styles.verifyToggleBadge,
                                { backgroundColor: photo.verified ? '#DCFCE7' : '#FEF3C7', borderColor: photo.verified ? '#86EFAC' : '#FDE68A' },
                              ]}
                              onPress={() => handleToggleEvidenceVerification('photo', photo.id, photo.verified)}
                            >
                              <Ionicons
                                name={photo.verified ? 'checkmark-circle' : 'alert-circle'}
                                size={13}
                                color={photo.verified ? '#15803D' : '#B45309'}
                              />
                              <Text style={[styles.verifyToggleText, { color: photo.verified ? '#15803D' : '#B45309' }]}>
                                {photo.verified ? 'Verified Evidence' : 'Unverified • Tap to Verify'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    ))
                  )}

                  {/* Video Evidence Section */}
                  <View style={[styles.evidenceVaultHeader, { marginTop: 24 }]}>
                    <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                      Video Evidence ({selectedIncident.evidence.videos.length})
                    </Text>
                    <Text style={[styles.vaultSectionSub, { color: colors.textMuted }]}>
                      CCTV recordings, mobile video recordings & dashcam files
                    </Text>
                  </View>

                  {selectedIncident.evidence.videos.length === 0 ? (
                    <View style={[styles.noEvidenceBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                      <Ionicons name="videocam-outline" size={32} color={colors.textMuted} />
                      <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>No video recordings attached.</Text>
                    </View>
                  ) : (
                    selectedIncident.evidence.videos.map((video) => (
                      <View
                        key={video.id}
                        style={[styles.evidenceCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}
                      >
                        <TouchableOpacity
                          style={styles.videoThumbnailContainer}
                          activeOpacity={0.85}
                          onPress={() => setPlayingVideo(video)}
                        >
                          <Image source={{ uri: video.thumbnail }} style={styles.evidenceVideoThumbnail} />
                          <View style={styles.playButtonCircle}>
                            <Ionicons name="play" size={28} color="#FFFFFF" style={{ marginLeft: 4 }} />
                          </View>
                          <View style={styles.durationPill}>
                            <Ionicons name="time" size={12} color="#FFFFFF" />
                            <Text style={styles.durationText}>{video.duration}</Text>
                          </View>
                        </TouchableOpacity>

                        <View style={styles.evidenceInfoBox}>
                          <Text style={[styles.evidenceCaption, { color: colors.textDark }]}>
                            {video.caption}
                          </Text>
                          <View style={styles.evidenceMetaRow}>
                            <Text style={[styles.evidenceMetaText, { color: colors.textMuted }]}>
                              🕒 Recorded: {video.timestamp}
                            </Text>
                            <TouchableOpacity
                              style={[
                                styles.verifyToggleBadge,
                                { backgroundColor: video.verified ? '#DCFCE7' : '#FEF3C7', borderColor: video.verified ? '#86EFAC' : '#FDE68A' },
                              ]}
                              onPress={() => handleToggleEvidenceVerification('video', video.id, video.verified)}
                            >
                              <Ionicons
                                name={video.verified ? 'checkmark-circle' : 'alert-circle'}
                                size={13}
                                color={video.verified ? '#15803D' : '#B45309'}
                              />
                              <Text style={[styles.verifyToggleText, { color: video.verified ? '#15803D' : '#B45309' }]}>
                                {video.verified ? 'Certified Video Clip' : 'Pending Forensic Verification'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    ))
                  )}

                  {/* Documents Section */}
                  {selectedIncident.evidence.documents && selectedIncident.evidence.documents.length > 0 && (
                    <>
                      <View style={[styles.evidenceVaultHeader, { marginTop: 24 }]}>
                        <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                          Documentary Evidence ({selectedIncident.evidence.documents.length})
                        </Text>
                      </View>
                      {selectedIncident.evidence.documents.map((doc) => (
                        <View
                          key={doc.id}
                          style={[styles.docItemRow, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                        >
                          <Ionicons name="document-attach" size={22} color="#EF4444" />
                          <View style={{ flex: 1, marginLeft: 10 }}>
                            <Text style={[styles.docItemName, { color: colors.textDark }]}>{doc.name}</Text>
                            <Text style={[styles.docItemSize, { color: colors.textMuted }]}>
                              Size: {doc.size} • Uploaded: {doc.uploadedAt}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={[styles.docDownloadBtn, { backgroundColor: colors.iconBoxBackground }]}
                            onPress={() => Alert.alert('Evidence File Access', `Downloading certified forensic document:\n${doc.name}`)}
                          >
                            <Ionicons name="download-outline" size={16} color={colors.primary} />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </>
                  )}
                </>
              )}

              {/* TAB 3: INVESTIGATION TRACK & CASE DIARY */}
              {activeDossierTab === 'investigation' && (
                <>
                  <View style={styles.investigationHeaderBox}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                        Investigation Log & Case Diary
                      </Text>
                      <Text style={[styles.vaultSectionSub, { color: colors.textMuted }]}>
                        Chronological record of police inquiries, seizures, and FIR progress
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.addDiaryEntryBtn, { backgroundColor: '#EF4444' }]}
                      onPress={() => setActionModalVisible(true)}
                    >
                      <Ionicons name="add-circle" size={16} color="#FFFFFF" />
                      <Text style={styles.addDiaryEntryText}>Add Action Log</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Investigation Timeline */}
                  <View style={styles.timelineWrapper}>
                    {selectedIncident.investigationTimeline.map((item, index) => {
                      const isLast = index === selectedIncident.investigationTimeline.length - 1;
                      return (
                        <View key={item.id} style={styles.timelineRow}>
                          <View style={styles.timelineLeftColumn}>
                            <View style={[styles.timelineNode, { backgroundColor: '#EF4444' }]}>
                              <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                            </View>
                            {!isLast && <View style={[styles.timelineVerticalBar, { backgroundColor: '#CBD5E1' }]} />}
                          </View>

                          <View style={[styles.timelineContentCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                            <View style={styles.timelineHeaderRow}>
                              <Text style={[styles.timelineActionTitle, { color: colors.textPrimary }]}>
                                {item.title}
                              </Text>
                              <Text style={[styles.timelineDateText, { color: colors.textMuted }]}>
                                {item.date}
                              </Text>
                            </View>

                            <Text style={[styles.timelineDetailsText, { color: colors.textDark }]}>
                              {item.details}
                            </Text>

                            <View style={styles.timelineFooterRow}>
                              <Ionicons name="shield" size={12} color="#EF4444" />
                              <Text style={[styles.timelineOfficerText, { color: colors.textMuted }]}>
                                Logged by: {item.officer}
                              </Text>
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </>
              )}
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: PHOTO LIGHTBOX                                                    */}
      {/* ========================================================================= */}
      <Modal visible={!!lightboxImage} transparent animationType="fade" onRequestClose={() => setLightboxImage(null)}>
        {lightboxImage && (
          <View style={styles.lightboxContainer}>
            <SafeAreaView style={styles.lightboxSafeArea}>
              <View style={styles.lightboxHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lightboxTitle} numberOfLines={1}>
                    Evidence Photo Inspection
                  </Text>
                  <Text style={styles.lightboxSub}>{lightboxImage.timestamp} • {lightboxImage.resolution}</Text>
                </View>
                <TouchableOpacity style={styles.lightboxCloseBtn} onPress={() => setLightboxImage(null)}>
                  <Ionicons name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.lightboxImageContainer}>
                <Image source={{ uri: lightboxImage.url }} style={styles.lightboxFullImage} resizeMode="contain" />
              </View>

              <View style={styles.lightboxFooter}>
                <Text style={styles.lightboxCaptionText}>{lightboxImage.caption}</Text>
                <TouchableOpacity
                  style={[styles.verifyButtonLightbox, { backgroundColor: lightboxImage.verified ? '#15803D' : '#EF4444' }]}
                  onPress={() => {
                    handleToggleEvidenceVerification('photo', lightboxImage.id, lightboxImage.verified);
                    setLightboxImage((prev) => ({ ...prev, verified: !prev.verified }));
                  }}
                >
                  <Ionicons name={lightboxImage.verified ? 'checkmark-circle' : 'shield'} size={16} color="#FFFFFF" />
                  <Text style={styles.verifyButtonLightboxText}>
                    {lightboxImage.verified ? 'Evidence Certified (Court Submission)' : 'Certify Photo Evidence'}
                  </Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </View>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: VIDEO EVIDENCE PLAYER SIMULATION                                  */}
      {/* ========================================================================= */}
      <Modal visible={!!playingVideo} transparent animationType="fade" onRequestClose={() => setPlayingVideo(null)}>
        {playingVideo && (
          <View style={styles.lightboxContainer}>
            <SafeAreaView style={styles.lightboxSafeArea}>
              <View style={styles.lightboxHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lightboxTitle} numberOfLines={1}>
                    Video Evidence Playback
                  </Text>
                  <Text style={styles.lightboxSub}>Duration: {playingVideo.duration} • Recorded: {playingVideo.timestamp}</Text>
                </View>
                <TouchableOpacity style={styles.lightboxCloseBtn} onPress={() => setPlayingVideo(null)}>
                  <Ionicons name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.videoPlayerBox}>
                <Image source={{ uri: playingVideo.thumbnail }} style={styles.videoPlayerCover} resizeMode="cover" />
                <View style={styles.videoPlayingOverlay}>
                  <Ionicons name="play-circle" size={64} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.videoPlayingText}>Playing Digital Forensic Clip...</Text>
                </View>

                {/* Video Controls Bar */}
                <View style={styles.videoControlsBar}>
                  <Ionicons name="pause" size={20} color="#FFFFFF" />
                  <View style={styles.videoProgressBar}>
                    <View style={[styles.videoProgressFilled, { width: '45%' }]} />
                  </View>
                  <Text style={styles.videoTimeCode}>0:18 / {playingVideo.duration}</Text>
                </View>
              </View>

              <View style={styles.lightboxFooter}>
                <Text style={styles.lightboxCaptionText}>{playingVideo.caption}</Text>
                <Text style={[styles.lightboxSub, { marginTop: 4, color: '#94A3B8' }]}>
                  SHA-256 Hash Verified • Tamper-proof Police Vault Ingestion
                </Text>
              </View>
            </SafeAreaView>
          </View>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: ASSIGN INVESTIGATING OFFICER                                       */}
      {/* ========================================================================= */}
      <Modal visible={assignModalVisible} transparent animationType="slide" onRequestClose={() => setAssignModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Assign Investigating Officer</Text>
              <TouchableOpacity onPress={() => setAssignModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Designated Officer Name</Text>
              <TextInput
                style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. SI M. Karthikeyan"
                placeholderTextColor={colors.textMuted}
                value={officerNameInput}
                onChangeText={setOfficerNameInput}
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Rank / Designation</Text>
              <TextInput
                style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. Sub-Inspector of Police (Crime)"
                placeholderTextColor={colors.textMuted}
                value={officerRankInput}
                onChangeText={setOfficerRankInput}
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Officer Contact Phone</Text>
              <TextInput
                style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. +91 94441 23004"
                placeholderTextColor={colors.textMuted}
                value={officerPhoneInput}
                onChangeText={setOfficerPhoneInput}
                keyboardType="phone-pad"
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Police Station / Division</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
                {POLICE_STATIONS.filter((s) => s !== 'ALL').map((station) => (
                  <TouchableOpacity
                    key={station}
                    style={[
                      styles.stationPill,
                      { backgroundColor: colors.iconBoxBackground, borderColor: colors.border },
                      officerStationInput === station && [styles.activeStationPill, { backgroundColor: colors.primary, borderColor: colors.primary }],
                    ]}
                    onPress={() => setOfficerStationInput(station)}
                  >
                    <Text
                      style={[
                        styles.stationPillText,
                        { color: colors.textMuted },
                        officerStationInput === station && styles.activeStationPillText,
                      ]}
                    >
                      {station.split('(')[0]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </ScrollView>

            <View style={styles.dialogActionsRow}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setAssignModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: colors.primary }]}
                onPress={handleConfirmAssignment}
              >
                <Text style={styles.dialogConfirmText}>Confirm Assignment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: ADD CASE DIARY ENTRY                                               */}
      {/* ========================================================================= */}
      <Modal visible={actionModalVisible} transparent animationType="slide" onRequestClose={() => setActionModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Record Case Diary Milestone</Text>
              <TouchableOpacity onPress={() => setActionModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Action Title</Text>
              <TextInput
                style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. Suspect Intercepted / CCTV ANPR Match / FIR Registered"
                placeholderTextColor={colors.textMuted}
                value={actionTitleInput}
                onChangeText={setActionTitleInput}
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Investigation Details</Text>
              <TextInput
                style={[styles.dialogInputArea, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="Detailed inquiry statement, recovery memo, witness records..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={4}
                value={actionDetailsInput}
                onChangeText={setActionDetailsInput}
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>FIR Number (Optional)</Text>
              <TextInput
                style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. FIR No. 348/2026 u/s 305 BNS"
                placeholderTextColor={colors.textMuted}
                value={firNumberInput}
                onChangeText={setFirNumberInput}
              />
            </ScrollView>

            <View style={styles.dialogActionsRow}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setActionModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: '#EF4444' }]}
                onPress={handleConfirmActionLog}
              >
                <Text style={styles.dialogConfirmText}>Save Milestone</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: UPDATE STATUS                                                      */}
      {/* ========================================================================= */}
      <Modal visible={statusPickerVisible} transparent animationType="fade" onRequestClose={() => setStatusPickerVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Update Investigation Status</Text>
              <TouchableOpacity onPress={() => setStatusPickerVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.textMuted, marginBottom: 8 }]}>Select New Lifecycle Status:</Text>
            <ScrollView style={{ maxHeight: 250 }}>
              {INCIDENT_STATUSES.filter((s) => s !== 'ALL').map((statusOption) => (
                <TouchableOpacity
                  key={statusOption}
                  style={[
                    styles.statusOptionRow,
                    { borderColor: colors.border },
                    selectedIncident?.status === statusOption && { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
                  ]}
                  onPress={() => handleConfirmStatusUpdate(statusOption)}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      { color: colors.textDark },
                      selectedIncident?.status === statusOption && { color: '#2563EB', fontWeight: '700' },
                    ]}
                  >
                    {statusOption}
                  </Text>
                  {selectedIncident?.status === statusOption && (
                    <Ionicons name="checkmark-circle" size={18} color="#2563EB" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 14 }]}>Audit Remark / Rationale (Optional)</Text>
            <TextInput
              style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
              placeholder="e.g. Forwarded to Crime Branch for in-depth probe"
              placeholderTextColor={colors.textMuted}
              value={statusNoteInput}
              onChangeText={setStatusNoteInput}
            />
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
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  kpiLabel: {
    fontSize: 9.5,
    fontWeight: '600',
    textTransform: 'uppercase',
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
  incidentCard: {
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
  categoryBanner: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  categoryTitle: {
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
  whistleblowerBadge: {
    backgroundColor: '#334155',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  whistleblowerText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '800',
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
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  evidenceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  evidenceTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E293B',
  },
  assignedOfficerText: {
    fontSize: 11,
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
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  cardSecBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardPrimBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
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
    borderBottomColor: '#EF4444',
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
  quickUpdateStatusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  quickUpdateStatusText: {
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
  reassignBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 10,
  },
  reassignBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  assignPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  assignPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  evidenceVaultHeader: {
    marginBottom: 10,
  },
  vaultSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  vaultSectionSub: {
    fontSize: 11,
    marginTop: 2,
  },
  noEvidenceBox: {
    padding: 24,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 16,
  },
  evidenceCard: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  evidenceImagePreview: {
    width: '100%',
    height: 190,
    backgroundColor: '#0F172A',
  },
  zoomOverlayBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  zoomOverlayText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  evidenceInfoBox: {
    padding: 12,
  },
  evidenceCaption: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 6,
  },
  evidenceMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  evidenceMetaText: {
    fontSize: 10.5,
  },
  verifyToggleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  verifyToggleText: {
    fontSize: 10,
    fontWeight: '700',
  },
  videoThumbnailContainer: {
    width: '100%',
    height: 190,
    position: 'relative',
    backgroundColor: '#000000',
  },
  evidenceVideoThumbnail: {
    width: '100%',
    height: '100%',
  },
  playButtonCircle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -26,
    marginLeft: -26,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationPill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.8)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  docItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  docItemName: {
    fontSize: 12,
    fontWeight: '700',
  },
  docItemSize: {
    fontSize: 10.5,
    marginTop: 2,
  },
  docDownloadBtn: {
    padding: 8,
    borderRadius: 6,
  },
  investigationHeaderBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  addDiaryEntryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addDiaryEntryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  timelineWrapper: {
    paddingLeft: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  timelineLeftColumn: {
    alignItems: 'center',
    width: 24,
  },
  timelineNode: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  timelineVerticalBar: {
    width: 2,
    flex: 1,
    marginVertical: 2,
  },
  timelineContentCard: {
    flex: 1,
    marginLeft: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timelineActionTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
  timelineDateText: {
    fontSize: 10,
  },
  timelineDetailsText: {
    fontSize: 11.5,
    lineHeight: 16,
    marginBottom: 6,
  },
  timelineFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timelineOfficerText: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  lightboxContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  lightboxSafeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  lightboxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  lightboxTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  lightboxSub: {
    color: '#94A3B8',
    fontSize: 11,
  },
  lightboxCloseBtn: {
    padding: 6,
  },
  lightboxImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightboxFullImage: {
    width: '100%',
    height: '100%',
  },
  lightboxFooter: {
    padding: 16,
    backgroundColor: 'rgba(15,23,42,0.9)',
  },
  lightboxCaptionText: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  verifyButtonLightbox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  verifyButtonLightboxText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  videoPlayerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  videoPlayerCover: {
    width: '100%',
    height: '100%',
  },
  videoPlayingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlayingText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
  },
  videoControlsBar: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  videoProgressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#64748B',
    borderRadius: 2,
    overflow: 'hidden',
  },
  videoProgressFilled: {
    height: '100%',
    backgroundColor: '#EF4444',
  },
  videoTimeCode: {
    color: '#FFFFFF',
    fontSize: 11,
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
  dialogInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  dialogInputArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  stationPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 6,
  },
  activeStationPill: {
    borderWidth: 1,
  },
  stationPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  activeStationPillText: {
    color: '#FFFFFF',
    fontWeight: '700',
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dialogConfirmText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  statusOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 6,
  },
  statusOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default IncidentInformationView;
