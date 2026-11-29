// src/screens/EventPermissionView.js
// Module 10: Event Permission Administration & Civic Assembly Registry
// Focused on viewing and managing data submitted by users (Event Info, Route, Crowd, Additional Info, Documents, Lifecycle Status)

import React, { useState, useEffect, useRef } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import {
  subscribeToEventPermissionUpdates,
  getEventPermissionStats,
  EVENT_PERMISSION_STATUSES,
  EVENT_TYPES,
} from '../services/eventPermissionService';

const { width, height } = Dimensions.get('window');

// Custom Official Emblem for Event Permission
export const EventPermissionLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    {/* Shield Base */}
    <Path
      d="M32 4L55 14V34C55 46.5 44.5 57 32 60C19.5 57 9 46.5 9 34V14L32 4Z"
      fill="#0F172A"
      stroke="#38BDF8"
      strokeWidth="2.5"
    />
    {/* Megaphone / Public Assembly Horn */}
    <Path
      d="M20 30L34 23V41L20 34H17C15.8954 34 15 33.1046 15 32V32C15 30.8954 15.8954 30 17 30H20Z"
      fill="#0284C7"
      stroke="#E0F2FE"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Megaphone Handle */}
    <Path
      d="M23 34L25 41"
      stroke="#BAE6FD"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Acoustic Sound Waves / Public Broadcast */}
    <Path
      d="M38 25C40.5 27.5 42 30.5 42 32C42 33.5 40.5 36.5 38 39"
      stroke="#38BDF8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M43 21C46.5 24.5 48 28.5 48 32C48 35.5 46.5 39.5 43 43"
      stroke="#7DD3FC"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Official Approval Seal / Ribbon */}
    <Circle cx="32" cy="48" r="6" fill="#0369A1" stroke="#FDE047" strokeWidth="1.5" />
    <Path
      d="M30 48L31.5 49.5L34.5 46.5"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const EventPermissionView = ({ onBackToHub, navigation }) => {
  const { colors, isDarkMode } = useTheme();

  // Datasets & Real-time State
  const [eventsList, setEventsList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    fieldVerification: 0,
    approved: 0,
    rejected: 0,
    completed: 0,
  });

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('ALL');

  // Selected Dossier State (Modal)
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Sub-Modals
  const [routeModalVisible, setRouteModalVisible] = useState(false);
  const [documentModalVisible, setDocumentModalVisible] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  useEffect(() => {
    const unsub = subscribeToEventPermissionUpdates((list) => {
      setEventsList(list);
      setStats(getEventPermissionStats());
    });
    return () => unsub();
  }, []);

  // Filtered List
  const filteredEvents = eventsList.filter((evt) => {
    const matchesStatus =
      selectedStatusFilter === 'ALL' ||
      evt.status.toLowerCase() === selectedStatusFilter.toLowerCase();
    const matchesType =
      selectedTypeFilter === 'ALL' ||
      evt.eventType.toLowerCase() === selectedTypeFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      evt.eventName.toLowerCase().includes(q) ||
      evt.token.toLowerCase().includes(q) ||
      evt.headOrganizer.toLowerCase().includes(q) ||
      evt.headOrganizerContact.includes(q) ||
      evt.eventLocation.toLowerCase().includes(q) ||
      evt.eventJurisdiction.toLowerCase().includes(q);

    return matchesStatus && matchesType && matchesSearch;
  });

  // Helper: Status Badges Styling
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Submitted':
        return { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE', icon: 'paper-plane-outline' };
      case 'Under Review':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A', icon: 'hourglass-outline' };
      case 'Field Verification':
        return { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF', icon: 'shield-half-outline' };
      case 'Approved':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0', icon: 'checkmark-circle-outline' };
      case 'Rejected':
        return { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA', icon: 'close-circle-outline' };
      case 'Event Completed':
        return { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0', icon: 'flag-outline' };
      case 'Closed':
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1', icon: 'archive-outline' };
      default:
        return { bg: '#F3F4F6', text: '#374151', border: '#E5E7EB', icon: 'help-circle-outline' };
    }
  };

  // Helper: 1-Tap Phone Call
  const handleMakeCall = (phone) => {
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert('Call Error', `Unable to initiate call to ${cleanPhone}`);
    });
  };

  // Helper: Open Tactical Map for Event Location
  const handleViewOnTacticalMap = (evt) => {
    if (navigation && navigation.navigate) {
      navigation.navigate('LocationMap', {
        caseItem: {
          id: evt.id,
          caseNo: evt.token,
          title: `Event: ${evt.eventName}`,
          category: 'Event Permission',
          categoryColor: '#0284C7',
          status: evt.status,
          priority: evt.crowdInfo.totalPeople > 5000 ? 'HIGH' : 'MEDIUM',
          timeAgo: `Date: ${evt.eventDate}`,
          locationName: evt.eventLocation ? evt.eventLocation.split(',')[0] : 'Coimbatore',
          address: evt.eventLocation,
          latitude: evt.latitude,
          longitude: evt.longitude,
          officer: evt.eventJurisdiction,
          phone: evt.headOrganizerContact,
          reportedBy: `Organizer: ${evt.headOrganizer}`,
          desc: `Type: ${evt.eventType}. Expected Crowd: ${evt.crowdInfo.totalPeople} (${evt.crowdInfo.maleCount}M / ${evt.crowdInfo.femaleCount}F). Time: ${evt.startTime} - ${evt.endTime}. Route: ${evt.route?.hasRoute ? evt.route.distanceKm : 'Stationary'}.`,
          mapX: 45,
          mapY: 42,
          icon: 'megaphone',
        },
      });
    } else {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        evt.eventLocation
      )}`;
      Linking.openURL(url).catch(() => {
        Alert.alert('Map Error', 'Unable to open map application.');
      });
    }
  };

  // Helper: Open Document Preview
  const handleOpenDocPreview = (doc) => {
    setSelectedDoc(doc);
    setDocumentModalVisible(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* 1. Back to Citizen Services Navigation Bar */}
      <TouchableOpacity
        style={[
          styles.backNavRow,
          {
            backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2F6',
            borderColor: colors.border,
          },
        ]}
        onPress={onBackToHub}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={18} color={colors.primary} />
        <Text style={[styles.backNavText, { color: colors.primary }]}>
          Back to Citizen Services
        </Text>
      </TouchableOpacity>

      {/* 2. Module Header */}
      <View
        style={[
          styles.moduleHeaderBox,
          { backgroundColor: colors.cardBackground, borderColor: colors.border },
        ]}
      >
        <View style={styles.moduleHeaderTop}>
          <EventPermissionLogo size={42} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>
                Event Permission Registry
              </Text>
              <View style={styles.govBadge}>
                <Text style={styles.govBadgeText}>MOD 10</Text>
              </View>
            </View>
            <Text style={[styles.moduleSubtitle, { color: colors.textMuted }]}>
              Civic Assemblies, Processions & Public Event Applications
            </Text>
          </View>
        </View>

        {/* KPI Quick Chips */}
        <View style={styles.kpiRow}>
          <View
            style={[
              styles.kpiChip,
              { backgroundColor: isDarkMode ? colors.headerBackground : '#F0F9FF' },
            ]}
          >
            <Text style={[styles.kpiValue, { color: '#0284C7' }]}>{stats.total}</Text>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Total Permits</Text>
          </View>
          <View
            style={[
              styles.kpiChip,
              { backgroundColor: isDarkMode ? colors.headerBackground : '#FEF3C7' },
            ]}
          >
            <Text style={[styles.kpiValue, { color: '#D97706' }]}>{stats.underReview}</Text>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Under Review</Text>
          </View>
          <View
            style={[
              styles.kpiChip,
              { backgroundColor: isDarkMode ? colors.headerBackground : '#F3E8FF' },
            ]}
          >
            <Text style={[styles.kpiValue, { color: '#7E22CE' }]}>{stats.fieldVerification}</Text>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Field Verif.</Text>
          </View>
          <View
            style={[
              styles.kpiChip,
              { backgroundColor: isDarkMode ? colors.headerBackground : '#ECFDF5' },
            ]}
          >
            <Text style={[styles.kpiValue, { color: '#059669' }]}>{stats.approved}</Text>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Approved</Text>
          </View>
        </View>
      </View>

      {/* 3. Search Bar */}
      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.cardBackground, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.textDark }]}
          placeholder="Search by event, organizer, permit ID, or location..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* 4. Status Filter Pills */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {EVENT_PERMISSION_STATUSES.map((statusKey) => {
            const isSelected = selectedStatusFilter === statusKey;
            return (
              <TouchableOpacity
                key={statusKey}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : isDarkMode
                      ? colors.cardBackground
                      : '#FFFFFF',
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedStatusFilter(statusKey)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    {
                      color: isSelected ? '#FFFFFF' : colors.textPrimary,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {statusKey === 'ALL' ? 'All Statuses' : statusKey}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 5. Event Requests List */}
      <ScrollView
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.listCountRow}>
          <Text style={[styles.listCountText, { color: colors.textMuted }]}>
            SHOWING {filteredEvents.length} OF {eventsList.length} SUBMITTED APPLICATIONS
          </Text>
        </View>

        {filteredEvents.length === 0 ? (
          <View
            style={[
              styles.emptyStateBox,
              { backgroundColor: colors.cardBackground, borderColor: colors.border },
            ]}
          >
            <Ionicons name="documents-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyStateTitle, { color: colors.textPrimary }]}>
              No Event Applications Found
            </Text>
            <Text style={[styles.emptyStateSub, { color: colors.textMuted }]}>
              Try adjusting your search query or status filter to see submissions.
            </Text>
          </View>
        ) : (
          filteredEvents.map((evt) => {
            const st = getStatusStyle(evt.status);
            return (
              <TouchableOpacity
                key={evt.id}
                style={[
                  styles.eventCard,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                ]}
                onPress={() => setSelectedEvent(evt)}
                activeOpacity={0.85}
              >
                {/* Card Top Row: Permit Token & Status Badge */}
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardTokenBox}>
                    <Text style={[styles.tokenText, { color: colors.primary }]}>{evt.token}</Text>
                    <View style={styles.eventTypeBadge}>
                      <Text style={styles.eventTypeText}>{evt.eventType}</Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: st.bg, borderColor: st.border },
                    ]}
                  >
                    <Ionicons name={st.icon} size={14} color={st.text} />
                    <Text style={[styles.statusBadgeText, { color: st.text }]}>{evt.status}</Text>
                  </View>
                </View>

                {/* Event Title */}
                <Text style={[styles.eventCardTitle, { color: colors.textDark }]}>
                  {evt.eventName}
                </Text>

                {/* Organizer Info Row */}
                <View style={styles.cardDetailRow}>
                  <View style={styles.organizerInfoCol}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="person-circle-outline" size={16} color={colors.textMuted} />
                      <Text style={[styles.organizerName, { color: colors.textPrimary }]}>
                        {evt.headOrganizer}
                      </Text>
                    </View>
                    <Text style={[styles.organizerPhone, { color: colors.textMuted }]}>
                      {evt.headOrganizerContact}
                    </Text>
                  </View>

                  {/* 1-Tap Dial Button */}
                  <TouchableOpacity
                    style={[styles.quickCallBtn, { backgroundColor: '#EFF6FF' }]}
                    onPress={() => handleMakeCall(evt.headOrganizerContact)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="call" size={15} color="#2563EB" />
                    <Text style={styles.quickCallText}>Call</Text>
                  </TouchableOpacity>
                </View>

                {/* Venue & Time Row */}
                <View style={styles.venueRow}>
                  <Ionicons name="location-outline" size={15} color={colors.textMuted} />
                  <Text style={[styles.venueText, { color: colors.textMuted }]} numberOfLines={1}>
                    {evt.eventLocation}
                  </Text>
                </View>

                <View style={styles.scheduleRow}>
                  <View style={styles.scheduleItem}>
                    <Ionicons name="calendar-outline" size={14} color="#059669" />
                    <Text style={[styles.scheduleText, { color: colors.textDark }]}>
                      {evt.eventDate}
                    </Text>
                  </View>
                  <View style={styles.scheduleItem}>
                    <Ionicons name="time-outline" size={14} color="#D97706" />
                    <Text style={[styles.scheduleText, { color: colors.textDark }]}>
                      {evt.startTime} - {evt.endTime}
                    </Text>
                  </View>
                </View>

                {/* Crowd & Route Badges */}
                <View style={styles.badgeRow}>
                  <View style={[styles.badgeChip, { backgroundColor: '#F0FDF4' }]}>
                    <Ionicons name="people" size={13} color="#15803D" />
                    <Text style={[styles.badgeChipText, { color: '#15803D' }]}>
                      {evt.crowdInfo.totalPeople.toLocaleString()} People ({evt.crowdInfo.maleCount.toLocaleString()}M / {evt.crowdInfo.femaleCount.toLocaleString()}F)
                    </Text>
                  </View>

                  {evt.route.hasRoute && (
                    <View style={[styles.badgeChip, { backgroundColor: '#EEF2FF' }]}>
                      <Ionicons name="navigate-outline" size={13} color="#4338CA" />
                      <Text style={[styles.badgeChipText, { color: '#4338CA' }]}>
                        Route: {evt.route.distanceKm}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Card Footer: View Details CTA */}
                <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                  <Text style={[styles.cardSubmittedDate, { color: colors.textMuted }]}>
                    Submitted: {evt.submissionDate}
                  </Text>
                  <View style={styles.viewDetailsBtn}>
                    <Text style={[styles.viewDetailsText, { color: colors.primary }]}>
                      View Application Details
                    </Text>
                    <Ionicons name="chevron-forward" size={15} color={colors.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* 6. EVENT PERMISSION DOSSIER MODAL (PURE DATA VIEWING)                     */}
      {/* ========================================================================= */}
      {selectedEvent && (
        <Modal
          visible={true}
          animationType="slide"
          transparent={false}
          onRequestClose={() => setSelectedEvent(null)}
        >
          <View style={[styles.dossierContainer, { backgroundColor: colors.background }]}>
            {/* Dossier Top Bar */}
            <View
              style={[
                styles.dossierHeader,
                { backgroundColor: colors.headerBackground, borderBottomColor: colors.border },
              ]}
            >
              <View style={styles.dossierHeaderLeft}>
                <EventPermissionLogo size={32} />
                <View style={{ marginLeft: 10 }}>
                  <Text style={[styles.dossierHeaderTitle, { color: colors.textPrimary }]}>
                    EVENT PERMISSION APPLICATION
                  </Text>
                  <Text style={[styles.dossierHeaderSub, { color: colors.textMuted }]}>
                    {selectedEvent.token} • Civic Regulatory Review
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.dossierCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                onPress={() => setSelectedEvent(null)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={22} color={colors.textDark} />
              </TouchableOpacity>
            </View>

            {/* Dossier Scrollable Body */}
            <ScrollView
              contentContainerStyle={styles.dossierScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* Event Title Banner */}
              <View
                style={[
                  styles.titleBanner,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                ]}
              >
                <View style={styles.titleBannerTop}>
                  <View style={styles.eventTypeTag}>
                    <Text style={styles.eventTypeTagText}>{selectedEvent.eventType}</Text>
                  </View>
                  {(() => {
                    const st = getStatusStyle(selectedEvent.status);
                    return (
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: st.bg, borderColor: st.border },
                        ]}
                      >
                        <Ionicons name={st.icon} size={14} color={st.text} />
                        <Text style={[styles.statusBadgeText, { color: st.text }]}>
                          {selectedEvent.status}
                        </Text>
                      </View>
                    );
                  })()}
                </View>
                <Text style={[styles.dossierEventTitle, { color: colors.textDark }]}>
                  {selectedEvent.eventName}
                </Text>
                <Text style={[styles.dossierJurisdictionText, { color: colors.textMuted }]}>
                  Jurisdiction: {selectedEvent.eventJurisdiction}
                </Text>
              </View>

              {/* =================================================================== */}
              {/* SECTION 1: EVENT INFORMATION                                       */}
              {/* =================================================================== */}
              <View
                style={[
                  styles.dossierSection,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
                  <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                    1. Event Information
                  </Text>
                </View>

                <View style={styles.infoGrid}>
                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>EVENT NAME</Text>
                    <Text style={[styles.infoValue, { color: colors.textDark }]}>
                      {selectedEvent.eventName}
                    </Text>
                  </View>

                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>EVENT TYPE</Text>
                    <Text style={[styles.infoValue, { color: colors.textDark }]}>
                      {selectedEvent.eventType}
                    </Text>
                  </View>

                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>HEAD ORGANIZER</Text>
                    <Text style={[styles.infoValue, { color: colors.textDark }]}>
                      {selectedEvent.headOrganizer}
                    </Text>
                    <Text style={[styles.infoSubText, { color: colors.textMuted }]}>
                      {selectedEvent.organizerAddress}
                    </Text>
                  </View>

                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                      ORGANIZER CONTACT NUMBER
                    </Text>
                    <View style={styles.contactActionRow}>
                      <Text style={[styles.infoValueContact, { color: colors.primary }]}>
                        {selectedEvent.headOrganizerContact}
                      </Text>
                      <TouchableOpacity
                        style={styles.actionCallPill}
                        onPress={() => handleMakeCall(selectedEvent.headOrganizerContact)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="call" size={14} color="#FFFFFF" />
                        <Text style={styles.actionCallText}>Call Now</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>EVENT LOCATION / VENUE</Text>
                    <Text style={[styles.infoValue, { color: colors.textDark }]}>
                      {selectedEvent.eventLocation}
                    </Text>
                  </View>

                  <View style={styles.infoItem}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>EVENT DATE & TIMINGS</Text>
                    <View style={styles.dateTimeBlock}>
                      <View style={styles.scheduleBadge}>
                        <Ionicons name="calendar" size={15} color="#059669" />
                        <Text style={styles.scheduleBadgeDate}>{selectedEvent.eventDate}</Text>
                      </View>
                      <View style={styles.scheduleBadge}>
                        <Ionicons name="time" size={15} color="#D97706" />
                        <Text style={styles.scheduleBadgeTime}>
                          {selectedEvent.startTime} to {selectedEvent.endTime}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Tactical Map Button */}
                <TouchableOpacity
                  style={styles.tacticalMapBtn}
                  onPress={() => handleViewOnTacticalMap(selectedEvent)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="map" size={18} color="#FFFFFF" />
                  <Text style={styles.tacticalMapBtnText}>View Event Location on Tactical Map</Text>
                </TouchableOpacity>

                {/* Route Section Link (if event has route) */}
                {selectedEvent.route.hasRoute && (
                  <TouchableOpacity
                    style={[styles.routeBannerBtn, { backgroundColor: isDarkMode ? '#1E293B' : '#EEF2FF' }]}
                    onPress={() => setRouteModalVisible(true)}
                    activeOpacity={0.8}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      <Ionicons name="git-commit-outline" size={20} color="#4F46E5" />
                      <View style={{ marginLeft: 10 }}>
                        <Text style={[styles.routeBannerTitle, { color: '#4338CA' }]}>
                          Procession / Movement Route Plan ({selectedEvent.route.distanceKm})
                        </Text>
                        <Text style={[styles.routeBannerSub, { color: colors.textMuted }]} numberOfLines={1}>
                          {selectedEvent.route.corridors}
                        </Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#4F46E5" />
                  </TouchableOpacity>
                )}
              </View>

              {/* =================================================================== */}
              {/* SECTION 2: ROUTE INFORMATION (DIRECT CARD)                         */}
              {/* =================================================================== */}
              {selectedEvent.route.hasRoute && (
                <View
                  style={[
                    styles.dossierSection,
                    { backgroundColor: colors.cardBackground, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.sectionHeaderRow}>
                    <Ionicons name="navigate-circle-outline" size={20} color="#4F46E5" />
                    <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                      2. Route & Transit Corridors
                    </Text>
                  </View>

                  <View style={styles.routeBox}>
                    <View style={styles.routeStep}>
                      <View style={[styles.stepDot, { backgroundColor: '#059669' }]} />
                      <View style={styles.stepContent}>
                        <Text style={[styles.stepLabel, { color: '#059669' }]}>START POINT</Text>
                        <Text style={[styles.stepText, { color: colors.textDark }]}>
                          {selectedEvent.route.startPoint}
                        </Text>
                      </View>
                    </View>

                    {selectedEvent.route.waypoints.map((wp, idx) => (
                      <View key={idx} style={styles.routeStep}>
                        <View style={[styles.stepDot, { backgroundColor: '#3B82F6' }]} />
                        <View style={styles.stepContent}>
                          <Text style={[styles.stepLabel, { color: '#3B82F6' }]}>WAYPOINT #{idx + 1}</Text>
                          <Text style={[styles.stepText, { color: colors.textDark }]}>{wp}</Text>
                        </View>
                      </View>
                    ))}

                    <View style={styles.routeStep}>
                      <View style={[styles.stepDot, { backgroundColor: '#DC2626' }]} />
                      <View style={styles.stepContent}>
                        <Text style={[styles.stepLabel, { color: '#DC2626' }]}>END POINT / TERMINUS</Text>
                        <Text style={[styles.stepText, { color: colors.textDark }]}>
                          {selectedEvent.route.endPoint}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={[styles.routeNoticeBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FEF3C7' }]}>
                    <Ionicons name="warning-outline" size={16} color="#D97706" />
                    <Text style={[styles.routeNoticeText, { color: '#B45309' }]}>
                      {selectedEvent.route.roadClosureNotes}
                    </Text>
                  </View>
                </View>
              )}

              {/* =================================================================== */}
              {/* SECTION 3: CROWD INFORMATION                                       */}
              {/* =================================================================== */}
              <View
                style={[
                  styles.dossierSection,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="people-outline" size={20} color="#059669" />
                  <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                    {selectedEvent.route.hasRoute ? '3.' : '2.'} Crowd Information
                  </Text>
                </View>

                {/* Crowd Metrics Card */}
                <View style={styles.crowdStatsGrid}>
                  <View
                    style={[
                      styles.crowdStatBox,
                      { backgroundColor: isDarkMode ? colors.headerBackground : '#F0FDF4' },
                    ]}
                  >
                    <Text style={[styles.crowdStatLabel, { color: colors.textMuted }]}>
                      APPROX. TOTAL PEOPLE
                    </Text>
                    <Text style={[styles.crowdStatValue, { color: '#059669' }]}>
                      {selectedEvent.crowdInfo.totalPeople.toLocaleString()}
                    </Text>
                    <Text style={styles.crowdStatSub}>Expected Gathering</Text>
                  </View>

                  <View
                    style={[
                      styles.crowdStatBox,
                      { backgroundColor: isDarkMode ? colors.headerBackground : '#EFF6FF' },
                    ]}
                  >
                    <Text style={[styles.crowdStatLabel, { color: colors.textMuted }]}>
                      APPROX. MALE COUNT
                    </Text>
                    <Text style={[styles.crowdStatValue, { color: '#2563EB' }]}>
                      {selectedEvent.crowdInfo.maleCount.toLocaleString()}
                    </Text>
                    <Text style={styles.crowdStatSub}>
                      {(
                        (selectedEvent.crowdInfo.maleCount / selectedEvent.crowdInfo.totalPeople) *
                        100
                      ).toFixed(0)}
                      % of total
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.crowdStatBox,
                      { backgroundColor: isDarkMode ? colors.headerBackground : '#FDF2F8' },
                    ]}
                  >
                    <Text style={[styles.crowdStatLabel, { color: colors.textMuted }]}>
                      APPROX. FEMALE COUNT
                    </Text>
                    <Text style={[styles.crowdStatValue, { color: '#DB2777' }]}>
                      {selectedEvent.crowdInfo.femaleCount.toLocaleString()}
                    </Text>
                    <Text style={styles.crowdStatSub}>
                      {(
                        (selectedEvent.crowdInfo.femaleCount / selectedEvent.crowdInfo.totalPeople) *
                        100
                      ).toFixed(0)}
                      % of total
                    </Text>
                  </View>
                </View>

                {/* Visual Ratio Bar */}
                <View style={styles.ratioBarContainer}>
                  <View
                    style={[
                      styles.ratioBarMale,
                      {
                        flex: selectedEvent.crowdInfo.maleCount,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.ratioBarFemale,
                      {
                        flex: selectedEvent.crowdInfo.femaleCount,
                      },
                    ]}
                  />
                </View>
                <View style={styles.ratioLegendRow}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#2563EB' }]} />
                    <Text style={[styles.legendText, { color: colors.textMuted }]}>
                      Male ({selectedEvent.crowdInfo.maleCount.toLocaleString()})
                    </Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#DB2777' }]} />
                    <Text style={[styles.legendText, { color: colors.textMuted }]}>
                      Female ({selectedEvent.crowdInfo.femaleCount.toLocaleString()})
                    </Text>
                  </View>
                </View>

                {/* VIP Presence */}
                {selectedEvent.crowdInfo.vipGuests && (
                  <View style={[styles.vipBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#FFFBEB' }]}>
                    <Ionicons name="star" size={16} color="#D97706" />
                    <View style={{ marginLeft: 8, flex: 1 }}>
                      <Text style={[styles.vipLabel, { color: '#B45309' }]}>VIP / DIGNITARIES EXPECTED:</Text>
                      <Text style={[styles.vipValue, { color: colors.textDark }]}>
                        {selectedEvent.crowdInfo.vipGuests}
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              {/* =================================================================== */}
              {/* SECTION 4: ADDITIONAL INFORMATION                                  */}
              {/* =================================================================== */}
              <View
                style={[
                  styles.dossierSection,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="newspaper-outline" size={20} color="#7C3AED" />
                  <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                    {selectedEvent.route.hasRoute ? '4.' : '3.'} Additional Information
                  </Text>
                </View>

                <View style={styles.infoItem}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                    PREVIOUS / RELATED EVENTS
                  </Text>
                  <View style={[styles.notesBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
                    <Text style={[styles.notesText, { color: colors.textDark }]}>
                      {selectedEvent.previousRelatedEvents}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                    ORGANIZER ADDITIONAL DISCLOSURES & DETAILS
                  </Text>
                  <View style={[styles.notesBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
                    <Text style={[styles.notesText, { color: colors.textDark }]}>
                      {selectedEvent.additionalInfo}
                    </Text>
                  </View>
                </View>

                <View style={styles.submissionTimestampRow}>
                  <Ionicons name="time-outline" size={15} color={colors.textMuted} />
                  <Text style={[styles.submissionTimestampText, { color: colors.textMuted }]}>
                    Application Submitted On: {selectedEvent.submissionDate}
                  </Text>
                </View>
              </View>

              {/* =================================================================== */}
              {/* SECTION 5: SUBMITTED DOCUMENTS                                     */}
              {/* =================================================================== */}
              <View
                style={[
                  styles.dossierSection,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="document-attach-outline" size={20} color="#2563EB" />
                  <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                    {selectedEvent.route.hasRoute ? '5.' : '4.'} Submitted Documents (
                    {selectedEvent.submittedDocuments.length})
                  </Text>
                </View>

                {selectedEvent.submittedDocuments.map((doc) => (
                  <TouchableOpacity
                    key={doc.id}
                    style={[
                      styles.docRowCard,
                      { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border },
                    ]}
                    onPress={() => handleOpenDocPreview(doc)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.docIconBox}>
                      <Ionicons name="document-text" size={22} color="#2563EB" />
                    </View>

                    <View style={styles.docDetailsCol}>
                      <Text style={[styles.docNameText, { color: colors.textDark }]} numberOfLines={1}>
                        {doc.name}
                      </Text>
                      <Text style={[styles.docMetaText, { color: colors.textMuted }]}>
                        {doc.type} • {doc.size} • Uploaded {doc.uploadDate}
                      </Text>
                    </View>

                    <View style={styles.docViewBtn}>
                      <Text style={styles.docViewBtnText}>View</Text>
                      <Ionicons name="open-outline" size={14} color="#2563EB" />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* =================================================================== */}
              {/* SECTION 6: APPLICATION STATUS LIFECYCLE PIPELINE                   */}
              {/* =================================================================== */}
              <View
                style={[
                  styles.dossierSection,
                  { backgroundColor: colors.cardBackground, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="git-network-outline" size={20} color="#0D9488" />
                  <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                    {selectedEvent.route.hasRoute ? '6.' : '5.'} Application Status Lifecycle
                  </Text>
                </View>

                {/* Pipeline visual stages: Submitted -> Under Review -> Field Verification -> Approved / Rejected -> Event Completed -> Closed */}
                <View style={styles.pipelineContainer}>
                  {[
                    { label: 'Submitted', key: 'Submitted' },
                    { label: 'Under Review', key: 'Under Review' },
                    { label: 'Field Verification', key: 'Field Verification' },
                    { label: selectedEvent.status === 'Rejected' ? 'Rejected' : 'Approved', key: selectedEvent.status === 'Rejected' ? 'Rejected' : 'Approved' },
                    { label: 'Event Completed', key: 'Event Completed' },
                    { label: 'Closed', key: 'Closed' },
                  ].map((stage, idx, arr) => {
                    const isCurrent = selectedEvent.status.toLowerCase() === stage.key.toLowerCase();
                    const isRejected = selectedEvent.status === 'Rejected' && stage.key === 'Rejected';

                    return (
                      <View key={stage.key} style={styles.pipelineStepRow}>
                        <View style={styles.pipelineIndicatorCol}>
                          <View
                            style={[
                              styles.pipelineCircle,
                              isCurrent
                                ? isRejected
                                  ? { backgroundColor: '#DC2626', borderColor: '#F87171' }
                                  : { backgroundColor: colors.primary, borderColor: '#93C5FD' }
                                : { backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0', borderColor: 'transparent' },
                            ]}
                          >
                            {isCurrent ? (
                              <Ionicons
                                name={isRejected ? 'close' : 'checkmark'}
                                size={12}
                                color="#FFFFFF"
                              />
                            ) : (
                              <View style={styles.pipelineSmallDot} />
                            )}
                          </View>
                          {idx < arr.length - 1 && (
                            <View
                              style={[
                                styles.pipelineLine,
                                { backgroundColor: isDarkMode ? '#334155' : '#CBD5E1' },
                              ]}
                            />
                          )}
                        </View>

                        <View style={styles.pipelineLabelCol}>
                          <Text
                            style={[
                              styles.pipelineLabelText,
                              {
                                color: isCurrent
                                  ? isRejected
                                    ? '#DC2626'
                                    : colors.primary
                                  : colors.textMuted,
                                fontWeight: isCurrent ? '700' : '500',
                              },
                            ]}
                          >
                            {stage.label}
                          </Text>
                          {isCurrent && (
                            <View style={styles.currentStageTag}>
                              <Text style={styles.currentStageTagText}>CURRENT STAGE</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              <View style={{ height: 30 }} />
            </ScrollView>
          </View>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* 7. ROUTE DETAILS INSPECTOR MODAL                                         */}
      {/* ========================================================================= */}
      {selectedEvent && selectedEvent.route?.hasRoute && routeModalVisible && (
        <Modal
          visible={routeModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setRouteModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.routeModalCard,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
              ]}
            >
              <View style={styles.modalHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="navigate-circle" size={24} color="#4F46E5" />
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                    Procession Route Plan
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setRouteModalVisible(false)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={22} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.routeModalSub, { color: colors.textMuted }]}>
                {selectedEvent.eventName} • {selectedEvent.route.distanceKm}
              </Text>

              <ScrollView style={{ maxHeight: height * 0.45 }} showsVerticalScrollIndicator={false}>
                <View style={styles.routeBox}>
                  <View style={styles.routeStep}>
                    <View style={[styles.stepDot, { backgroundColor: '#059669' }]} />
                    <View style={styles.stepContent}>
                      <Text style={[styles.stepLabel, { color: '#059669' }]}>START POINT</Text>
                      <Text style={[styles.stepText, { color: colors.textDark }]}>
                        {selectedEvent.route.startPoint}
                      </Text>
                    </View>
                  </View>

                  {selectedEvent.route.waypoints.map((wp, idx) => (
                    <View key={idx} style={styles.routeStep}>
                      <View style={[styles.stepDot, { backgroundColor: '#3B82F6' }]} />
                      <View style={styles.stepContent}>
                        <Text style={[styles.stepLabel, { color: '#3B82F6' }]}>
                          WAYPOINT #{idx + 1}
                        </Text>
                        <Text style={[styles.stepText, { color: colors.textDark }]}>{wp}</Text>
                      </View>
                    </View>
                  ))}

                  <View style={styles.routeStep}>
                    <View style={[styles.stepDot, { backgroundColor: '#DC2626' }]} />
                    <View style={styles.stepContent}>
                      <Text style={[styles.stepLabel, { color: '#DC2626' }]}>
                        END POINT / TERMINUS
                      </Text>
                      <Text style={[styles.stepText, { color: colors.textDark }]}>
                        {selectedEvent.route.endPoint}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={[styles.routeNoticeBox, { backgroundColor: isDarkMode ? '#1E293B' : '#FEF3C7' }]}>
                  <Ionicons name="alert-circle-outline" size={16} color="#D97706" />
                  <Text style={[styles.routeNoticeText, { color: '#B45309' }]}>
                    {selectedEvent.route.roadClosureNotes}
                  </Text>
                </View>
              </ScrollView>

              <TouchableOpacity
                style={styles.modalActionPrimary}
                onPress={() => {
                  setRouteModalVisible(false);
                  handleViewOnTacticalMap(selectedEvent);
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="map" size={16} color="#FFFFFF" />
                <Text style={styles.modalActionPrimaryText}>View Location on Tactical Map</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* 8. DOCUMENT PREVIEW INSPECTOR MODAL                                       */}
      {/* ========================================================================= */}
      {selectedDoc && documentModalVisible && (
        <Modal
          visible={documentModalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setDocumentModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.docPreviewCard,
                { backgroundColor: colors.cardBackground, borderColor: colors.border },
              ]}
            >
              <View style={styles.modalHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="document-attach" size={24} color="#2563EB" />
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                    Document Details
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setDocumentModalVisible(false)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={22} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <View style={[styles.docPreviewBody, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
                <Ionicons name="document-text" size={48} color="#2563EB" />
                <Text style={[styles.docPreviewName, { color: colors.textDark }]}>
                  {selectedDoc.name}
                </Text>
                <Text style={[styles.docPreviewMeta, { color: colors.textMuted }]}>
                  Format: {selectedDoc.type} • File Size: {selectedDoc.size}
                </Text>
                <Text style={[styles.docPreviewDate, { color: colors.textMuted }]}>
                  Uploaded on: {selectedDoc.uploadDate}
                </Text>

                <View style={styles.docSecurityBadge}>
                  <Ionicons name="shield-checkmark" size={14} color="#059669" />
                  <Text style={styles.docSecurityText}>Encrypted & Stored in Police Records</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.modalActionPrimary}
                onPress={() => {
                  setDocumentModalVisible(false);
                  Alert.alert('Document Viewer', `Viewing ${selectedDoc.name} in secure reader.`);
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="eye-outline" size={16} color="#FFFFFF" />
                <Text style={styles.modalActionPrimaryText}>Open Document Reader</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

export default EventPermissionView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  backNavText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
    letterSpacing: 0.3,
  },
  moduleHeaderBox: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  moduleHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moduleTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  govBadge: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  govBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  moduleSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  kpiRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  kpiChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 0,
  },
  filterSection: {
    marginTop: 10,
    marginBottom: 4,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 12,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  listCountRow: {
    marginVertical: 10,
  },
  listCountText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyStateBox: {
    alignItems: 'center',
    padding: 30,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 20,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyStateSub: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  eventCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTokenBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tokenText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  eventTypeBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  eventTypeText: {
    color: '#4338CA',
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  eventCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 8,
    lineHeight: 20,
  },
  cardDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
  },
  organizerInfoCol: {
    flex: 1,
  },
  organizerName: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  organizerPhone: {
    fontSize: 11,
    marginLeft: 20,
    marginTop: 1,
  },
  quickCallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
  },
  quickCallText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '700',
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  venueText: {
    fontSize: 12,
    marginLeft: 4,
    flex: 1,
  },
  scheduleRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scheduleText: {
    fontSize: 11,
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  badgeChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  cardSubmittedDate: {
    fontSize: 10,
  },
  viewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dossierContainer: {
    flex: 1,
  },
  dossierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 48 : 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  dossierHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dossierHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  dossierHeaderSub: {
    fontSize: 11,
    marginTop: 1,
  },
  dossierCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dossierScroll: {
    padding: 16,
    paddingBottom: 60,
  },
  titleBanner: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  titleBannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTypeTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  eventTypeTagText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '700',
  },
  dossierEventTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  dossierJurisdictionText: {
    fontSize: 12,
    marginTop: 6,
  },
  dossierSection: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  infoSubText: {
    fontSize: 12,
    marginTop: 2,
  },
  infoValueContact: {
    fontSize: 14,
    fontWeight: '700',
  },
  contactActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  actionCallPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },
  actionCallText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  dateTimeBlock: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  scheduleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  scheduleBadgeDate: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  scheduleBadgeTime: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
  },
  tacticalMapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0284C7',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 14,
    gap: 8,
  },
  tacticalMapBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  routeBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  routeBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  routeBannerSub: {
    fontSize: 11,
    marginTop: 2,
  },
  routeBox: {
    paddingVertical: 6,
  },
  routeStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
    marginRight: 10,
  },
  stepContent: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  stepText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  routeNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
    gap: 8,
  },
  routeNoticeText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
  crowdStatsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  crowdStatBox: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  crowdStatLabel: {
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  crowdStatValue: {
    fontSize: 18,
    fontWeight: '800',
    marginVertical: 4,
  },
  crowdStatSub: {
    fontSize: 9,
    color: '#6B7280',
    fontWeight: '600',
  },
  ratioBarContainer: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    marginBottom: 8,
  },
  ratioBarMale: {
    backgroundColor: '#2563EB',
  },
  ratioBarFemale: {
    backgroundColor: '#DB2777',
  },
  ratioLegendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  vipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  vipLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  vipValue: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  notesBox: {
    padding: 12,
    borderRadius: 8,
    marginTop: 4,
  },
  notesText: {
    fontSize: 12,
    lineHeight: 18,
  },
  submissionTimestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  submissionTimestampText: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  docRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  docIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  docDetailsCol: {
    flex: 1,
  },
  docNameText: {
    fontSize: 12,
    fontWeight: '700',
  },
  docMetaText: {
    fontSize: 10,
    marginTop: 2,
  },
  docViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    gap: 4,
  },
  docViewBtnText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '700',
  },
  pipelineContainer: {
    paddingVertical: 6,
  },
  pipelineStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 44,
  },
  pipelineIndicatorCol: {
    alignItems: 'center',
    width: 24,
    marginRight: 12,
  },
  pipelineCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pipelineSmallDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#94A3B8',
  },
  pipelineLine: {
    width: 2,
    flex: 1,
    marginVertical: 2,
  },
  pipelineLabelCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 1,
  },
  pipelineLabelText: {
    fontSize: 13,
  },
  currentStageTag: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  currentStageTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  routeModalCard: {
    width: '100%',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 8,
  },
  routeModalSub: {
    fontSize: 12,
    marginBottom: 14,
  },
  modalActionPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0284C7',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 14,
    gap: 6,
  },
  modalActionPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  docPreviewCard: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  docPreviewBody: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    marginVertical: 14,
  },
  docPreviewName: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 10,
    textAlign: 'center',
  },
  docPreviewMeta: {
    fontSize: 12,
    marginTop: 4,
  },
  docPreviewDate: {
    fontSize: 11,
    marginTop: 2,
  },
  docSecurityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 12,
    gap: 5,
  },
  docSecurityText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '700',
  },
});
