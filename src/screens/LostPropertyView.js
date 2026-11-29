// src/screens/LostPropertyView.js
// Module 2: Lost Property Custody & Public Registry View
//
// Process Flow:
// 1. Citizen discovers unattended property in a public place.
// 2. Citizen physically surrenders property at a local Police Station.
// 3. Station Police Officer photographs item via police app, logs specifications,
//    records finder citizen details, and deposits item into Malkhana custody.
// 4. Admin oversees property custody, status tracking, claimant verification, and station transfers.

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
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import {
  subscribeToLostPropertyUpdates,
  getLostPropertyStats,
  updateLostPropertyStatus,
  addLostPropertyRemark,
  LOST_PROPERTY_STATUSES,
  PROPERTY_CATEGORIES,
} from '../services/lostPropertyService';

const { width, height } = Dimensions.get('window');

// Custom Official Emblem for Lost Property Custody & Registry
export const LostPropertyLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    {/* Police Blue Shield Base */}
    <Path
      d="M32 4L54 13.5V31C54 44.5 44.5 56.5 32 60C19.5 56.5 10 44.5 10 31V13.5L32 4Z"
      fill="#0F172A"
      stroke="#F59E0B"
      strokeWidth="2.5"
    />
    {/* Secured Treasure / Property Vault Box */}
    <Rect
      x="20"
      y="26"
      width="24"
      height="18"
      rx="3"
      fill="#1E293B"
      stroke="#F59E0B"
      strokeWidth="1.8"
    />
    {/* Vault Clasp / Padlock */}
    <Path
      d="M20 32H44"
      stroke="#D97706"
      strokeWidth="1.5"
    />
    <Rect
      x="28"
      y="30"
      width="8"
      height="7"
      rx="1.5"
      fill="#F59E0B"
    />
    <Circle cx="32" cy="33.5" r="1" fill="#78350F" />
    {/* Magnifying Glass / Inspection Beam */}
    <Circle
      cx="40"
      cy="22"
      r="8"
      fill="rgba(56, 189, 248, 0.25)"
      stroke="#38BDF8"
      strokeWidth="2"
    />
    <Path
      d="M45.5 27.5L52 34"
      stroke="#38BDF8"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Sparkle of Recovery */}
    <Path
      d="M40 17V21M38 19H42"
      stroke="#FFFFFF"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </Svg>
);

const LostPropertyView = ({ onBackToHub, navigation }) => {
  const { colors, isDarkMode } = useTheme();

  // Data & Real-time State
  const [propertyList, setPropertyList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    inCustody: 0,
    claimVerification: 0,
    claimed: 0,
    unclaimed: 0,
  });

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');
  const [selectedStationFilter, setSelectedStationFilter] = useState('ALL');

  // Selected Item Dossier Modal State
  const [selectedProperty, setSelectedProperty] = useState(null);
  const selectedPropertyIdRef = useRef(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Status Change Sub-Modal
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [statusTargetProperty, setStatusTargetProperty] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [claimantName, setClaimantName] = useState('');
  const [claimantPhone, setClaimantPhone] = useState('');
  const [claimantProof, setClaimantProof] = useState('');
  const [claimantAddress, setClaimantAddress] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // New Remark Input
  const [newRemarkText, setNewRemarkText] = useState('');

  const showFeedback = (title, message) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.alert) {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const openDossier = (prop) => {
    selectedPropertyIdRef.current = prop?.id ?? null;
    setSelectedProperty(prop);
    setActiveImageIndex(0);
  };

  const closeDossier = () => {
    selectedPropertyIdRef.current = null;
    setStatusModalVisible(false);
    setSelectedProperty(null);
  };

  useEffect(() => {
    let isMounted = true;
    const unsub = subscribeToLostPropertyUpdates((list) => {
      if (!isMounted) return;
      setPropertyList(list);
      setStats(getLostPropertyStats());
      if (selectedPropertyIdRef.current) {
        const updated = list.find((p) => String(p.id) === String(selectedPropertyIdRef.current));
        if (updated) {
          setSelectedProperty(updated);
        }
      }
    });
    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // Filtering Logic
  const filteredList = propertyList.filter((prop) => {
    const matchesStatus =
      selectedStatusFilter === 'ALL' || prop.status === selectedStatusFilter;
    const matchesCategory =
      selectedCategoryFilter === 'ALL' || prop.propertyCategory === selectedCategoryFilter;
    const matchesStation =
      selectedStationFilter === 'ALL' ||
      (prop.custodyStation?.stationName &&
        prop.custodyStation.stationName.toLowerCase().includes(selectedStationFilter.toLowerCase()));

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      prop.token.toLowerCase().includes(q) ||
      prop.propertyName.toLowerCase().includes(q) ||
      prop.foundLocation.toLowerCase().includes(q) ||
      prop.propertyDescription.toLowerCase().includes(q) ||
      (prop.citizenDetails?.name && prop.citizenDetails.name.toLowerCase().includes(q)) ||
      (prop.citizenDetails?.phone && prop.citizenDetails.phone.includes(q)) ||
      (prop.custodyStation?.stationName && prop.custodyStation.stationName.toLowerCase().includes(q));

    return matchesStatus && matchesCategory && matchesStation && matchesSearch;
  });

  // Call Citizen or Officer
  const makePhoneCall = (phone) => {
    if (!phone) return;
    const cleanNumber = phone.replace(/[^0-9+]/g, '');
    Linking.openURL(`tel:${cleanNumber}`).catch(() => {
      Alert.alert('Phone Call', `Dial number: ${phone}`);
    });
  };

  // Open Status Modal
  const openStatusUpdateModal = (prop) => {
    setStatusTargetProperty(prop);
    setNewStatus(prop.status);
    setResolutionNotes('');
    setClaimantName(prop.claimantDetails?.claimantName || '');
    setClaimantPhone(prop.claimantDetails?.claimantPhone || '');
    setClaimantProof(prop.claimantDetails?.proofProvided || '');
    setClaimantAddress(prop.claimantDetails?.claimantAddress || '');
    setStatusModalVisible(true);
  };

  // Submit Status Update
  const handleSaveStatus = async () => {
    const target = statusTargetProperty || selectedProperty;
    if (!newStatus || !target) return;

    let claimantInfo = null;
    if (newStatus === 'Owner Found / Claimed') {
      if (!claimantName.trim()) {
        showFeedback('Claimant Details Required', 'Please enter the verified owner / claimant name.');
        return;
      }
      claimantInfo = {
        claimantName: claimantName.trim(),
        claimantPhone: claimantPhone.trim() || 'Not Provided',
        claimantAddress: claimantAddress.trim() || 'Coimbatore',
        proofProvided: claimantProof.trim() || 'Verified by Station Officer',
        handoverDate: new Date().toISOString().split('T')[0],
        handoverOfficer: 'Admin Approved / Station House Officer',
        handoverSlipNo: `REL-CBE-${Date.now().toString().slice(-4)}`,
      };
    }

    setSavingStatus(true);
    try {
      const updated = await updateLostPropertyStatus(target.id, newStatus, resolutionNotes, claimantInfo);
      if (updated && selectedPropertyIdRef.current && String(selectedPropertyIdRef.current) === String(target.id)) {
        setSelectedProperty(updated);
      }
      setStatusModalVisible(false);
      setStatusTargetProperty(null);
      showFeedback('Status Updated', `Property status updated to "${newStatus}".`);
    } catch (err) {
      showFeedback('Update Failed', err.message || 'Could not update property status.');
    } finally {
      setSavingStatus(false);
    }
  };

  // Add Remark
  const handleAddRemark = () => {
    if (!newRemarkText.trim() || !selectedProperty) return;
    addLostPropertyRemark(selectedProperty.id, newRemarkText.trim(), 'Admin Central');
    setNewRemarkText('');
  };

  // Status Styling Helper
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Submitted / In Custody':
        return { bg: isDarkMode ? '#1E3A8A' : '#DBEAFE', text: '#1E40AF', border: '#93C5FD' };
      case 'Claim Verification':
        return { bg: isDarkMode ? '#78350F' : '#FEF3C7', text: '#B45309', border: '#FCD34D' };
      case 'Owner Found / Claimed':
        return { bg: isDarkMode ? '#064E3B' : '#D1FAE5', text: '#065F46', border: '#6EE7B7' };
      case 'Unclaimed / Safe Vault':
        return { bg: isDarkMode ? '#4C1D95' : '#EDE9FE', text: '#6D28D9', border: '#C4B5FD' };
      default:
        return { bg: '#F3F4F6', text: '#4B5563', border: '#D1D5DB' };
    }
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
          <LostPropertyLogo size={42} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>
                Lost Property Registry
              </Text>
              <View style={styles.govBadge}>
                <Text style={styles.govBadgeText}>MOD 02</Text>
              </View>
            </View>
            <Text style={[styles.moduleSubtitle, { color: colors.textMuted }]}>
              Physical Surrenders & Police Station Custody Tracking
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Module Mission Card */}
        <View style={[styles.missionCard, { backgroundColor: isDarkMode ? '#172554' : '#EFF6FF', borderColor: isDarkMode ? '#1E40AF' : '#BFDBFE' }]}>
          <Ionicons name="information-circle" size={22} color="#2563EB" style={{ marginTop: 2 }} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.missionTitle, { color: isDarkMode ? '#93C5FD' : '#1E40AF' }]}>
              Citizen Surrender & Station Custody Protocol
            </Text>
            <Text style={[styles.missionText, { color: isDarkMode ? '#BFDBFE' : '#1E3A8A' }]}>
              Citizens surrender unattended items found in public places directly to police stations. Station officers upload photos, catalog item details, record finder declarations, and maintain secured Malkhana custody until verified release.
            </Text>
          </View>
        </View>

        {/* Statistical Metrics Strip */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{stats.total}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Found</Text>
            <View style={[styles.statDot, { backgroundColor: colors.primary }]} />
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: '#2563EB' }]}>{stats.inCustody}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>In Custody</Text>
            <View style={[styles.statDot, { backgroundColor: '#2563EB' }]} />
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: '#D97706' }]}>{stats.claimVerification}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>In Verification</Text>
            <View style={[styles.statDot, { backgroundColor: '#D97706' }]} />
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: '#059669' }]}>{stats.claimed}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Claimed</Text>
            <View style={[styles.statDot, { backgroundColor: '#059669' }]} />
          </View>
        </View>

        {/* Search Input Bar */}
        <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search by token, item, location, citizen, station..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filter Chips */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterHeading, { color: colors.textMuted }]}>LIFECYCLE STATUS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsRow}>
            {LOST_PROPERTY_STATUSES.map((status) => {
              const active = selectedStatusFilter === status;
              return (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : isDarkMode
                        ? colors.cardBackground
                        : '#FFFFFF',
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedStatusFilter(status)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#FFFFFF' : colors.textPrimary },
                      active && { fontWeight: '700' },
                    ]}
                  >
                    {status}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Category Filter Chips */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterHeading, { color: colors.textMuted }]}>ITEM CATEGORY</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsRow}>
            {PROPERTY_CATEGORIES.map((cat) => {
              const active = selectedCategoryFilter === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? '#2563EB'
                        : isDarkMode
                        ? colors.cardBackground
                        : '#FFFFFF',
                      borderColor: active ? '#2563EB' : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedCategoryFilter(cat)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#FFFFFF' : colors.textPrimary },
                      active && { fontWeight: '700' },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* List of Found Property Items */}
        <View style={styles.listHeaderRow}>
          <Text style={[styles.listHeaderTitle, { color: colors.textPrimary }]}>
            SURRENDERED PROPERTY ({filteredList.length})
          </Text>
          <Text style={[styles.listHeaderSubtitle, { color: colors.textMuted }]}>
            Click an item to view dossier & station custody
          </Text>
        </View>

        {filteredList.length === 0 ? (
          <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Property Records Match</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Try adjusting your search query, status filter, or item category.
            </Text>
          </View>
        ) : (
          filteredList.map((item) => {
            const statusStyle = getStatusStyle(item.status);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.propertyCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => openDossier(item)}
                activeOpacity={0.85}
              >
                {/* Custody Police Station Badge Banner */}
                <View style={[styles.custodyStationHeader, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}>
                  <View style={styles.stationBadgeLeft}>
                    <Ionicons name="business" size={16} color={colors.primary} />
                    <Text style={[styles.stationBadgeText, { color: colors.textPrimary }]} numberOfLines={1}>
                      {item.custodyStation?.stationName || 'Police Custody'}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                    <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>{item.status}</Text>
                  </View>
                </View>

                {/* Main Card Body */}
                <View style={styles.propertyCardContent}>
                  {/* Photo Thumbnail */}
                  <View style={styles.imageThumbnailWrapper}>
                    {item.propertyImages && item.propertyImages[0] ? (
                      <Image source={{ uri: item.propertyImages[0] }} style={styles.thumbnailImage} />
                    ) : (
                      <View style={[styles.noImageBox, { backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0' }]}>
                        <Ionicons name="image-outline" size={28} color={colors.textMuted} />
                      </View>
                    )}
                    {item.propertyImages && item.propertyImages.length > 1 && (
                      <View style={styles.photoCountBadge}>
                        <Ionicons name="images" size={11} color="#FFFFFF" />
                        <Text style={styles.photoCountText}>{item.propertyImages.length}</Text>
                      </View>
                    )}
                  </View>

                  {/* Details Right Column */}
                  <View style={styles.propertyInfoColumn}>
                    <View style={styles.tokenRow}>
                      <Text style={[styles.tokenText, { color: colors.textMuted }]}>{item.token}</Text>
                      <Text style={[styles.categoryTag, { color: '#2563EB', backgroundColor: isDarkMode ? '#1E293B' : '#EFF6FF' }]}>
                        {item.propertyCategory}
                      </Text>
                    </View>

                    <Text style={[styles.propertyName, { color: colors.textPrimary }]} numberOfLines={2}>
                      {item.propertyName}
                    </Text>

                    {/* Discovery Location */}
                    <View style={styles.metaRow}>
                      <Ionicons name="location-outline" size={14} color="#DC2626" />
                      <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
                        Found at: {item.foundLocation}
                      </Text>
                    </View>

                    {/* Police Station */}
                    <View style={styles.metaRow}>
                      <Ionicons name="business-outline" size={14} color="#2563EB" />
                      <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
                        Station: <Text style={{ fontWeight: '600', color: colors.textPrimary }}>{item.custodyStation?.stationName || 'Central Custody'}</Text>
                      </Text>
                    </View>

                    {/* Receiving / Uploading Officer */}
                    <View style={styles.metaRow}>
                      <Ionicons name="shield-outline" size={14} color="#059669" />
                      <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
                        Officer: <Text style={{ fontWeight: '600', color: colors.textPrimary }}>{item.custodyStation?.receivingOfficer?.name || 'Duty Officer'} ({item.custodyStation?.receivingOfficer?.policeId || 'POL-DUTY'})</Text>
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Card Footer Actions */}
                <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                  <View style={styles.cardFooterLeft}>
                    <Ionicons name="calendar-outline" size={13} color={colors.textLight} />
                    <Text style={[styles.submissionDateText, { color: colors.textMuted }]}>
                      Found: {item.lostDateTime}
                    </Text>
                  </View>

                  <View style={styles.cardFooterRight}>
                    <TouchableOpacity
                      style={[styles.quickActionButton, { backgroundColor: isDarkMode ? '#1E293B' : '#EFF6FF' }]}
                      onPress={() => makePhoneCall(item.citizenDetails?.phone)}
                    >
                      <Ionicons name="call" size={14} color="#059669" />
                      <Text style={[styles.quickActionText, { color: '#059669' }]}>Call Finder</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.quickActionButton, { backgroundColor: isDarkMode ? '#1E3A8A' : '#DBEAFE' }]}
                      onPress={() => openStatusUpdateModal(item)}
                    >
                      <Ionicons name="create-outline" size={14} color="#2563EB" />
                      <Text style={[styles.quickActionText, { color: '#2563EB' }]}>Status</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* FULL PROPERTY DOSSIER MODAL                                               */}
      {/* ========================================================================= */}
      {selectedProperty && (
        <Modal
          visible={!!selectedProperty}
          animationType="slide"
          transparent={false}
          onRequestClose={closeDossier}
        >
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            {/* Modal Header */}
            <View style={[styles.modalHeader, { backgroundColor: colors.cardBackground, borderBottomColor: colors.border }]}>
              <View style={styles.modalHeaderLeft}>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}
                  onPress={closeDossier}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
                <View style={{ marginLeft: 12 }}>
                  <Text style={[styles.modalHeaderTitle, { color: colors.textPrimary }]}>PROPERTY DOSSIER</Text>
                  <Text style={[styles.modalHeaderSubtitle, { color: colors.textMuted }]}>
                    Token: {selectedProperty.token}
                  </Text>
                </View>
              </View>

              <View style={[styles.statusBadgeLarge, getStatusStyle(selectedProperty.status)]}>
                <Text style={[styles.statusBadgeLargeText, { color: getStatusStyle(selectedProperty.status).text }]}>
                  {selectedProperty.status}
                </Text>
              </View>
            </View>

            <ScrollView contentContainerStyle={styles.modalScrollContent} showsVerticalScrollIndicator={false}>
              {/* Photo Gallery Carousel */}
              {selectedProperty.propertyImages && selectedProperty.propertyImages.length > 0 && (
                <View style={[styles.galleryContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                  <Image
                    source={{ uri: selectedProperty.propertyImages[activeImageIndex] || selectedProperty.propertyImages[0] }}
                    style={styles.heroImage}
                    resizeMode="cover"
                  />
                  {selectedProperty.propertyImages.length > 1 && (
                    <View style={styles.thumbnailSelectorRow}>
                      {selectedProperty.propertyImages.map((img, idx) => (
                        <TouchableOpacity
                          key={idx}
                          style={[
                            styles.galleryThumbButton,
                            activeImageIndex === idx && { borderColor: '#2563EB', borderWidth: 2.5 },
                          ]}
                          onPress={() => setActiveImageIndex(idx)}
                        >
                          <Image source={{ uri: img }} style={styles.selectorThumbnail} />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  <View style={styles.imageCaptionRow}>
                    <Ionicons name="camera" size={14} color="#2563EB" />
                    <Text style={[styles.imageCaptionText, { color: colors.textMuted }]}>
                      Police Officer Field Photograph ({activeImageIndex + 1} of {selectedProperty.propertyImages.length})
                    </Text>
                  </View>
                </View>
              )}

              {/* CURRENT POLICE STATION CUSTODY (CRITICAL FEATURE REQUIREMENT) */}
              <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: '#3B82F6', borderWidth: 1.5 }]}>
                <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeaderLeft}>
                    <Ionicons name="shield-checkmark" size={20} color="#2563EB" />
                    <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>CURRENT STATION CUSTODY</Text>
                  </View>
                </View>

                <View style={styles.custodyDetailGrid}>
                  <View style={styles.custodyItem}>
                    <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Present At Police Station</Text>
                    <Text style={[styles.custodyStationName, { color: colors.primary }]}>
                      {selectedProperty.custodyStation?.stationName}
                    </Text>
                  </View>

                  <View style={styles.custodyItem}>
                    <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Malkhana Vault / Storage Location</Text>
                    <Text style={[styles.dossierValueHighlight, { color: '#D97706' }]}>
                      {selectedProperty.custodyStation?.malkhanaLocation || 'Not Assigned'}
                    </Text>
                  </View>

                  <View style={styles.custodyRowTwo}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Station Register Entry No.</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.custodyStation?.registerEntryNo || 'REG-PENDING'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Submission Date & Time</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.submissionDate}
                      </Text>
                    </View>
                  </View>

                  {/* Receiving Station Officer */}
                  {selectedProperty.custodyStation?.receivingOfficer && (
                    <View style={[styles.receivingOfficerBox, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Receiving Police Officer</Text>
                        <Text style={[styles.officerName, { color: colors.textPrimary }]}>
                          {selectedProperty.custodyStation.receivingOfficer.name} (
                          {selectedProperty.custodyStation.receivingOfficer.rank})
                        </Text>
                        <Text style={[styles.officerBadge, { color: colors.textMuted }]}>
                          Badge: {selectedProperty.custodyStation.receivingOfficer.policeId}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.officerCallBtn}
                        onPress={() => makePhoneCall(selectedProperty.custodyStation.receivingOfficer.phone)}
                      >
                        <Ionicons name="call" size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>

              {/* Property Specification Details */}
              <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeaderLeft}>
                    <Ionicons name="pricetag" size={18} color="#D97706" />
                    <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>PROPERTY SPECIFICATIONS</Text>
                  </View>
                </View>

                <View style={styles.specGrid}>
                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Property Name / Title</Text>
                      <Text style={[styles.dossierValueBold, { color: colors.textPrimary }]}>
                        {selectedProperty.propertyName}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Category</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.propertyCategory}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Brand / Make</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.brand || 'N/A'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Color / Appearance</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.color || 'N/A'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Serial / IMEI Number</Text>
                      <Text style={[styles.dossierValueCode, { color: '#2563EB' }]}>
                        {selectedProperty.serialImei || 'Not Visible'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Physical Condition</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.condition || 'Good'}
                      </Text>
                    </View>
                  </View>

                  {selectedProperty.identifyingMarks && (
                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Distinctive Marks</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProperty.identifyingMarks}
                        </Text>
                      </View>
                    </View>
                  )}

                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Full Description</Text>
                      <Text style={[styles.dossierDescription, { color: colors.textPrimary }]}>
                        {selectedProperty.propertyDescription}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Discovery Circumstances */}
              <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeaderLeft}>
                    <Ionicons name="navigate-circle" size={18} color="#DC2626" />
                    <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>DISCOVERY CIRCUMSTANCES</Text>
                  </View>
                </View>

                <View style={styles.specGrid}>
                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Discovered Date / Time</Text>
                      <Text style={[styles.dossierValueBold, { color: colors.textPrimary }]}>
                        {selectedProperty.lostDateTime}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Public Location Where Found</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.foundLocation}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Finder Citizen Details (Surrendered by) */}
              <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeaderLeft}>
                    <Ionicons name="person" size={18} color="#059669" />
                    <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>SURRENDERING CITIZEN</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.callCitizenBtn, { backgroundColor: '#059669' }]}
                    onPress={() => makePhoneCall(selectedProperty.citizenDetails?.phone)}
                  >
                    <Ionicons name="call" size={13} color="#FFFFFF" />
                    <Text style={styles.callCitizenBtnText}>Call Citizen</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.specGrid}>
                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Citizen Full Name</Text>
                      <Text style={[styles.dossierValueBold, { color: colors.textPrimary }]}>
                        {selectedProperty.citizenDetails?.name || 'Anonymous Finder'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Contact Number</Text>
                      <Text style={[styles.dossierValueBold, { color: '#059669' }]}>
                        {selectedProperty.citizenDetails?.phone || 'N/A'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Aadhaar / ID Proof</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.citizenDetails?.aadhaarNumber || 'Verified in person'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.specRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Residential Address</Text>
                      <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                        {selectedProperty.citizenDetails?.address || 'N/A'}
                      </Text>
                    </View>
                  </View>

                  {selectedProperty.citizenDetails?.surrenderStatement && (
                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Citizen's Surrender Statement</Text>
                        <View style={[styles.quoteBox, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}>
                          <Text style={[styles.quoteText, { color: colors.textPrimary }]}>
                            "{selectedProperty.citizenDetails.surrenderStatement}"
                          </Text>
                        </View>
                      </View>
                    </View>
                  )}
                </View>
              </View>

              {/* Claimant Details (If Owner Found / Claimed) */}
              {selectedProperty.claimantDetails && (
                <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: '#059669', borderWidth: 1.5 }]}>
                  <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                    <View style={styles.sectionHeaderLeft}>
                      <Ionicons name="checkmark-done-circle" size={20} color="#059669" />
                      <Text style={[styles.sectionHeading, { color: '#059669' }]}>OWNER CLAIM & RESTITUTION DETAILS</Text>
                    </View>
                  </View>

                  <View style={styles.specGrid}>
                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Verified Owner / Claimant</Text>
                        <Text style={[styles.dossierValueBold, { color: colors.textPrimary }]}>
                          {selectedProperty.claimantDetails.claimantName}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Owner Contact</Text>
                        <Text style={[styles.dossierValueBold, { color: '#059669' }]}>
                          {selectedProperty.claimantDetails.claimantPhone}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Ownership Proof Verified</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProperty.claimantDetails.proofProvided}
                        </Text>
                      </View>
                    </View>

                    {selectedProperty.claimantDetails.handoverDate && (
                      <View style={styles.specRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Handover Release Slip</Text>
                          <Text style={[styles.dossierValueCode, { color: '#059669' }]}>
                            {selectedProperty.claimantDetails.handoverSlipNo} (Date: {selectedProperty.claimantDetails.handoverDate})
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* Admin Remarks & Station Timeline */}
              <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                  <View style={styles.sectionHeaderLeft}>
                    <Ionicons name="time" size={18} color={colors.primary} />
                    <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>STATION AUDIT & REMARKS</Text>
                  </View>
                </View>

                {/* Add Remark Row */}
                <View style={styles.addRemarkRow}>
                  <TextInput
                    style={[styles.remarkInput, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', color: colors.textPrimary, borderColor: colors.border }]}
                    placeholder="Enter station inquiry note or admin remark..."
                    placeholderTextColor={colors.textLight}
                    value={newRemarkText}
                    onChangeText={setNewRemarkText}
                  />
                  <TouchableOpacity
                    style={[styles.addRemarkBtn, { backgroundColor: colors.primary }]}
                    onPress={handleAddRemark}
                  >
                    <Ionicons name="send" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>

                {/* Remarks List */}
                <View style={styles.remarksList}>
                  {selectedProperty.remarks &&
                    selectedProperty.remarks.map((rem) => (
                      <View key={rem.id} style={[styles.remarkBubble, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}>
                        <View style={styles.remarkMetaRow}>
                          <Text style={[styles.remarkAuthor, { color: colors.primary }]}>{rem.author}</Text>
                          <Text style={[styles.remarkDate, { color: colors.textMuted }]}>{rem.date}</Text>
                        </View>
                        <Text style={[styles.remarkText, { color: colors.textPrimary }]}>{rem.text}</Text>
                      </View>
                    ))}
                </View>
              </View>

              {/* Action Buttons in Modal Bottom */}
              <View style={styles.modalActionButtons}>
                <TouchableOpacity
                  style={[styles.primaryActionBtn, { backgroundColor: '#2563EB' }]}
                  onPress={() => openStatusUpdateModal(selectedProperty)}
                >
                  <Ionicons name="create" size={18} color="#FFFFFF" />
                  <Text style={styles.primaryActionBtnText}>Update Property Status</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Inline Status Update Overlay (renders above Dossier on Web & Native without stacked Modal conflicts) */}
            {statusModalVisible && (
              <View style={[StyleSheet.absoluteFill, styles.modalBackdrop, { zIndex: 999 }]}>
                <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
                  <View style={styles.dialogHeader}>
                    <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>UPDATE CUSTODY STATUS</Text>
                    <TouchableOpacity onPress={() => setStatusModalVisible(false)}>
                      <Ionicons name="close" size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>

                  <ScrollView style={{ maxHeight: height * 0.65 }}>
                    <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Select New Status</Text>
                    <View style={styles.statusOptionsContainer}>
                      {LOST_PROPERTY_STATUSES.filter((s) => s !== 'ALL').map((statusOption) => {
                        const isSelected = newStatus === statusOption;
                        return (
                          <TouchableOpacity
                            key={statusOption}
                            style={[
                              styles.statusOptionBtn,
                              {
                                backgroundColor: isSelected ? '#2563EB' : isDarkMode ? '#1E293B' : '#F8FAFC',
                                borderColor: isSelected ? '#2563EB' : colors.border,
                              },
                            ]}
                            onPress={() => setNewStatus(statusOption)}
                          >
                            <Ionicons
                              name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                              size={16}
                              color={isSelected ? '#FFFFFF' : colors.textMuted}
                            />
                            <Text style={[styles.statusOptionText, { color: isSelected ? '#FFFFFF' : colors.textPrimary }]}>
                              {statusOption}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {newStatus === 'Owner Found / Claimed' && (
                      <View style={[styles.claimantInputSection, { borderColor: '#059669' }]}>
                        <Text style={[styles.claimantSectionHeader, { color: '#059669' }]}>
                          Verified Owner Handover Information
                        </Text>

                        <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Claimant / Owner Full Name *</Text>
                        <TextInput
                          style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                          placeholder="Enter claimant name"
                          placeholderTextColor={colors.textLight}
                          value={claimantName}
                          onChangeText={setClaimantName}
                        />

                        <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Claimant Phone Number</Text>
                        <TextInput
                          style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                          placeholder="+91 XXXXX XXXXX"
                          placeholderTextColor={colors.textLight}
                          keyboardType="phone-pad"
                          value={claimantPhone}
                          onChangeText={setClaimantPhone}
                        />

                        <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Ownership Proof Verified</Text>
                        <TextInput
                          style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                          placeholder="e.g. Purchase Invoice / IMEI Match / Photo Proof"
                          placeholderTextColor={colors.textLight}
                          value={claimantProof}
                          onChangeText={setClaimantProof}
                        />

                        <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Owner Residential Address</Text>
                        <TextInput
                          style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                          placeholder="Enter owner address"
                          placeholderTextColor={colors.textLight}
                          value={claimantAddress}
                          onChangeText={setClaimantAddress}
                        />
                      </View>
                    )}

                    <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Resolution Notes / Remarks</Text>
                    <TextInput
                      style={[styles.dialogTextArea, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', color: colors.textPrimary, borderColor: colors.border }]}
                      placeholder="Enter inquiry progress, claimant verification notes, or storage update..."
                      placeholderTextColor={colors.textLight}
                      multiline
                      numberOfLines={3}
                      value={resolutionNotes}
                      onChangeText={setResolutionNotes}
                    />
                  </ScrollView>

                  <View style={styles.dialogActions}>
                    <TouchableOpacity
                      style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                      onPress={() => setStatusModalVisible(false)}
                      disabled={savingStatus}
                    >
                      <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.dialogConfirmBtn, { backgroundColor: '#2563EB', opacity: savingStatus ? 0.6 : 1 }]}
                      onPress={handleSaveStatus}
                      disabled={savingStatus}
                    >
                      <Text style={styles.dialogConfirmText}>{savingStatus ? 'Saving...' : 'Save Status'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* STATUS UPDATE MODAL (when opened directly from list card without Dossier) */}
      {/* ========================================================================= */}
      {!selectedProperty && (
        <Modal visible={statusModalVisible} animationType="fade" transparent onRequestClose={() => setStatusModalVisible(false)}>
          <View style={styles.modalBackdrop}>
            <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
              <View style={styles.dialogHeader}>
                <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>UPDATE CUSTODY STATUS</Text>
                <TouchableOpacity onPress={() => setStatusModalVisible(false)}>
                  <Ionicons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: height * 0.65 }}>
                <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Select New Status</Text>
                <View style={styles.statusOptionsContainer}>
                  {LOST_PROPERTY_STATUSES.filter((s) => s !== 'ALL').map((statusOption) => {
                    const isSelected = newStatus === statusOption;
                    return (
                      <TouchableOpacity
                        key={statusOption}
                        style={[
                          styles.statusOptionBtn,
                          {
                            backgroundColor: isSelected ? '#2563EB' : isDarkMode ? '#1E293B' : '#F8FAFC',
                            borderColor: isSelected ? '#2563EB' : colors.border,
                          },
                        ]}
                        onPress={() => setNewStatus(statusOption)}
                      >
                        <Ionicons
                          name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                          size={16}
                          color={isSelected ? '#FFFFFF' : colors.textMuted}
                        />
                        <Text style={[styles.statusOptionText, { color: isSelected ? '#FFFFFF' : colors.textPrimary }]}>
                          {statusOption}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {newStatus === 'Owner Found / Claimed' && (
                  <View style={[styles.claimantInputSection, { borderColor: '#059669' }]}>
                    <Text style={[styles.claimantSectionHeader, { color: '#059669' }]}>
                      Verified Owner Handover Information
                    </Text>

                    <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Claimant / Owner Full Name *</Text>
                    <TextInput
                      style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                      placeholder="Enter claimant name"
                      placeholderTextColor={colors.textLight}
                      value={claimantName}
                      onChangeText={setClaimantName}
                    />

                    <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Claimant Phone Number</Text>
                    <TextInput
                      style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                      placeholder="+91 XXXXX XXXXX"
                      placeholderTextColor={colors.textLight}
                      keyboardType="phone-pad"
                      value={claimantPhone}
                      onChangeText={setClaimantPhone}
                    />

                    <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Ownership Proof Verified</Text>
                    <TextInput
                      style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                      placeholder="e.g. Purchase Invoice / IMEI Match / Photo Proof"
                      placeholderTextColor={colors.textLight}
                      value={claimantProof}
                      onChangeText={setClaimantProof}
                    />

                    <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Owner Residential Address</Text>
                    <TextInput
                      style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                      placeholder="Enter owner address"
                      placeholderTextColor={colors.textLight}
                      value={claimantAddress}
                      onChangeText={setClaimantAddress}
                    />
                  </View>
                )}

                <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>Resolution Notes / Remarks</Text>
                <TextInput
                  style={[styles.dialogTextArea, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', color: colors.textPrimary, borderColor: colors.border }]}
                  placeholder="Enter inquiry progress, claimant verification notes, or storage update..."
                  placeholderTextColor={colors.textLight}
                  multiline
                  numberOfLines={3}
                  value={resolutionNotes}
                  onChangeText={setResolutionNotes}
                />
              </ScrollView>

              <View style={styles.dialogActions}>
                <TouchableOpacity
                  style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                  onPress={() => setStatusModalVisible(false)}
                  disabled={savingStatus}
                >
                  <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.dialogConfirmBtn, { backgroundColor: '#2563EB', opacity: savingStatus ? 0.6 : 1 }]}
                  onPress={handleSaveStatus}
                  disabled={savingStatus}
                >
                  <Text style={styles.dialogConfirmText}>{savingStatus ? 'Saving...' : 'Save Status'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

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
    backgroundColor: '#D97706',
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  missionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  missionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 3,
  },
  missionText: {
    fontSize: 12,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 3,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    position: 'relative',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  statDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    position: 'absolute',
    top: 6,
    right: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 14,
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
    marginBottom: 12,
  },
  filterHeading: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 6,
    marginLeft: 2,
  },
  filterChipsRow: {
    paddingBottom: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '500',
  },
  listHeaderRow: {
    marginTop: 8,
    marginBottom: 10,
  },
  listHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  listHeaderSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  propertyCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
  },
  custodyStationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stationBadgeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  stationBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  propertyCardContent: {
    flexDirection: 'row',
    padding: 12,
  },
  imageThumbnailWrapper: {
    width: 84,
    height: 84,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  noImageBox: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoCountBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  photoCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 3,
  },
  propertyInfoColumn: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  tokenText: {
    fontSize: 10,
    fontWeight: '600',
  },
  categoryTag: {
    fontSize: 9,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  propertyName: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  metaText: {
    fontSize: 11,
    marginLeft: 5,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  cardFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  submissionDateText: {
    fontSize: 10,
    marginLeft: 4,
  },
  cardFooterRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    marginLeft: 8,
  },
  quickActionText: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    marginTop: Platform.OS === 'android' ? 24 : 0,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  modalHeaderSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  statusBadgeLarge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusBadgeLargeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  modalScrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  galleryContainer: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  heroImage: {
    width: '100%',
    height: 220,
  },
  thumbnailSelectorRow: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  galleryThumbButton: {
    width: 50,
    height: 50,
    borderRadius: 6,
    overflow: 'hidden',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectorThumbnail: {
    width: '100%',
    height: '100%',
  },
  imageCaptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  imageCaptionText: {
    fontSize: 11,
    marginLeft: 6,
  },
  sectionBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginLeft: 8,
  },
  transferButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  transferButtonText: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  custodyDetailGrid: {
    gap: 8,
  },
  custodyItem: {
    marginBottom: 4,
  },
  custodyStationName: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  dossierValueHighlight: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  custodyRowTwo: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  receivingOfficerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
  },
  officerName: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 1,
  },
  officerBadge: {
    fontSize: 11,
    marginTop: 1,
  },
  officerCallBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  specGrid: {
    gap: 10,
  },
  specRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dossierLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  dossierValue: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: '500',
  },
  dossierValueBold: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  dossierValueCode: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginTop: 2,
  },
  dossierDescription: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 2,
  },
  callCitizenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  callCitizenBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  quoteBox: {
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  quoteText: {
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  addRemarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  remarkInput: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 12,
  },
  addRemarkBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  remarksList: {
    gap: 8,
  },
  remarkBubble: {
    padding: 10,
    borderRadius: 8,
  },
  remarkMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  remarkAuthor: {
    fontSize: 11,
    fontWeight: '700',
  },
  remarkDate: {
    fontSize: 10,
  },
  remarkText: {
    fontSize: 12,
    lineHeight: 17,
  },
  modalActionButtons: {
    marginTop: 8,
    gap: 10,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 10,
  },
  primaryActionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },

  // Dialog Sub-Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialogBox: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 16,
    padding: 18,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  dialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 14,
  },
  dialogTitle: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  statusOptionsContainer: {
    gap: 8,
    marginBottom: 12,
  },
  statusOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  claimantInputSection: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
    backgroundColor: 'rgba(5, 150, 105, 0.04)',
  },
  claimantSectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 10,
  },
  dialogInput: {
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 12,
    marginBottom: 8,
  },
  dialogTextArea: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    textAlignVertical: 'top',
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    gap: 10,
  },
  dialogCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  dialogCancelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dialogConfirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  dialogConfirmText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  stationSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 6,
  },
  stationSelectText: {
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
});

export default LostPropertyView;
