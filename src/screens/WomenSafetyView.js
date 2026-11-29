// src/screens/WomenSafetyView.js
// Module 3: Women's Safety Monitoring & Rapid Protection View
//
// Features:
// - Real-time monitoring of women safety requests (Immediate distress vs Normal preventive transit)
// - Citizen telemetry: Name, Phone (1-tap dial), Age, Address, Living Arrangement (Alone, Hostel, Family, PG)
// - Live Location & Device Health: Real-time GPS coordinates, Battery Level (Low battery warnings), Speed, Movement
// - Admin Actions:
//   1. View Live / Request Location: Live GPS Radar & direct tactical map navigation
//   2. View Request Details: Complete dossier with living type, threat summary, emergency contacts
//   3. Contact / Forward to Relevant Police Unit: Fast forwarding to All-Women Police Station (AWPS), Amma Patrol Pink Cruisers, PCR units
//   4. View Response History: Full chronological timeline of dispatches, radio checks, on-scene arrival, and citizen safe confirmation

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
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import {
  subscribeToWomenSafetyUpdates,
  getWomenSafetyStats,
  updateWomenSafetyStatus,
  forwardToPoliceUnit,
  assignWomenSafetyOfficer,
  logResponseHistory,
  WOMEN_SAFETY_STATUSES,
  REQUEST_TYPES,
  LIVING_TYPES,
  POLICE_UNITS_LIST,
} from '../services/womenSafetyService';

const { width } = Dimensions.get('window');

// Custom Official Emblem for Women Safety Monitoring
export const WomenSafetyLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    {/* Protective Outer Shield */}
    <Path
      d="M32 4L55 14V32C55 45.5 44.5 56.5 32 60C19.5 56.5 9 45.5 9 32V14L32 4Z"
      fill="#1E1B4B"
      stroke="#EC4899"
      strokeWidth="2.5"
    />
    {/* Inner Radar Pulses */}
    <Circle cx="32" cy="32" r="16" stroke="#F472B6" strokeWidth="1.2" strokeDasharray="3 3" opacity={0.6} />
    <Circle cx="32" cy="32" r="10" stroke="#F43F5E" strokeWidth="1.5" opacity={0.8} />
    {/* Stylized Female Figure / Protective Wings */}
    <Circle cx="32" cy="22" r="4.5" fill="#FDE047" />
    <Path
      d="M24 40C24 33.5 27.5 30 32 30C36.5 30 40 33.5 40 40"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Protective Wing Arc */}
    <Path
      d="M18 34C18 26 24 20 32 20C40 20 46 26 46 34"
      stroke="#F472B6"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="2 3"
    />
    {/* Alert Core Pin */}
    <Circle cx="32" cy="35" r="2" fill="#EF4444" />
  </Svg>
);

const WomenSafetyView = ({ onBackToHub, navigation }) => {
  const { colors, isDarkMode } = useTheme();

  // Data State
  const [requestsList, setRequestsList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    immediate: 0,
    normal: 0,
    activeAlerts: 0,
    enRouteOrOnScene: 0,
    resolved: 0,
  });

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedLivingFilter, setSelectedLivingFilter] = useState('ALL');

  // Selected Dossier State
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [activeDossierTab, setActiveDossierTab] = useState('overview'); // 'overview' | 'dispatch' | 'history'

  // Unit Forwarding Modal State
  const [forwardModalVisible, setForwardModalVisible] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(POLICE_UNITS_LIST[0]);
  const [forwardOfficerName, setForwardOfficerName] = useState('WSI S. Soundarya');
  const [forwardOfficerRank, setForwardOfficerRank] = useState('Women Sub-Inspector');
  const [forwardOfficerPhone, setForwardOfficerPhone] = useState('+91 94441 55678');
  const [dispatchNotes, setDispatchNotes] = useState('');

  // Status Picker Modal State
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);
  const [statusAuditNote, setStatusAuditNote] = useState('');

  // Real-time Subscriptions
  useEffect(() => {
    const unsubscribe = subscribeToWomenSafetyUpdates((list) => {
      setRequestsList(list);
      setStats(getWomenSafetyStats());
    });
    return () => unsubscribe();
  }, []);

  // Sync selected dossier if data updates
  useEffect(() => {
    if (selectedRequest) {
      const updated = requestsList.find((r) => r.id === selectedRequest.id);
      if (updated) setSelectedRequest(updated);
    }
  }, [requestsList]);

  // Filtering Logic
  const filteredRequests = requestsList.filter((item) => {
    const matchesType =
      selectedTypeFilter === 'ALL' || item.requestType.toLowerCase() === selectedTypeFilter.toLowerCase();
    const matchesStatus =
      selectedStatusFilter === 'ALL' || item.currentStatus.toLowerCase() === selectedStatusFilter.toLowerCase();
    const matchesLiving =
      selectedLivingFilter === 'ALL' || item.livingType.toLowerCase() === selectedLivingFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.requestId.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.phoneNumber.includes(q) ||
      item.address.toLowerCase().includes(q) ||
      item.liveLocation.address.toLowerCase().includes(q) ||
      item.threatSummary.toLowerCase().includes(q);

    return matchesType && matchesStatus && matchesLiving && matchesSearch;
  });

  // Action: Call Phone
  const handleDialPhone = (phone, name) => {
    if (!phone || phone.includes('Unknown') || phone.includes('N/A')) {
      Alert.alert('Phone Unavailable', 'No valid contact number provided.');
      return;
    }
    Alert.alert(
      'Dial Contact',
      `Establish emergency telephone connection to ${name}?\nNumber: ${phone}`,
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

  // Action: View Live Location on Tactical Map
  const handleViewOnMap = (req) => {
    if (selectedRequest) setSelectedRequest(null);
    navigation.navigate('LocationMap', {
      caseItem: {
        id: req.id,
        caseNo: req.requestId,
        title: `WOMEN SAFETY (${req.requestType}): ${req.name}`,
        category: 'Women Safety',
        categoryColor: req.requestType === 'Immediate' ? '#DC2626' : '#EC4899',
        status: req.currentStatus,
        priority: req.requestType === 'Immediate' ? 'CRITICAL' : 'HIGH',
        timeAgo: `Triggered: ${req.requestTime}`,
        locationName: req.liveLocation.landmark || req.liveLocation.address.split(',')[0],
        address: `${req.liveLocation?.address || req.address} (Battery: ${req.liveLocation?.batteryLevel || '90%'})`,
        latitude: req.liveLocation?.coordinates?.latitude || req.latitude,
        longitude: req.liveLocation?.coordinates?.longitude || req.longitude,
        officer: req.assignedOfficer ? `${req.assignedOfficer.name} (${req.assignedOfficer.patrolVehicle})` : 'Unassigned',
        phone: req.phoneNumber,
        reportedBy: `${req.name} (Age: ${req.age}, ${req.livingType})`,
        desc: `${req.threatSummary}\n\nLive GPS: ${req.liveLocation.coordinates.latitude}° N, ${req.liveLocation.coordinates.longitude}° E. Speed: ${req.liveLocation.speed}. Battery: ${req.liveLocation.batteryLevel}. Emergency Contact: ${req.emergencyContacts[0]?.name || 'N/A'} (${req.emergencyContacts[0]?.phone || 'N/A'}).`,
        mapX: req.liveLocation.mapX || 50,
        mapY: req.liveLocation.mapY || 50,
        icon: 'warning',
      },
    });
  };

  // Action: Open External Route
  const handleOpenExternalMaps = (req) => {
    const lat = req.liveLocation.coordinates.latitude;
    const lng = req.liveLocation.coordinates.longitude;
    const label = encodeURIComponent(`Live Citizen Location: ${req.name}`);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    });
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
    });
  };

  // Action: Confirm Forward / Dispatch to Unit
  const handleConfirmForward = async () => {
    try {
      await forwardToPoliceUnit(
        selectedRequest.id,
        selectedUnit,
        {
          name: forwardOfficerName.trim() || 'Unit In-Charge',
          rank: forwardOfficerRank.trim() || 'Officer',
          phone: forwardOfficerPhone.trim() || '+91 94441 55000',
          station: selectedUnit,
        },
        dispatchNotes.trim() || `Urgent notification transmitted to ${selectedUnit}. Immediate response authorized.`
      );
      setForwardModalVisible(false);
      setDispatchNotes('');
      Alert.alert(
        'Unit Forwarded & Dispatched',
        `Safety request successfully transmitted to ${selectedUnit}. Designated: ${forwardOfficerName}.`
      );
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Action: Confirm Status Update
  const handleConfirmStatusUpdate = async (newStatus) => {
    try {
      await updateWomenSafetyStatus(selectedRequest.id, newStatus, statusAuditNote.trim() || `Status updated to ${newStatus}`);
      setStatusPickerVisible(false);
      setStatusAuditNote('');
      Alert.alert('Status Updated', `Women safety status set to: ${newStatus}`);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Helper styles
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Active / Alert':
        return { bg: '#FEE2E2', text: '#DC2626', border: '#FECACA' };
      case 'Dispatched':
        return { bg: '#FFEDD5', text: '#EA580C', border: '#FED7AA' };
      case 'Officer En Route':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'On Scene / Safe Escort':
        return { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF' };
      case 'Assistance Provided / Resolved':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'Closed':
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
      default:
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Navigation Header */}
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
          <WomenSafetyLogo size={36} />
          <View style={{ marginLeft: 10, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.mainHeaderTitle, { color: colors.textPrimary }]}>Women's Safety Monitoring</Text>
              <View style={[styles.moduleTag, { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' }]}>
                <Text style={[styles.moduleTagText, { color: '#DB2777' }]}>MODULE 03</Text>
              </View>
            </View>
            <Text style={[styles.mainHeaderSubtitle, { color: colors.textMuted }]}>
              Immediate distress alarms, live GPS escort & Pink Patrol response
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* KPI Counter Row */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Total Req.</Text>
            <Text style={[styles.kpiValue, { color: '#1E293B' }]}>{stats.total}</Text>
            <Text style={styles.kpiSub}>Registry Base</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
            <Text style={[styles.kpiLabel, { color: '#DC2626' }]}>Immediate</Text>
            <Text style={[styles.kpiValue, { color: '#DC2626' }]}>{stats.immediate}</Text>
            <Text style={[styles.kpiSub, { color: '#DC2626' }]}>Red Alerts</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Transit Watch</Text>
            <Text style={[styles.kpiValue, { color: '#4F46E5' }]}>{stats.normal}</Text>
            <Text style={styles.kpiSub}>Preventive</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Dispatched</Text>
            <Text style={[styles.kpiValue, { color: '#059669' }]}>{stats.activeAlerts + stats.enRouteOrOnScene}</Text>
            <Text style={styles.kpiSub}>Patrol active</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.textDark }]}
            placeholder="Search citizen name, phone, token, locality, living type..."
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

        {/* Request Type Filter: Immediate vs Normal */}
        <View style={styles.typeSwitcherRow}>
          {REQUEST_TYPES.map((type) => {
            const isSelected = selectedTypeFilter === type;
            const isImmediate = type === 'Immediate';
            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeSwitcherBtn,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                  isSelected && {
                    backgroundColor: isImmediate ? '#DC2626' : colors.primary,
                    borderColor: isImmediate ? '#DC2626' : colors.primary,
                  },
                ]}
                onPress={() => setSelectedTypeFilter(type)}
              >
                {isImmediate && <Ionicons name="alert-circle" size={14} color={isSelected ? '#FFFFFF' : '#DC2626'} />}
                <Text
                  style={[
                    styles.typeSwitcherText,
                    { color: isSelected ? '#FFFFFF' : colors.textMuted },
                    isSelected && { fontWeight: '700' },
                  ]}
                >
                  {type === 'ALL' ? 'All Request Types' : type === 'Immediate' ? 'Immediate (Distress)' : 'Normal (Preventive)'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Status Filter Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsRow}>
          {WOMEN_SAFETY_STATUSES.map((st) => (
            <TouchableOpacity
              key={st}
              style={[
                styles.filterPill,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
                selectedStatusFilter === st && [styles.activeFilterPill, { backgroundColor: '#EC4899', borderColor: '#EC4899' }],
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

        {/* Living Type Filter Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.filterPillsRow, { marginTop: -4 }]}>
          {LIVING_TYPES.map((living) => (
            <TouchableOpacity
              key={living}
              style={[
                styles.filterPill,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
                selectedLivingFilter === living && [styles.activeFilterPill, { backgroundColor: colors.primary, borderColor: colors.primary }],
              ]}
              onPress={() => setSelectedLivingFilter(living)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: colors.textMuted },
                  selectedLivingFilter === living && styles.activeFilterPillText,
                ]}
              >
                {living}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Requests List */}
        {filteredRequests.length === 0 ? (
          <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Ionicons name="shield-outline" size={42} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Safety Requests Found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              No requests match current filter criteria.
            </Text>
          </View>
        ) : (
          filteredRequests.map((req) => {
            const isImmediate = req.requestType === 'Immediate';
            const statusStyle = getStatusBadgeStyle(req.currentStatus);

            return (
              <TouchableOpacity
                key={req.id}
                style={[
                  styles.requestCard,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                  isImmediate && { borderLeftWidth: 4, borderLeftColor: '#DC2626' },
                ]}
                onPress={() => {
                  setSelectedRequest(req);
                  setActiveDossierTab('overview');
                }}
                activeOpacity={0.85}
              >
                {/* Header: Token & Badges */}
                <View style={styles.cardHeaderRow}>
                  <View>
                    <Text style={[styles.tokenText, { color: colors.textPrimary }]}>{req.requestId}</Text>
                    <Text style={[styles.dateText, { color: colors.textMuted }]}>
                      Request Time: {req.requestTime}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: isImmediate ? '#FEE2E2' : '#EEF2FF',
                          borderColor: isImmediate ? '#FECACA' : '#C7D2FE',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: isImmediate ? '#DC2626' : '#4338CA' },
                        ]}
                      >
                        {req.requestType.toUpperCase()}
                      </Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                      <Text style={[styles.badgeText, { color: statusStyle.text }]}>{req.currentStatus}</Text>
                    </View>
                  </View>
                </View>

                {/* Citizen Demographics & Phone */}
                <View style={styles.citizenRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.citizenName, { color: colors.textDark }]}>
                      {req.name} ({req.age} yrs)
                    </Text>
                    <View style={styles.livingTypePill}>
                      <Ionicons name="home-outline" size={12} color="#4F46E5" />
                      <Text style={styles.livingTypeText}>{req.livingType}</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.phoneBtn, { backgroundColor: colors.iconBoxBackground }]}
                    onPress={() => handleDialPhone(req.phoneNumber, req.name)}
                  >
                    <Ionicons name="call" size={14} color="#059669" />
                    <Text style={styles.phoneBtnText}>Call</Text>
                  </TouchableOpacity>
                </View>

                {/* Threat / Safety Concern Summary */}
                <View style={[styles.threatBanner, { backgroundColor: isImmediate ? '#FEF2F2' : (isDarkMode ? colors.headerBackground : '#F8FAFC') }]}>
                  <Text style={[styles.threatText, { color: isImmediate ? '#DC2626' : colors.textPrimary }]} numberOfLines={2}>
                    {isImmediate ? '🚨 ' : '🛡️ '}
                    {req.threatSummary}
                  </Text>
                </View>

                {/* Live Location & Telemetry */}
                <View style={styles.telemetryBox}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                    <Ionicons name="location" size={14} color="#EC4899" style={{ marginRight: 4 }} />
                    <Text style={[styles.locationAddressText, { color: colors.textDark }]} numberOfLines={1}>
                      {req.liveLocation.address}
                    </Text>
                  </View>

                  <View style={styles.telemetrySubRow}>
                    <Text style={[styles.telemetrySubText, { color: colors.textMuted }]}>
                      📍 Landmark: {req.liveLocation.landmark}
                    </Text>
                    <View style={[styles.batteryBadge, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                      <Ionicons name="battery-charging" size={12} color="#059669" />
                      <Text style={styles.batteryBadgeText}>{req.liveLocation.batteryLevel}</Text>
                    </View>
                  </View>
                </View>

                {/* Assigned Officer / Patrol Vehicle */}
                <View style={[styles.officerRow, { borderTopColor: colors.border }]}>
                  <Text style={[styles.officerText, { color: colors.textMuted }]}>
                    👮 {req.assignedOfficer ? `${req.assignedOfficer.name} • ${req.assignedOfficer.patrolVehicle}` : 'Unassigned (Desk Ingestion)'}
                  </Text>
                </View>

                {/* Action Buttons Row */}
                <View style={[styles.cardActionsRow, { borderTopColor: colors.border }]}>
                  <TouchableOpacity
                    style={styles.cardSecBtn}
                    onPress={() => handleViewOnMap(req)}
                  >
                    <Ionicons name="navigate-circle" size={15} color="#EC4899" />
                    <Text style={[styles.cardSecBtnText, { color: '#EC4899' }]}>Live Location</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.cardPrimBtn, { backgroundColor: isImmediate ? '#DC2626' : '#EC4899' }]}
                    onPress={() => {
                      setSelectedRequest(req);
                      setActiveDossierTab('overview');
                    }}
                  >
                    <Text style={styles.cardPrimBtnText}>View Safety Dossier</Text>
                    <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* MODAL: COMPLETE WOMEN SAFETY DOSSIER                                      */}
      {/* ========================================================================= */}
      <Modal
        visible={!!selectedRequest}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedRequest(null)}
      >
        {selectedRequest && (
          <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.cardBackground }]}>
            {/* Header */}
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                    {selectedRequest.requestId}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: selectedRequest.requestType === 'Immediate' ? '#FEE2E2' : '#EEF2FF',
                        borderColor: selectedRequest.requestType === 'Immediate' ? '#FECACA' : '#C7D2FE',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        { color: selectedRequest.requestType === 'Immediate' ? '#DC2626' : '#4338CA' },
                      ]}
                    >
                      {selectedRequest.requestType.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.modalSubtitle, { color: colors.textMuted }]}>
                  {selectedRequest.name} • {selectedRequest.livingType}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.modalCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                onPress={() => setSelectedRequest(null)}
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
                  name="person"
                  size={15}
                  color={activeDossierTab === 'overview' ? '#EC4899' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'overview' ? '#EC4899' : colors.textMuted },
                  ]}
                >
                  Request Details
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'dispatch' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('dispatch')}
              >
                <Ionicons
                  name="car"
                  size={15}
                  color={activeDossierTab === 'dispatch' ? '#EC4899' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'dispatch' ? '#EC4899' : colors.textMuted },
                  ]}
                >
                  Police Unit Dispatch
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dossierTabBtn, activeDossierTab === 'history' && styles.activeDossierTabBtn]}
                onPress={() => setActiveDossierTab('history')}
              >
                <Ionicons
                  name="time"
                  size={15}
                  color={activeDossierTab === 'history' ? '#EC4899' : colors.textMuted}
                />
                <Text
                  style={[
                    styles.dossierTabText,
                    { color: activeDossierTab === 'history' ? '#EC4899' : colors.textMuted },
                  ]}
                >
                  Response History ({selectedRequest.responseHistory.length})
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 50 }}>
              {/* TAB 1: REQUEST DETAILS & CITIZEN DOSSIER */}
              {activeDossierTab === 'overview' && (
                <>
                  {/* Status Banner */}
                  <View style={[styles.dossierStatusBanner, { backgroundColor: getStatusBadgeStyle(selectedRequest.currentStatus).bg, borderColor: getStatusBadgeStyle(selectedRequest.currentStatus).border }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierStatusLabel, { color: getStatusBadgeStyle(selectedRequest.currentStatus).text }]}>
                        CURRENT STATUS
                      </Text>
                      <Text style={[styles.dossierStatusValue, { color: getStatusBadgeStyle(selectedRequest.currentStatus).text }]}>
                        {selectedRequest.currentStatus}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.quickUpdateStatusBtn, { backgroundColor: getStatusBadgeStyle(selectedRequest.currentStatus).text }]}
                      onPress={() => setStatusPickerVisible(true)}
                    >
                      <Ionicons name="refresh-circle" size={16} color="#FFFFFF" />
                      <Text style={styles.quickUpdateStatusText}>Update Status</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Section 1: Citizen Profile */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="person-circle-outline" size={18} color="#EC4899" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>1. Citizen Profile & Living Status</Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Name:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedRequest.name}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Age:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedRequest.age} years
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Phone Number:</Text>
                      <TouchableOpacity
                        style={styles.clickablePhone}
                        onPress={() => handleDialPhone(selectedRequest.phoneNumber, selectedRequest.name)}
                      >
                        <Text style={[styles.clickablePhoneText, { color: '#EC4899' }]}>
                          {selectedRequest.phoneNumber} 📞
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Living Type:</Text>
                      <Text style={[styles.dossierVal, { color: '#4F46E5', fontWeight: '700' }]}>
                        {selectedRequest.livingType}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Base Residence Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedRequest.address}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Request Time:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedRequest.requestTime}
                      </Text>
                    </View>

                    {/* Threat Narrative */}
                    <View style={[styles.narrativeBox, { backgroundColor: isDarkMode ? colors.cardBackground : '#FFFFFF', borderColor: colors.border }]}>
                      <Text style={[styles.narrativeLabel, { color: '#DC2626' }]}>THREAT / SAFETY CONCERN:</Text>
                      <Text style={[styles.narrativeText, { color: colors.textDark }]}>
                        "{selectedRequest.threatSummary}"
                      </Text>
                    </View>
                  </View>

                  {/* Section 2: Live Location Telemetry */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="location-outline" size={18} color="#EC4899" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>2. Live Geolocation & Device Telemetry</Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Current GPS Address:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedRequest.liveLocation.address}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Landmark:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedRequest.liveLocation.landmark}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Coordinates:</Text>
                      <Text style={[styles.dossierVal, { color: '#059669', fontWeight: '700' }]}>
                        {selectedRequest.liveLocation.coordinates.latitude}° N, {selectedRequest.liveLocation.coordinates.longitude}° E
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Battery Level:</Text>
                      <Text style={[styles.dossierVal, { color: selectedRequest.liveLocation.batteryLevel.includes('Low') ? '#DC2626' : '#059669', fontWeight: '700' }]}>
                        🔋 {selectedRequest.liveLocation.batteryLevel}
                      </Text>
                    </View>

                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Movement Telemetry:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedRequest.liveLocation.speed} ({selectedRequest.liveLocation.lastUpdated})
                      </Text>
                    </View>

                    {/* Dual Action Map Buttons */}
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                      <TouchableOpacity
                        style={[styles.mapActionButton, { backgroundColor: '#EC4899', flex: 1 }]}
                        onPress={() => handleViewOnMap(selectedRequest)}
                      >
                        <Ionicons name="map" size={15} color="#FFFFFF" />
                        <Text style={styles.mapActionButtonText}>View on Tactical Map</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.mapActionButton, { backgroundColor: '#2563EB', flex: 1 }]}
                        onPress={() => handleOpenExternalMaps(selectedRequest)}
                      >
                        <Ionicons name="navigate" size={15} color="#FFFFFF" />
                        <Text style={styles.mapActionButtonText}>GPS Directions</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Section 3: Emergency Contacts */}
                  <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                    <View style={styles.dossierCardTitleRow}>
                      <Ionicons name="call-outline" size={18} color="#059669" />
                      <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>3. Trusted Emergency Contacts</Text>
                    </View>

                    {selectedRequest.emergencyContacts.map((contact, idx) => (
                      <View key={idx} style={styles.emergencyContactRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.contactName, { color: colors.textDark }]}>
                            {contact.name}
                          </Text>
                          <Text style={[styles.contactRelation, { color: colors.textMuted }]}>
                            Relation: {contact.relation}
                          </Text>
                        </View>

                        <TouchableOpacity
                          style={[styles.phoneBtn, { backgroundColor: colors.iconBoxBackground }]}
                          onPress={() => handleDialPhone(contact.phone, contact.name)}
                        >
                          <Ionicons name="call" size={14} color="#059669" />
                          <Text style={styles.phoneBtnText}>Call Contact</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {/* TAB 2: POLICE UNIT DISPATCH & FORWARDING */}
              {activeDossierTab === 'dispatch' && (
                <>
                  <View style={styles.dispatchHeaderBox}>
                    <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                      Designated Police Unit & Patrol
                    </Text>
                    <Text style={[styles.vaultSectionSub, { color: colors.textMuted }]}>
                      Forward distress signal and deploy nearest All-Women Police Station or Amma Patrol unit
                    </Text>
                  </View>

                  {/* Current Assigned Details */}
                  {selectedRequest.assignedOfficer ? (
                    <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Assigned Unit:</Text>
                        <Text style={[styles.dossierVal, { color: '#EC4899', fontWeight: '800' }]}>
                          {selectedRequest.assignedOfficer.patrolVehicle || selectedRequest.assignedOfficer.station}
                        </Text>
                      </View>

                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Officer Name:</Text>
                        <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                          {selectedRequest.assignedOfficer.name} ({selectedRequest.assignedOfficer.rank})
                        </Text>
                      </View>

                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Direct Officer Phone:</Text>
                        <TouchableOpacity
                          style={styles.clickablePhone}
                          onPress={() => handleDialPhone(selectedRequest.assignedOfficer.phone, selectedRequest.assignedOfficer.name)}
                        >
                          <Text style={[styles.clickablePhoneText, { color: '#059669' }]}>
                            {selectedRequest.assignedOfficer.phone} 📞
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity
                        style={[styles.forwardMainBtn, { backgroundColor: '#EC4899', marginTop: 14 }]}
                        onPress={() => setForwardModalVisible(true)}
                      >
                        <Ionicons name="paper-plane" size={16} color="#FFFFFF" />
                        <Text style={styles.forwardMainBtnText}>Forward / Reroute to Another Unit</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={[styles.dossierCard, { backgroundColor: '#FEF2F2', borderColor: '#FECACA', alignItems: 'center', padding: 20 }]}>
                      <Ionicons name="alert-circle" size={36} color="#DC2626" />
                      <Text style={[styles.emptyTitle, { color: '#DC2626' }]}>No Police Unit Assigned Yet</Text>
                      <Text style={[styles.emptySubtitle, { color: colors.textMuted, marginVertical: 8 }]}>
                        Distress signal awaiting dispatch to nearest patrol cruiser.
                      </Text>
                      <TouchableOpacity
                        style={[styles.forwardMainBtn, { backgroundColor: '#DC2626' }]}
                        onPress={() => setForwardModalVisible(true)}
                      >
                        <Ionicons name="paper-plane" size={16} color="#FFFFFF" />
                        <Text style={styles.forwardMainBtnText}>Dispatch to Police Unit Now</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              )}

              {/* TAB 3: RESPONSE HISTORY TIMELINE */}
              {activeDossierTab === 'history' && (
                <>
                  <View style={styles.dispatchHeaderBox}>
                    <Text style={[styles.vaultSectionTitle, { color: colors.textPrimary }]}>
                      Chronological Response History
                    </Text>
                    <Text style={[styles.vaultSectionSub, { color: colors.textMuted }]}>
                      Complete log of communications, vehicle movements, and safety checks
                    </Text>
                  </View>

                  <View style={styles.timelineWrapper}>
                    {selectedRequest.responseHistory.map((item, index) => {
                      const isLast = index === selectedRequest.responseHistory.length - 1;
                      return (
                        <View key={item.id} style={styles.timelineRow}>
                          <View style={styles.timelineLeftColumn}>
                            <View style={[styles.timelineNode, { backgroundColor: '#EC4899' }]}>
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
                                {item.time}
                              </Text>
                            </View>

                            <Text style={[styles.timelineDetailsText, { color: colors.textDark }]}>
                              {item.details}
                            </Text>

                            <View style={styles.timelineFooterRow}>
                              <Ionicons name="shield" size={12} color="#EC4899" />
                              <Text style={[styles.timelineOfficerText, { color: colors.textMuted }]}>
                                {item.unit} • {item.officer}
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
      {/* MODAL: FORWARD / DISPATCH TO RELEVANT POLICE UNIT                         */}
      {/* ========================================================================= */}
      <Modal visible={forwardModalVisible} transparent animationType="slide" onRequestClose={() => setForwardModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Forward to Police Unit</Text>
              <TouchableOpacity onPress={() => setForwardModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Select Relevant Police Unit / Amma Patrol</Text>
              <ScrollView style={{ maxHeight: 150, marginVertical: 6 }}>
                {POLICE_UNITS_LIST.map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      styles.unitSelectRow,
                      { borderColor: colors.border },
                      selectedUnit === unit && { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' },
                    ]}
                    onPress={() => setSelectedUnit(unit)}
                  >
                    <Text
                      style={[
                        styles.unitSelectText,
                        { color: colors.textDark },
                        selectedUnit === unit && { color: '#DB2777', fontWeight: '700' },
                      ]}
                    >
                      {unit}
                    </Text>
                    {selectedUnit === unit && <Ionicons name="radio-button-on" size={16} color="#DB2777" />}
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 10 }]}>Designated Officer Name</Text>
              <TextInput
                style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. WSI S. Soundarya"
                placeholderTextColor={colors.textMuted}
                value={forwardOfficerName}
                onChangeText={setForwardOfficerName}
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 10 }]}>Officer Contact Phone</Text>
              <TextInput
                style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. +91 94441 55678"
                placeholderTextColor={colors.textMuted}
                value={forwardOfficerPhone}
                onChangeText={setForwardOfficerPhone}
                keyboardType="phone-pad"
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 10 }]}>Dispatch Instructions / Remarks</Text>
              <TextInput
                style={[styles.dialogInputArea, { color: colors.textDark, borderColor: colors.border }]}
                placeholder="Urgent escort instructions, route rendezvous point..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
                value={dispatchNotes}
                onChangeText={setDispatchNotes}
              />
            </ScrollView>

            <View style={styles.dialogActionsRow}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setForwardModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: '#EC4899' }]}
                onPress={handleConfirmForward}
              >
                <Text style={styles.dialogConfirmText}>Forward & Dispatch</Text>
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
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Update Women Safety Status</Text>
              <TouchableOpacity onPress={() => setStatusPickerVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.textMuted, marginBottom: 8 }]}>Select New Status:</Text>
            <ScrollView style={{ maxHeight: 250 }}>
              {WOMEN_SAFETY_STATUSES.filter((s) => s !== 'ALL').map((statusOption) => (
                <TouchableOpacity
                  key={statusOption}
                  style={[
                    styles.statusOptionRow,
                    { borderColor: colors.border },
                    selectedRequest?.currentStatus === statusOption && { backgroundColor: '#FDF2F8', borderColor: '#FBCFE8' },
                  ]}
                  onPress={() => handleConfirmStatusUpdate(statusOption)}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      { color: colors.textDark },
                      selectedRequest?.currentStatus === statusOption && { color: '#DB2777', fontWeight: '700' },
                    ]}
                  >
                    {statusOption}
                  </Text>
                  {selectedRequest?.currentStatus === statusOption && (
                    <Ionicons name="checkmark-circle" size={18} color="#DB2777" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 14 }]}>Audit Log Note (Optional)</Text>
            <TextInput
              style={[styles.dialogInput, { color: colors.textDark, borderColor: colors.border }]}
              placeholder="e.g. Citizen verified safe at residence."
              placeholderTextColor={colors.textMuted}
              value={statusAuditNote}
              onChangeText={setStatusAuditNote}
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
  typeSwitcherRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  typeSwitcherBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  typeSwitcherText: {
    fontSize: 11.5,
    fontWeight: '600',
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
  requestCard: {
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
  citizenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  citizenName: {
    fontSize: 14,
    fontWeight: '700',
  },
  livingTypePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  livingTypeText: {
    fontSize: 11,
    color: '#4F46E5',
    fontWeight: '600',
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
  threatBanner: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  threatText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  telemetryBox: {
    marginBottom: 10,
  },
  locationAddressText: {
    fontSize: 12,
    fontWeight: '600',
  },
  telemetrySubRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 3,
  },
  telemetrySubText: {
    fontSize: 10.5,
  },
  batteryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  batteryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  officerRow: {
    borderTopWidth: 1,
    paddingTop: 8,
    marginBottom: 10,
  },
  officerText: {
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
    backgroundColor: '#FDF2F8',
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
    borderBottomColor: '#EC4899',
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
  emergencyContactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
  },
  contactName: {
    fontSize: 13,
    fontWeight: '700',
  },
  contactRelation: {
    fontSize: 11,
    marginTop: 2,
  },
  dispatchHeaderBox: {
    marginBottom: 12,
  },
  vaultSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  vaultSectionSub: {
    fontSize: 11,
    marginTop: 2,
  },
  forwardMainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  forwardMainBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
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
  unitSelectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 6,
  },
  unitSelectText: {
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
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

export default WomenSafetyView;
