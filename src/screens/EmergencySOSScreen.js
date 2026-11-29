import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar,
  Alert,
  Linking,
  Modal,
  Image,
  Animated,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';
import RealInteractiveMap from '../components/RealInteractiveMap';
import {
  subscribeToSOSUpdates,
  notifyAssignedOfficers,
  recordOfficerArrival,
  triggerEscalationAlert,
  updateSOSStatus,
  triggerSimulatedSOS,
  getElapsedTime,
  isSLABreached,
} from '../services/sosService';

const { width } = Dimensions.get('window');

const EmergencySOSScreen = ({ navigation, route }) => {
  const { colors, isDarkMode } = useTheme();

  const [incidents, setIncidents] = useState([]);
  const [selectedSOSId, setSelectedSOSId] = useState(route?.params?.sosId || null);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [resolveModalVisible, setResolveModalVisible] = useState(false);
  const [resolutionRemarks, setResolutionRemarks] = useState('');
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
  const [, setTick] = useState(0); // For 1-second live ticker re-render

  // Blinking emergency alert animation
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation loop for emergency badge (JS driver for cross-platform stability)
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 600,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Subscribe to live SOS updates
    const unsubscribe = subscribeToSOSUpdates((updatedList) => {
      setIncidents(updatedList);
      if (!selectedSOSId && updatedList.length > 0) {
        setSelectedSOSId(updatedList[0].id);
      }
    });

    // 1-second interval for live elapsed clock
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  // Update selected if route params change
  useEffect(() => {
    if (route?.params?.sosId) {
      setSelectedSOSId(route?.params?.sosId);
    }
  }, [route?.params?.sosId]);

  // Current selected incident
  const currentIncident = incidents.find(i => i.id === selectedSOSId) || incidents[0];

  // Elapsed time calculation
  const elapsed = currentIncident ? getElapsedTime(currentIncident.timestamp) : { formatted: '00m 00s', minutes: 0 };
  const slaBreached = currentIncident ? isSLABreached(currentIncident) : false;

  // 1-Click Native Direct Dial to Citizen (ACTION_DIAL)
  const handleDialCitizen = () => {
    if (!currentIncident?.citizenPhone) return;
    const cleanPhone = currentIncident.citizenPhone.replace(/[^0-9+]/g, '');
    const url = `tel:${cleanPhone}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert('Native Dialing Protocol', `Dialing Citizen ${currentIncident.citizenName} at ${currentIncident.citizenPhone}`);
        }
      })
      .catch(() => {
        Alert.alert('Direct Dial', `Initiating call to ${currentIncident.citizenPhone}`);
      });
  };

  // 1-Click Dial to Emergency Contact Person
  const handleDialEmergencyContact = () => {
    if (!currentIncident?.emergencyContact?.phone) return;
    const cleanPhone = currentIncident.emergencyContact.phone.replace(/[^0-9+]/g, '');
    const url = `tel:${cleanPhone}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert(
            'Dialing Emergency Contact',
            `Connecting to ${currentIncident.emergencyContact.name} (${currentIncident.emergencyContact.relation})\nPhone: ${currentIncident.emergencyContact.phone}`
          );
        }
      })
      .catch(() => {
        Alert.alert('Direct Dial', `Initiating call to ${currentIncident.emergencyContact.phone}`);
      });
  };

  // Send Notification to Assigned Police Officers
  const handleNotifyOfficers = async () => {
    if (!currentIncident) return;
    try {
      const res = await notifyAssignedOfficers(currentIncident.id);
      Alert.alert(
        'Officer Notification Transmitted',
        `High-priority SOS notification broadcasted to ${currentIncident.assignedOfficers.length} assigned officer terminal(s).\nStatus updated to Patrol Dispatched.`
      );
    } catch (e) {
      Alert.alert('Notification Error', e.message);
    }
  };

  // Simulate Officer Arrival Check-in (with Photo Proof)
  const handleSimulateArrival = async () => {
    if (!currentIncident) return;
    const samplePhotos = [
      'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&q=80',
      'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=600&q=80',
    ];
    const randomPhoto = samplePhotos[Math.floor(Math.random() * samplePhotos.length)];
    try {
      await recordOfficerArrival(
        currentIncident.id,
        currentIncident.assignedOfficers[0]?.id,
        randomPhoto,
        'Physical arrival confirmed on-scene. Citizen contacted and secured.'
      );
      Alert.alert(
        'Officer Arrival Confirmed',
        'Officer submitted arrival verification with geotagged photo proof. 15-minute SLA clock cleared!'
      );
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Trigger Escalated Alert to Assigned Officers and Nearby Police Station Officers
  const handleTriggerEscalation = () => {
    if (!currentIncident) return;
    const stations = currentIncident.nearbyStations.map(s => `• ${s.name} (${s.distance})`).join('\n');
    Alert.alert(
      '🚨 Trigger Escalated Siren Alert?',
      `The 15-minute arrival SLA has been breached without officer check-in.\n\nThis will send an emergency broadcast to all assigned officers AND the following nearby police stations:\n\n${stations}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'BROADCAST ALERT NOW',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await triggerEscalationAlert(currentIncident.id);
              Alert.alert(
                '🚨 Escalation Siren Broadcasted!',
                `Emergency alert transmitted to:\n- Assigned Police Officers\n- ${currentIncident.nearbyStations.length} Nearby Police Stations\n\nAll control rooms alerted for immediate perimeter response.`
              );
            } catch (e) {
              Alert.alert('Error', e.message);
            }
          },
        },
      ]
    );
  };

  // Open Status Change Dialog
  const handleStatusChangeRequest = (status) => {
    if (status === 'RESOLVED' || status === 'FALSE_ALARM') {
      setPendingStatusChange(status);
      setResolutionRemarks('');
      setResolveModalVisible(true);
    } else {
      updateSOSStatus(currentIncident.id, status);
      Alert.alert('Status Updated', `Case ${currentIncident.sosId} status changed to ${status}.`);
    }
  };

  // Confirm Status Change with remarks
  const handleConfirmResolution = async () => {
    if (!pendingStatusChange || !currentIncident) return;
    await updateSOSStatus(currentIncident.id, pendingStatusChange, resolutionRemarks || 'Resolved via Command Hub.');
    setResolveModalVisible(false);
    Alert.alert('Case Updated', `${currentIncident.sosId} marked as ${pendingStatusChange}.`);
  };

  // Deep-Link to Tactical Map
  const handleLocateOnMap = () => {
    if (!currentIncident) return;
    navigation.navigate('LocationMap', {
      focusSOS: true,
      sosItem: currentIncident,
      caseNo: currentIncident.sosId,
    });
  };

  // Trigger Simulated Incoming SOS
  const handleSimulateIncomingSOS = async () => {
    try {
      const res = await triggerSimulatedSOS();
      if (res?.data) {
        setSelectedSOSId(String(res.data.id));
        Alert.alert('Incoming SOS Broadcasted!', `Citizen panic signal received: ${res.data.sos_id}\nBlinking alert indicator activated.`);
      }
    } catch (e) {
      Alert.alert('Simulation Error', e.message);
    }
  };

  if (!currentIncident) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBackground }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={[styles.container, styles.emptyContainer, { backgroundColor: colors.background }]}>
          <Ionicons name="shield-checkmark" size={60} color="#10B981" />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Active Emergency SOS Incidents</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            All citizen distress channels are quiet and operating normally.
          </Text>
          <TouchableOpacity style={styles.simulateBtn} onPress={handleSimulateIncomingSOS}>
            <Ionicons name="warning-outline" size={18} color="#FFFFFF" />
            <Text style={styles.simulateBtnText}>Simulate Citizen SOS</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Get status color styling
  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return { bg: '#FEE2E2', text: '#DC2626', border: '#F87171' };
      case 'PATROL_DISPATCHED': return { bg: '#EFF6FF', text: '#2563EB', border: '#93C5FD' };
      case 'RESOLVED': return { bg: '#ECFDF5', text: '#059669', border: '#6EE7B7' };
      case 'FALSE_ALARM': return { bg: '#F3F4F6', text: '#4B5563', border: '#D1D5DB' };
      default: return { bg: '#FEF3C7', text: '#D97706', border: '#FCD34D' };
    }
  };

  const statusStyle = getStatusColor(currentIncident.status);
  const anyOfficerArrived = currentIncident.assignedOfficers?.some(o => o.hasArrived);
  const arrivedOfficer = currentIncident.assignedOfficers?.find(o => o.hasArrived);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBackground }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>

        {/* Top Header */}
        <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={[styles.headerBtn, { backgroundColor: colors.iconBoxBackground }]}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <LogoSvg width={30} height={30} />
            <View style={styles.headerTitleContainer}>
              <View style={styles.titleRow}>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>SOS COMMAND HUB</Text>
                <Animated.View style={[styles.liveBlinker, { opacity: pulseAnim }]} />
              </View>
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
                CITIZEN APP DISTRESS NETWORK
              </Text>
            </View>
          </View>

          <View style={{ width: 38 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Multiple SOS Case Switcher Bar */}
          {incidents.length > 0 && (
            <View style={styles.selectorWrapper}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
                {incidents.map((item) => {
                  const isSelected = item.id === currentIncident.id;
                  const itemBreached = isSLABreached(item);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.sosPill,
                        { backgroundColor: isSelected ? colors.primary : (isDarkMode ? colors.cardBackground : '#FFFFFF'), borderColor: colors.border },
                        itemBreached && styles.sosPillBreached,
                      ]}
                      onPress={() => setSelectedSOSId(item.id)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.sosPillDot, { backgroundColor: itemBreached ? '#DC2626' : (item.status === 'ACTIVE' ? '#EF4444' : '#10B981') }]} />
                      <Text style={[styles.sosPillText, { color: isSelected ? '#FFFFFF' : colors.textPrimary }]}>
                        {item.sosId}
                      </Text>
                      {itemBreached && (
                        <View style={styles.pillAlertBadge}>
                          <Text style={styles.pillAlertText}>!15m</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* 15-Minute SLA Breach Escalation Alert Banner */}
          {slaBreached && (
            <View style={[styles.slaBreachCard, { borderColor: '#DC2626' }]}>
              <View style={styles.slaTopRow}>
                <View style={styles.slaBadge}>
                  <Ionicons name="warning" size={18} color="#FFFFFF" />
                  <Text style={styles.slaBadgeText}>15-MINUTE SLA BREACHED</Text>
                </View>
                <Text style={styles.slaTimerText}>{elapsed.formatted} NO ARRIVAL</Text>
              </View>

              <Text style={styles.slaDesc}>
                Mandatory 15-minute response SLA has passed without physical arrival photo check-in from assigned police officers. Immediate departmental escalation required.
              </Text>

              {currentIncident.escalationTriggered ? (
                <View style={styles.escalationActiveBox}>
                  <Ionicons name="checkmark-circle" size={16} color="#DC2626" />
                  <Text style={styles.escalationActiveText}>
                    Escalated siren alert transmitted to {currentIncident.nearbyStations.length} nearby police stations & assigned units.
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.escalateBtn}
                  onPress={handleTriggerEscalation}
                  activeOpacity={0.8}
                >
                  <Ionicons name="megaphone" size={18} color="#FFFFFF" />
                  <Text style={styles.escalateBtnText}>TRIGGER ESCALATED ALERT TO NEARBY STATIONS</Text>
                </TouchableOpacity>
              )}

              {/* Nearby Stations List */}
              <View style={styles.nearbyStationsBox}>
                <Text style={styles.nearbyHeaderTitle}>Nearby Police Stations Ready for Alert:</Text>
                {currentIncident.nearbyStations.map((station, idx) => (
                  <View key={idx} style={styles.stationRow}>
                    <Ionicons name="business-outline" size={14} color="#7F1D1D" />
                    <Text style={styles.stationNameText}>{station.name}</Text>
                    <Text style={styles.stationDistText}>({station.distance})</Text>
                    <Text style={styles.stationDutyText}>• {station.officersOnDuty} On Duty</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Incident Telemetry Card */}
          <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            
            {/* Header: Citizen Code & Elapsed Time */}
            <View style={styles.telemetryHeader}>
              <View>
                <View style={styles.sosCodeBadge}>
                  <Text style={styles.sosCodeText}>{currentIncident.sosId}</Text>
                </View>
                <Text style={[styles.cardHeaderSub, { color: colors.textMuted }]}>
                  CITIZEN APP SOS TELEMETRY
                </Text>
              </View>

              <View style={styles.elapsedBox}>
                <Text style={[styles.elapsedLabel, { color: colors.textMuted }]}>TIME ELAPSED</Text>
                <Text style={[
                  styles.elapsedValue, 
                  { color: slaBreached ? '#DC2626' : (elapsed.minutes >= 5 ? '#D97706' : '#059669') }
                ]}>
                  {elapsed.formatted}
                </Text>
              </View>
            </View>

            <View style={[styles.cardDivider, { backgroundColor: colors.border }]} />

            {/* Citizen Bio Row */}
            <View style={styles.citizenProfileRow}>
              <View style={styles.citizenAvatar}>
                {currentIncident.photoUrl ? (
                  <Image source={{ uri: currentIncident.photoUrl }} style={styles.avatarImg} />
                ) : (
                  <Ionicons name="person" size={28} color="#FFFFFF" />
                )}
              </View>

              <View style={styles.citizenInfoContainer}>
                <View style={styles.nameRow}>
                  <Text style={[styles.citizenName, { color: colors.textPrimary }]}>
                    {currentIncident.citizenName}
                  </Text>
                  <View style={styles.bloodBadge}>
                    <Ionicons name="water" size={12} color="#DC2626" />
                    <Text style={styles.bloodBadgeText}>{currentIncident.bloodGroup}</Text>
                  </View>
                </View>
                <Text style={[styles.citizenPhone, { color: colors.textMuted }]}>
                  Registered Mobile: {currentIncident.citizenPhone}
                </Text>
              </View>
            </View>

            {/* GPS Telemetry Grid */}
            <View style={[styles.gpsBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
              <View style={styles.gpsRow}>
                <Ionicons name="navigate" size={16} color={colors.primary} />
                <Text style={[styles.gpsLabel, { color: colors.textPrimary }]}>
                  GPS: {currentIncident.latitude.toFixed(5)}° N, {currentIncident.longitude.toFixed(5)}° E
                </Text>
                <View style={styles.accuracyBadge}>
                  <Text style={styles.accuracyText}>{currentIncident.accuracy}</Text>
                </View>
              </View>

              <View style={styles.addressRow}>
                <Ionicons name="location-outline" size={16} color={colors.textMuted} />
                <Text style={[styles.addressText, { color: colors.textDark }]}>
                  {currentIncident.address}
                </Text>
              </View>

              {currentIncident.landmark ? (
                <View style={styles.landmarkRow}>
                  <Ionicons name="flag-outline" size={14} color="#D97706" />
                  <Text style={styles.landmarkText}>
                    Landmark: {currentIncident.landmark}
                  </Text>
                </View>
              ) : null}

              {/* Real Interactive Map Pinpointing Citizen SOS Location */}
              <View style={{ marginTop: 12, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
                <RealInteractiveMap
                  latitude={currentIncident.latitude}
                  longitude={currentIncident.longitude}
                  address={currentIncident.address}
                  landmark={currentIncident.landmark}
                  markerTitle={`${currentIncident.citizenName} (SOS)`}
                  markerSnippet={currentIncident.address}
                  height={190}
                  isTactical={true}
                  badgeText="LIVE DISTRESS PIN"
                />
              </View>
            </View>

            {/* Quick Action Protocol Buttons */}
            <Text style={[styles.sectionHeading, { color: colors.textMuted }]}>QUICK ACTION PROTOCOL</Text>
            
            <View style={styles.actionButtonsRow}>
              {/* Native Dial to Citizen */}
              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnCitizen]}
                onPress={handleDialCitizen}
                activeOpacity={0.8}
              >
                <Ionicons name="call" size={18} color="#FFFFFF" />
                <View style={styles.actionBtnTextCol}>
                  <Text style={styles.actionBtnTitle}>Call Citizen</Text>
                  <Text style={styles.actionBtnSub} numberOfLines={1}>{currentIncident.citizenPhone}</Text>
                </View>
              </TouchableOpacity>

              {/* Native Dial to Emergency Contact */}
              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnContact]}
                onPress={handleDialEmergencyContact}
                activeOpacity={0.8}
              >
                <Ionicons name="people" size={18} color="#FFFFFF" />
                <View style={styles.actionBtnTextCol}>
                  <Text style={styles.actionBtnTitle}>Emergency Contact</Text>
                  <Text style={styles.actionBtnSub} numberOfLines={1}>
                    {currentIncident.emergencyContact.name} ({currentIncident.emergencyContact.relation})
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Tactical Map Deep-link Button */}
            <TouchableOpacity
              style={[styles.mapDeepLinkBtn, { backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2FF', borderColor: colors.primary }]}
              onPress={handleLocateOnMap}
              activeOpacity={0.8}
            >
              <Ionicons name="map" size={18} color={colors.primary} />
              <Text style={[styles.mapDeepLinkText, { color: colors.primary }]}>
                Pinpoint Citizen On Live Tactical Map
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.primary} />
            </TouchableOpacity>

          </View>

          {/* Assigned Police Officers & Arrival Verification Card */}
          <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <View style={styles.cardHeaderWithAction}>
              <View>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Assigned Police Officers</Text>
                <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>
                  Direct dispatch terminal & mobile arrival verification
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.notifyOfficersBtn, { backgroundColor: colors.primary }]}
                onPress={handleNotifyOfficers}
                activeOpacity={0.8}
              >
                <Ionicons name="notifications" size={15} color="#FFFFFF" />
                <Text style={styles.notifyOfficersBtnText}>Notify</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.cardDivider, { backgroundColor: colors.border }]} />

            {/* Officer List */}
            {currentIncident.assignedOfficers.map((officer, idx) => (
              <View key={idx} style={[styles.officerCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                <View style={styles.officerTopRow}>
                  <View style={styles.officerAvatar}>
                    <Ionicons name="shield" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.officerDetails}>
                    <Text style={[styles.officerNameText, { color: colors.textPrimary }]}>
                      {officer.name}
                    </Text>
                    <Text style={[styles.officerRankText, { color: colors.textMuted }]}>
                      {officer.rank} • {officer.station}
                    </Text>
                    <Text style={[styles.officerBadgeText, { color: colors.primary }]}>
                      Police ID: {officer.policeId} • {officer.phone}
                    </Text>
                  </View>

                  <View style={[styles.officerStatusBadge, { backgroundColor: officer.hasArrived ? '#ECFDF5' : '#EFF6FF' }]}>
                    <Ionicons 
                      name={officer.hasArrived ? 'checkmark-circle' : 'time-outline'} 
                      size={14} 
                      color={officer.hasArrived ? '#059669' : '#2563EB'} 
                    />
                    <Text style={[styles.officerStatusText, { color: officer.hasArrived ? '#059669' : '#2563EB' }]}>
                      {officer.hasArrived ? 'ARRIVED' : 'NOTIFIED'}
                    </Text>
                  </View>
                </View>

                {/* Arrival Proof Section */}
                {officer.hasArrived && officer.arrivalProofPhoto && (
                  <View style={styles.arrivalProofContainer}>
                    <View style={styles.arrivalProofHeader}>
                      <Ionicons name="camera" size={14} color="#059669" />
                      <Text style={styles.arrivalProofTitle}>Arrival Verified with Photo Proof</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.photoThumbnailBtn}
                      onPress={() => {
                        setSelectedPhoto(officer.arrivalProofPhoto);
                        setPhotoModalVisible(true);
                      }}
                      activeOpacity={0.8}
                    >
                      <Image source={{ uri: officer.arrivalProofPhoto }} style={styles.arrivalThumbImg} />
                      <View style={styles.viewPhotoOverlay}>
                        <Ionicons name="expand" size={14} color="#FFFFFF" />
                        <Text style={styles.viewPhotoText}>View Proof</Text>
                      </View>
                    </TouchableOpacity>
                    {officer.arrivalRemarks && (
                      <Text style={styles.arrivalRemarksText}>
                        "{officer.arrivalRemarks}"
                      </Text>
                    )}
                  </View>
                )}
              </View>
            ))}

            {/* Officer Arrival Simulation Button */}
            {!anyOfficerArrived && (
              <TouchableOpacity
                style={[styles.simulateArrivalBtn, { borderColor: colors.primary }]}
                onPress={handleSimulateArrival}
                activeOpacity={0.8}
              >
                <Ionicons name="camera-outline" size={18} color={colors.primary} />
                <Text style={[styles.simulateArrivalBtnText, { color: colors.primary }]}>
                  Simulate Officer Arrival Photo Check-in
                </Text>
              </TouchableOpacity>
            )}
          </View>



        </ScrollView>

        {/* Modal: Full Photo Proof Preview */}
        <Modal
          visible={photoModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setPhotoModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={[styles.photoModalContent, { backgroundColor: colors.cardBackground }]}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Officer Arrival Photo Proof</Text>
                  <Text style={[styles.modalSubtitle, { color: colors.textMuted }]}>
                    Geotagged & Timestamped Verification
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setPhotoModalVisible(false)} style={styles.modalCloseBtn}>
                  <Ionicons name="close" size={24} color={colors.textDark} />
                </TouchableOpacity>
              </View>

              {selectedPhoto && (
                <Image source={{ uri: selectedPhoto }} style={styles.fullModalImg} resizeMode="cover" />
              )}

              <View style={styles.modalFooter}>
                <View style={styles.modalMetaRow}>
                  <Ionicons name="shield-checkmark" size={16} color="#059669" />
                  <Text style={styles.modalMetaText}>
                    Verified on scene: {arrivedOfficer?.name || 'Assigned Officer'} ({arrivedOfficer?.policeId})
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.modalDoneBtn, { backgroundColor: colors.primary }]}
                  onPress={() => setPhotoModalVisible(false)}
                >
                  <Text style={styles.modalDoneBtnText}>Close Proof</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>



      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleContainer: {
    marginLeft: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  liveBlinker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DC2626',
    marginLeft: 6,
  },
  headerSubtitle: {
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  headerSimulateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerSimulateText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 2,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  selectorWrapper: {
    marginBottom: 12,
  },
  selectorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sosPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  sosPillBreached: {
    borderWidth: 1.5,
    borderColor: '#DC2626',
  },
  sosPillDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  sosPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pillAlertBadge: {
    backgroundColor: '#DC2626',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 6,
  },
  pillAlertText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  slaBreachCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  slaTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  slaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  slaBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 5,
  },
  slaTimerText: {
    color: '#991B1B',
    fontSize: 12,
    fontWeight: '800',
  },
  slaDesc: {
    color: '#7F1D1D',
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 10,
  },
  escalateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#B91C1C',
    paddingVertical: 11,
    borderRadius: 8,
    marginBottom: 10,
  },
  escalateBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
    marginLeft: 8,
    letterSpacing: 0.3,
  },
  escalationActiveBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F87171',
  },
  escalationActiveText: {
    color: '#991B1B',
    fontSize: 11.5,
    fontWeight: '700',
    marginLeft: 8,
    flex: 1,
  },
  nearbyStationsBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 10,
  },
  nearbyHeaderTitle: {
    color: '#7F1D1D',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  stationNameText: {
    color: '#991B1B',
    fontSize: 11.5,
    fontWeight: '700',
    marginLeft: 5,
  },
  stationDistText: {
    color: '#B91C1C',
    fontSize: 11,
    marginLeft: 4,
  },
  stationDutyText: {
    color: '#991B1B',
    fontSize: 11,
    marginLeft: 6,
    fontWeight: '600',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  telemetryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sosCodeBadge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  sosCodeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  cardHeaderSub: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  elapsedBox: {
    alignItems: 'flex-end',
  },
  elapsedLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  elapsedValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  cardDivider: {
    height: 1,
    marginVertical: 12,
  },
  citizenProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  citizenAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: 50,
    height: 50,
  },
  citizenInfoContainer: {
    marginLeft: 12,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  citizenName: {
    fontSize: 17,
    fontWeight: '800',
    marginRight: 8,
  },
  bloodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  bloodBadgeText: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 2,
  },
  citizenPhone: {
    fontSize: 12.5,
    marginTop: 2,
  },
  gpsBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  gpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  gpsLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginLeft: 6,
    flex: 1,
  },
  accuracyBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  accuracyText: {
    color: '#2563EB',
    fontSize: 10.5,
    fontWeight: '700',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 12,
    marginLeft: 6,
    flex: 1,
    lineHeight: 17,
  },
  landmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  landmarkText: {
    color: '#B45309',
    fontSize: 11.5,
    fontWeight: '600',
    marginLeft: 6,
  },
  sectionHeading: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  actionBtnCitizen: {
    backgroundColor: '#059669',
  },
  actionBtnContact: {
    backgroundColor: '#0284C7',
  },
  actionBtnTextCol: {
    marginLeft: 8,
    flex: 1,
  },
  actionBtnTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  actionBtnSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    marginTop: 1,
  },
  mapDeepLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  mapDeepLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
    marginLeft: 8,
  },
  cardHeaderWithAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  cardSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  notifyOfficersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  notifyOfficersBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
    marginLeft: 4,
  },
  officerCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  officerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  officerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  officerDetails: {
    marginLeft: 10,
    flex: 1,
  },
  officerNameText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  officerRankText: {
    fontSize: 11,
  },
  officerBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1,
  },
  officerStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  officerStatusText: {
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 4,
  },
  arrivalProofContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  arrivalProofHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  arrivalProofTitle: {
    color: '#059669',
    fontSize: 11.5,
    fontWeight: '700',
    marginLeft: 5,
  },
  photoThumbnailBtn: {
    width: 120,
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 6,
  },
  arrivalThumbImg: {
    width: '100%',
    height: '100%',
  },
  viewPhotoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewPhotoText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  arrivalRemarksText: {
    fontSize: 11.5,
    color: '#4B5563',
    fontStyle: 'italic',
  },
  simulateArrivalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 6,
  },
  simulateArrivalBtnText: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  lifecycleRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  lifecycleBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  lifecycleBtnActive: {
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
  },
  lifecycleBtnText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  resolutionBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
  },
  resolutionLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 2,
  },
  resolutionText: {
    fontSize: 12,
    lineHeight: 16,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    marginBottom: 20,
  },
  simulateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  simulateBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  photoModalContent: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  fullModalImg: {
    width: '100%',
    height: 240,
    borderRadius: 10,
  },
  modalFooter: {
    marginTop: 12,
  },
  modalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalMetaText: {
    fontSize: 11.5,
    color: '#059669',
    fontWeight: '600',
    marginLeft: 6,
    flex: 1,
  },
  modalDoneBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalDoneBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  resolveModalContent: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
  },
  remarksInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    marginTop: 12,
    marginBottom: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  resolveBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  resolveCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  resolveCancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  resolveSubmitBtn: {
    flex: 1.5,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  resolveSubmitBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});

export default EmergencySOSScreen;
