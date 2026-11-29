import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar,
  ScrollView,
  Animated,
  Alert,
  TouchableWithoutFeedback,
  Keyboard,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import { getGeoCases, COIMBATORE_HQ } from '../services/mapCasesService';
import { RealInteractiveMap } from '../components/RealInteractiveMap';
import { isValidCoordinate } from '../services/locationService';
import { subscribeToRealtimeEvents } from '../services/realtimeService';

const { width, height } = Dimensions.get('window');

const MAP_WIDTH = width * 1.5;
const MAP_HEIGHT = height * 1.1;

const LocationMapScreen = ({ navigation, route }) => {
  const { colors, isDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [selectedCase, setSelectedCase] = useState(null);
  const [mapMode, setMapMode] = useState('REAL'); // 'REAL' (OSM Live) | 'SATELLITE' | 'TACTICAL' | 'STANDARD'
  const [zoomLevel, setZoomLevel] = useState(1);
  const [sosCaseItem, setSosCaseItem] = useState(null);

  // Animated values for bottom sheet card
  const bottomSheetAnim = useRef(new Animated.Value(280)).current;

  // Horizontal and vertical scroll refs for panning
  const horizontalScrollRef = useRef(null);
  const verticalScrollRef = useRef(null);

  const [rawCases, setRawCases] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const fetchCases = () => {
      getGeoCases().then((data) => {
        if (isMounted) setRawCases(data);
      });
    };

    fetchCases();

    // Subscribe to live SSE events from backend
    const unsubscribe = subscribeToRealtimeEvents((eventType, payload) => {
      if (
        eventType === 'EMERGENCY_SOS_NEW' ||
        eventType === 'EMERGENCY_SOS_UPDATE' ||
        eventType === 'INCIDENT_UPDATE' ||
        eventType === 'OFFICER_TELEMETRY'
      ) {
        console.log('[LOCATION MAP REALTIME EVENT]:', eventType);
        fetchCases();
      }
    });

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, []);

  const filteredCases = rawCases.filter((c) => {
    const matchesFilter =
      selectedFilter === 'ALL' ||
      (selectedFilter === 'CRITICAL' && (c.priority === 'CRITICAL' || c.category === 'Emergency SOS')) ||
      (selectedFilter === 'ACTIVE' && c.status === 'ACTIVE') ||
      c.category?.toLowerCase().includes(selectedFilter.toLowerCase());

    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      c.title?.toLowerCase().includes(q) ||
      c.caseNo?.toLowerCase().includes(q) ||
      c.locationName?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q);

    return matchesFilter && matchesQuery;
  });

  const cases = sosCaseItem ? [sosCaseItem, ...filteredCases.filter(c => c.id !== sosCaseItem.id)] : filteredCases;

  const filterTabs = [
    { key: 'ALL', label: 'All Cases', icon: 'layers-outline' },
    { key: 'CRITICAL', label: 'Critical SOS', icon: 'warning-outline' },
    { key: 'Women Safety', label: 'Women Safety', icon: 'shield-half-outline' },
    { key: 'Incident Information', label: 'Incident Reports', icon: 'document-text-outline' },
    { key: 'Complaints', label: 'Complaints', icon: 'document-attach-outline' },
    { key: 'Travelling Safety', label: 'Travelling Safety', icon: 'navigate-outline' },
    { key: 'Threat Support', label: 'Threat Support', icon: 'shield-outline' },
    { key: 'Senior Citizen', label: 'Senior Citizen', icon: 'heart-outline' },
    { key: 'Locked House', label: 'Locked House', icon: 'home-outline' },
    { key: 'ACTIVE', label: 'Active Patrols', icon: 'radio-outline' },
  ];

  const handleSelectCase = (caseItem) => {
    setSelectedCase(caseItem);
    Animated.spring(bottomSheetAnim, {
      toValue: 0,
      useNativeDriver: true,
      friction: 8,
      tension: 50,
    }).start();
  };

  // Deep-link handler from Emergency SOS Hub, Locked Home, and Senior Citizen Registries
  useEffect(() => {
    if (route?.params?.focusSOS && route?.params?.sosItem) {
      const sos = route.params.sosItem;
      const customSOSCase = {
        id: sos.id,
        caseNo: sos.sosId,
        title: `CRITICAL SOS: ${sos.citizenName}`,
        category: 'Emergency SOS',
        categoryColor: '#DC2626',
        status: sos.status,
        priority: 'CRITICAL',
        timeAgo: 'Live Distress Beacon',
        locationName: sos.address.split(',')[0],
        address: `${sos.address} (Landmark: ${sos.landmark || 'Identified'})`,
        officer: sos.assignedOfficers?.[0]?.name || 'Coimbatore Fast Response Patrol',
        phone: sos.citizenPhone,
        emergencyPhone: sos.emergencyContact?.phone,
        emergencyName: sos.emergencyContact?.name,
        reportedBy: `Citizen App Panic Signal (${sos.bloodGroup})`,
        desc: `Live GPS: ${parseFloat(sos.latitude || 11.002).toFixed(5)}° N, ${parseFloat(sos.longitude || 76.965).toFixed(5)}° E (${sos.accuracy}). Emergency Contact: ${sos.emergencyContact?.name} (${sos.emergencyContact?.relation}).`,
        latitude: parseFloat(sos.latitude) || 11.002,
        longitude: parseFloat(sos.longitude) || 76.965,
        mapX: 48,
        mapY: 52,
        icon: 'warning',
        isEmergencySOS: true,
        sosData: sos,
      };
      setSosCaseItem(customSOSCase);
      handleSelectCase(customSOSCase);
      setMapMode('REAL');

      // Smooth pan to citizen GPS coordinate
      setTimeout(() => {
        horizontalScrollRef.current?.scrollTo({ x: (MAP_WIDTH * 0.48) - (width / 2), animated: true });
        verticalScrollRef.current?.scrollTo({ y: (MAP_HEIGHT * 0.52) - (height / 3), animated: true });
      }, 350);
    } else if (route?.params?.caseItem) {
      const c = route.params.caseItem;
      setSosCaseItem(c);
      handleSelectCase(c);
      if (isValidCoordinate(c.latitude, c.longitude)) {
        setMapMode('REAL');
      }

      const targetX = c.mapX || 42;
      const targetY = c.mapY || 48;
      setTimeout(() => {
        horizontalScrollRef.current?.scrollTo({ x: (MAP_WIDTH * (targetX / 100)) - (width / 2), animated: true });
        verticalScrollRef.current?.scrollTo({ y: (MAP_HEIGHT * (targetY / 100)) - (height / 3), animated: true });
      }, 350);
    }
  }, [route?.params]);

  const handleCloseBottomSheet = () => {
    Animated.timing(bottomSheetAnim, {
      toValue: 320,
      duration: 220,
      useNativeDriver: true,
    }).start(() => setSelectedCase(null));
  };

  const handleRecenter = () => {
    horizontalScrollRef.current?.scrollTo({ x: (MAP_WIDTH - width) / 2, animated: true });
    verticalScrollRef.current?.scrollTo({ y: (MAP_HEIGHT - height) / 3, animated: true });
    Alert.alert('GPS Calibrated', `Centered on ${COIMBATORE_HQ.name} (11.0016° N, 76.9625° E)`);
  };

  const handleDispatch = (caseItem) => {
    Alert.alert(
      'Dispatch Confirmation',
      `Dispatch nearest available patrol unit to ${caseItem.locationName} for ${caseItem.caseNo}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm Dispatch', 
          onPress: () => {
            Alert.alert('Unit Dispatched', `${caseItem.officer} has received real-time route instructions.`);
          }
        },
      ]
    );
  };

  const toggleMapMode = () => {
    if (mapMode === 'REAL') setMapMode('SATELLITE');
    else if (mapMode === 'SATELLITE') setMapMode('TACTICAL');
    else if (mapMode === 'TACTICAL') setMapMode('STANDARD');
    else setMapMode('REAL');
  };

  // Map background themes
  const getMapBackgroundColor = () => {
    switch (mapMode) {
      case 'SATELLITE': return '#202C26'; // Dark satellite terrain green/charcoal
      case 'TACTICAL': return '#0B132B'; // Navy blue dark tactical
      default: return '#E5E9F0'; // Light standard map
    }
  };

  const getGridColor = () => {
    switch (mapMode) {
      case 'SATELLITE': return 'rgba(255,255,255,0.06)';
      case 'TACTICAL': return 'rgba(59,130,246,0.12)';
      default: return 'rgba(0,0,0,0.05)';
    }
  };

  const getRoadColor = () => {
    switch (mapMode) {
      case 'SATELLITE': return '#4A5568';
      case 'TACTICAL': return '#1E3A8A';
      default: return '#CBD5E1';
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBackground }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>

        {/* Top Floating Search & Filter Bar (Google Maps Style) */}
        <View style={styles.topSearchWrapper}>
          <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <TouchableOpacity 
              onPress={() => navigation.goBack()} 
              style={styles.searchBackBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
            </TouchableOpacity>

            <TextInput
              style={[styles.searchInput, { color: colors.textDark }]}
              placeholder="Search cases, beats, or areas (RS Puram...)"
              placeholderTextColor={colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />

            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.searchClearBtn}>
                <Ionicons name="close-circle" size={18} color={colors.textLight} />
              </TouchableOpacity>
            ) : (
              <View style={styles.searchBadge}>
                <Text style={styles.searchBadgeText}>{cases.length}</Text>
              </View>
            )}

            <TouchableOpacity 
              style={styles.searchProfileBtn}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Filter Pills Row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {filterTabs.map((tab) => {
              const isSelected = selectedFilter === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.filterChip, isSelected && styles.filterChipActive]}
                  onPress={() => setSelectedFilter(tab.key)}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name={tab.icon} 
                    size={14} 
                    color={isSelected ? '#FFFFFF' : colors.primary} 
                  />
                  <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Interactive Map Canvas */}
        {mapMode === 'REAL' ? (
          <View style={{ flex: 1 }}>
            <RealInteractiveMap
              latitude={selectedCase?.latitude || selectedCase?.lat || (cases[0]?.latitude) || COIMBATORE_HQ.lat}
              longitude={selectedCase?.longitude || selectedCase?.lng || (cases[0]?.longitude) || COIMBATORE_HQ.lng}
              address={selectedCase?.address || (cases[0]?.address) || `${COIMBATORE_HQ.name}, ${COIMBATORE_HQ.area}`}
              title={selectedCase?.title || (cases[0]?.title) || 'Coimbatore Police Command Area'}
              caseNo={selectedCase?.caseNo || (cases[0]?.caseNo) || ''}
              category={selectedCase?.category || (cases[0]?.category) || 'Police Surveillance'}
              status={selectedCase?.status || (cases[0]?.status) || 'ACTIVE'}
              categoryColor={selectedCase?.categoryColor || (cases[0]?.categoryColor) || '#2563EB'}
              height={height - 145}
              showExternalLink={true}
            />
          </View>
        ) : (
          <ScrollView
            ref={verticalScrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1 }}
            bounces={false}
          >
            <ScrollView
              ref={horizontalScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              bounces={false}
              contentContainerStyle={{ width: MAP_WIDTH, height: MAP_HEIGHT }}
            >
              <TouchableWithoutFeedback onPress={() => { handleCloseBottomSheet(); Keyboard.dismiss(); }}>
                <View style={[styles.mapSurface, { backgroundColor: getMapBackgroundColor() }]}>

                  {/* Tactical / Satellite Grid Lines */}
                  <View style={styles.mapGridOverlay}>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <View 
                        key={`grid-h-${i}`} 
                        style={[styles.gridLineH, { top: (MAP_HEIGHT / 12) * i, borderColor: getGridColor() }]} 
                      />
                    ))}
                    {Array.from({ length: 12 }).map((_, i) => (
                      <View 
                        key={`grid-v-${i}`} 
                        style={[styles.gridLineV, { left: (MAP_WIDTH / 12) * i, borderColor: getGridColor() }]} 
                      />
                    ))}
                  </View>

                  {/* Major Coimbatore Highway Arterials (Simulated Roads) */}
                  {/* Avinashi Road (NH-544) */}
                  <View style={[styles.roadLine, { top: '44%', left: 0, right: 0, height: 4, backgroundColor: getRoadColor(), transform: [{ rotate: '-8deg' }] }]} />
                  {/* Mettupalayam Road (NH-67) */}
                  <View style={[styles.roadLine, { top: 0, bottom: 0, left: '38%', width: 4, backgroundColor: getRoadColor(), transform: [{ rotate: '4deg' }] }]} />
                  {/* Trichy Road */}
                  <View style={[styles.roadLine, { top: '56%', left: '20%', right: 0, height: 3, backgroundColor: getRoadColor(), transform: [{ rotate: '12deg' }] }]} />
                  {/* Pollachi Road */}
                  <View style={[styles.roadLine, { top: '50%', bottom: 0, left: '46%', width: 3, backgroundColor: getRoadColor(), transform: [{ rotate: '-6deg' }] }]} />

                  {/* Coimbatore Landmark Labels */}
                  <View style={[styles.landmarkLabelBox, { top: '15%', left: '34%' }]}>
                    <Text style={styles.landmarkText}>Periyanaickenpalayam</Text>
                    <Text style={styles.landmarkTamil}>பெரியநாயக்கன்பாளையம்</Text>
                  </View>

                  <View style={[styles.landmarkLabelBox, { top: '26%', left: '66%' }]}>
                    <Text style={styles.landmarkText}>Kalapatti / Airport</Text>
                    <Text style={styles.landmarkTamil}>காளப்பட்டி</Text>
                  </View>

                  <View style={[styles.landmarkLabelBox, { top: '34%', left: '28%' }]}>
                    <Text style={styles.landmarkText}>Saibaba Colony</Text>
                    <Text style={styles.landmarkTamil}>சாயிபாபா காலனி</Text>
                  </View>

                  <View style={[styles.landmarkLabelBox, { top: '40%', left: '60%' }]}>
                    <Text style={styles.landmarkText}>Peelamedu (PSG)</Text>
                    <Text style={styles.landmarkTamil}>பீளமேடு</Text>
                  </View>

                  <View style={[styles.landmarkLabelBox, { top: '44%', left: '46%' }]}>
                    <Text style={styles.landmarkText}>Gandhipuram Central</Text>
                    <Text style={styles.landmarkTamil}>காந்திபுரம்</Text>
                  </View>

                  <View style={[styles.landmarkLabelBox, { top: '50%', left: '30%' }]}>
                    <Text style={styles.landmarkText}>RS Puram West</Text>
                    <Text style={styles.landmarkTamil}>ஆர்.எஸ். புரம்</Text>
                  </View>

                  <View style={[styles.landmarkLabelBox, { top: '64%', left: '40%' }]}>
                    <Text style={styles.landmarkText}>Ukkadam Lake</Text>
                    <Text style={styles.landmarkTamil}>உக்கடம்</Text>
                  </View>

                  <View style={[styles.landmarkLabelBox, { top: '74%', left: '26%' }]}>
                    <Text style={styles.landmarkText}>Kuniyamuthur</Text>
                    <Text style={styles.landmarkTamil}>குனியமுத்தூர்</Text>
                  </View>

                  {/* Coimbatore Police Headquarters Central Marker */}
                  <View style={[styles.hqMarker, { top: '48%', left: '45%' }]}>
                    <View style={styles.hqRadarRing} />
                    <View style={styles.hqIconBox}>
                      <Ionicons name="shield" size={14} color="#FFFFFF" />
                    </View>
                    <View style={styles.hqCallout}>
                      <Text style={styles.hqCalloutText}>CBE POLICE HQ</Text>
                    </View>
                  </View>

                  {/* Case Incident Markers (Pins) */}
                  {cases.map((item) => {
                    const isSelected = selectedCase?.id === item.id;
                    const isCritical = item.priority === 'CRITICAL';
                    const isPending = item.status === 'UNDER_REVIEW' || item.status === 'PENDING';

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.caseMarkerWrapper,
                          {
                            top: `${item.mapY}%`,
                            left: `${item.mapX}%`,
                            zIndex: isSelected ? 99 : isCritical ? 50 : 10,
                          },
                        ]}
                        onPress={() => handleSelectCase(item)}
                        activeOpacity={0.8}
                      >
                        {isCritical && <View style={styles.criticalRadarRing} />}

                        <View 
                          style={[
                            styles.caseMarkerPin, 
                            { backgroundColor: item.categoryColor || '#2563EB' },
                            isSelected && styles.caseMarkerSelected,
                          ]}
                        >
                          <Ionicons 
                            name={item.icon || 'shield-half'} 
                            size={14} 
                            color="#FFFFFF" 
                          />
                        </View>

                        <View style={[styles.caseCallout, isSelected && styles.caseCalloutSelected]}>
                          <Text style={styles.caseCalloutText} numberOfLines={1}>
                            {item.caseNo ? item.caseNo.split('-').slice(-2).join('-') : item.title}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}

                </View>
              </TouchableWithoutFeedback>
            </ScrollView>
          </ScrollView>
        )}

        {/* Floating Right Map Controls (Google Maps Style) */}
        <View style={styles.floatingControls}>
          {/* Map Layer Switcher */}
          <TouchableOpacity 
            style={styles.floatingBtn}
            onPress={toggleMapMode}
            activeOpacity={0.8}
          >
            <Ionicons name="layers" size={20} color={colors.primary} />
            <Text style={styles.modeText}>
              {mapMode === 'REAL' ? 'LIVE' : mapMode === 'SATELLITE' ? 'SAT' : mapMode === 'TACTICAL' ? 'TAC' : 'MAP'}
            </Text>
          </TouchableOpacity>

          {/* Recenter GPS */}
          <TouchableOpacity 
            style={[styles.floatingBtn, { marginTop: 10 }]}
            onPress={handleRecenter}
            activeOpacity={0.8}
          >
            <Ionicons name="locate" size={22} color="#2563EB" />
          </TouchableOpacity>

          {/* Compass / North */}
          <View style={[styles.floatingBtn, { marginTop: 10, paddingVertical: 4 }]}>
            <Ionicons name="navigate" size={16} color="#DC2626" style={{ transform: [{ rotate: '45deg' }] }} />
            <Text style={{ fontSize: 8, fontWeight: '800', color: colors.primary }}>N</Text>
          </View>
        </View>

        {/* Case Detail Bottom Sheet (Google Maps "Local Vibe" Card Style) */}
        {selectedCase && (
          <Animated.View 
            style={[
              styles.bottomSheet, 
              { transform: [{ translateY: bottomSheetAnim }] }
            ]}
          >
            {/* Grabber Handle */}
            <View style={styles.sheetHandleContainer}>
              <View style={styles.sheetHandle} />
            </View>

            {/* Header: Case ID, Status, & Close */}
            <View style={styles.sheetHeader}>
              <View style={styles.sheetHeaderLeft}>
                <View style={[styles.categoryBadge, { backgroundColor: selectedCase.categoryColor + '20' }]}>
                  <Text style={[styles.categoryBadgeText, { color: selectedCase.categoryColor }]}>
                    {selectedCase.category}
                  </Text>
                </View>
                <Text style={styles.sheetCaseNo}>{selectedCase.caseNo}</Text>
              </View>

              <View style={styles.sheetHeaderRight}>
                <View 
                  style={[
                    styles.statusPill, 
                    selectedCase.status === 'ACTIVE' ? styles.statusActive : styles.statusReview
                  ]}
                >
                  <View 
                    style={[
                      styles.statusDot, 
                      { backgroundColor: selectedCase.status === 'ACTIVE' ? '#EF4444' : '#F59E0B' }
                    ]} 
                  />
                  <Text 
                    style={[
                      styles.statusPillText, 
                      { color: selectedCase.status === 'ACTIVE' ? '#DC2626' : '#B45309' }
                    ]}
                  >
                    {selectedCase.status}
                  </Text>
                </View>

                <TouchableOpacity onPress={handleCloseBottomSheet} style={styles.sheetCloseBtn}>
                  <Ionicons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Title & Location */}
            <Text style={styles.sheetTitle}>{selectedCase.title}</Text>
            
            <View style={styles.sheetLocationRow}>
              <Ionicons name="location" size={16} color={colors.primary} />
              <Text style={styles.sheetAddressText} numberOfLines={2}>
                {selectedCase.address}
              </Text>
            </View>

            <View style={styles.sheetMetaRow}>
              <View style={styles.sheetMetaItem}>
                <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                <Text style={styles.sheetMetaText}>{selectedCase.timeAgo}</Text>
              </View>
              <View style={styles.sheetMetaItem}>
                <Ionicons name="person-outline" size={14} color={colors.textMuted} />
                <Text style={styles.sheetMetaText}>{selectedCase.officer.split('(')[0]}</Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.sheetActionsRow}>
              {selectedCase.isEmergencySOS ? (
                <>
                  <TouchableOpacity 
                    style={[styles.sheetDispatchBtn, { backgroundColor: '#DC2626' }]}
                    onPress={() => navigation.navigate('EmergencySOS', { sosId: selectedCase.id })}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="shield" size={16} color="#FFFFFF" />
                    <Text style={styles.sheetDispatchBtnText}>SOS Command Hub</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.sheetCallBtn, { backgroundColor: '#059669' }]}
                    onPress={() => {
                      if (selectedCase.phone) {
                        Linking.openURL(`tel:${selectedCase.phone.replace(/[^0-9+]/g, '')}`);
                      } else {
                        Alert.alert('Calling Citizen', `Connecting to ${selectedCase.phone}`);
                      }
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="call" size={16} color="#FFFFFF" />
                    <Text style={[styles.sheetCallBtnText, { color: '#FFFFFF' }]}>Call Citizen</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity 
                    style={styles.sheetDispatchBtn}
                    onPress={() => handleDispatch(selectedCase)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="radio" size={16} color="#FFFFFF" />
                    <Text style={styles.sheetDispatchBtnText}>Dispatch Patrol Unit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.sheetCallBtn, { backgroundColor: '#1D4ED8', borderColor: '#3B82F6' }]}
                    onPress={() => setMapMode('REAL')}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="map" size={16} color="#FFFFFF" />
                    <Text style={[styles.sheetCallBtnText, { color: '#FFFFFF' }]}>Live Map</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.sheetCallBtn}
                    onPress={() => Alert.alert('Officer Contact', `Calling ${selectedCase.officer}\nHotline: ${selectedCase.phone}`)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="call" size={16} color={colors.primary} />
                    <Text style={styles.sheetCallBtnText}>Call</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </Animated.View>
        )}

        {/* Bottom Tab Bar */}
        <View style={[styles.bottomTabBar, { backgroundColor: colors.bottomBarBackground, borderTopColor: colors.border }]}>
          <TouchableOpacity 
            style={styles.tabItem} 
            onPress={() => navigation.navigate('AdminDashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="shield-checkmark-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Monitor</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.tabItem} 
            onPress={() => navigation.navigate('Services')}
            activeOpacity={0.7}
          >
            <Ionicons name="layers-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Services</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.tabItem}
            activeOpacity={1}
          >
            <Ionicons name="location" size={24} color={colors.textPrimary} />
            <Text style={[styles.tabLabel, { color: colors.textPrimary, fontWeight: '700' }]}>Location</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.tabItem} 
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Profile</Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#F4F6FB',
  },
  topSearchWrapper: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight + 8 : 10,
    left: 12,
    right: 12,
    zIndex: 10,
  },
  searchBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchBackBtn: {
    padding: 6,
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.textDark,
    fontWeight: '500',
  },
  searchClearBtn: {
    padding: 4,
    marginRight: 6,
  },
  searchBadge: {
    backgroundColor: '#EEF2F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 8,
  },
  searchBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  searchProfileBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingBottom: 4,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  mapSurface: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  mapGridOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderLeftWidth: 1,
  },
  roadLine: {
    position: 'absolute',
    borderRadius: 2,
  },
  landmarkLabelBox: {
    position: 'absolute',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  landmarkText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  landmarkTamil: {
    fontSize: 8,
    color: '#E2E8F0',
    fontWeight: '500',
  },
  hqMarker: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 5,
  },
  hqRadarRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(37, 99, 235, 0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(37, 99, 235, 0.4)',
    top: -16,
    left: -16,
  },
  hqIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 4,
  },
  hqCallout: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 3,
  },
  hqCalloutText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  markerContainer: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 8,
  },
  markerContainerSelected: {
    zIndex: 20,
    transform: [{ scale: 1.15 }],
  },
  pulseRing: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    top: -6,
    left: -6,
    opacity: 0.7,
  },
  markerBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  markerBubbleSelected: {
    borderColor: '#FEF08A',
    borderWidth: 3,
  },
  markerArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  markerTag: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  markerTagSelected: {
    backgroundColor: colors.primary,
  },
  markerTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  floatingControls: {
    position: 'absolute',
    right: 14,
    top: Platform.OS === 'android' ? StatusBar.currentHeight + 115 : 120,
    zIndex: 10,
    alignItems: 'center',
  },
  floatingBtn: {
    backgroundColor: '#FFFFFF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modeText: {
    fontSize: 8,
    fontWeight: '800',
    color: colors.primary,
    marginTop: 1,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 80,
    left: 12,
    right: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    paddingTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    zIndex: 15,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  sheetHandleContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sheetHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  sheetCaseNo: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textDark,
  },
  sheetHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  statusActive: {
    backgroundColor: '#FEE2E2',
  },
  statusReview: {
    backgroundColor: '#FEF3C7',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  sheetCloseBtn: {
    padding: 2,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 6,
  },
  sheetLocationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 10,
  },
  sheetAddressText: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  sheetMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 14,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sheetMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sheetMetaText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  sheetActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sheetDispatchBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  sheetDispatchBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  sheetCallBtn: {
    backgroundColor: '#EEF2F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sheetCallBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  bottomTabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 75,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
    zIndex: 20,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 4,
  },
});

export default LocationMapScreen;
