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
  ActivityIndicator,
  RefreshControl,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';
import { getDashboardStats, getSectorBreakdown, getRecentTimeline } from '../services/dashboardService';
import { subscribeToSOSUpdates, getElapsedTime, isSLABreached } from '../services/sosService';
import { getSafetySupportStats, subscribeToSafetySupportUpdates } from '../services/safetySupportService';
import { getEventPermissionStats, subscribeToEventPermissionUpdates } from '../services/eventPermissionService';
import { getLostPropertyStats, subscribeToLostPropertyUpdates } from '../services/lostPropertyService';
import { getSponsorDonationStats, subscribeToSponsorDonationUpdates } from '../services/donationSponsorService';
import { getIncidentStats, subscribeToIncidentUpdates } from '../services/incidentInformationService';
import { getWomenSafetyStats, subscribeToWomenSafetyUpdates } from '../services/womenSafetyService';
import { getComplaintStats, subscribeToComplaintUpdates } from '../services/complaintService';
import { subscribeToLockedHomeUpdates } from '../services/lockedHomeService';

const { width } = Dimensions.get('window');

const AdminDashboardScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [safetyStats, setSafetyStats] = useState({
    travellingTotal: 0,
    travellingActive: 0,
    travellingAlone: 0,
    threatTotal: 0,
    threatActive: 0,
  });
  const [eventStats, setEventStats] = useState({
    total: 0,
    underReview: 0,
    fieldVerification: 0,
    approved: 0,
    rejected: 0,
  });
  const [lostPropertyStats, setLostPropertyStats] = useState({
    total: 0,
    inCustody: 0,
    claimVerification: 0,
    claimed: 0,
    unclaimed: 0,
  });
  const [sponsorStats, setSponsorStats] = useState({
    total: 0,
    pending: 0,
    underReview: 0,
    accepted: 0,
    assigned: 0,
    completed: 0,
    rejected: 0,
  });
  const [incidentStats, setIncidentStats] = useState({
    total: 0,
    underInquiry: 0,
    inProgress: 0,
    firRegistered: 0,
    resolved: 0,
  });
  const [womenSafetyStats, setWomenSafetyStats] = useState({
    total: 0,
    immediate: 0,
    normal: 0,
    activeAlerts: 0,
    enRouteOrOnScene: 0,
    resolved: 0,
  });
  const [complaintStats, setComplaintStats] = useState({
    total: 0,
    pending: 0,
    underInquiry: 0,
    actionTaken: 0,
    disposed: 0,
    totalRemindersSent: 0,
  });
  const [sectors, setSectors] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sosIncidents, setSosIncidents] = useState([]);
  const [, setTick] = useState(0);
  const [showAllServices, setShowAllServices] = useState(false);

  // Blinking pulse animations for header notification icon
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;

  const loadData = async () => {
    try {
      const [statsData, sectorData, timelineData] = await Promise.all([
        getDashboardStats(),
        getSectorBreakdown(),
        getRecentTimeline(),
      ]);
      setStats(statsData);
      setSectors(sectorData);
      setTimeline(timelineData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    loadData();

    // Pulse animation loop for notification bell (JS driver for 100% Android & Expo Go stability)
    const pulseLoop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.25,
            duration: 650,
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 650,
            useNativeDriver: false,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.35,
            duration: 650,
            useNativeDriver: false,
          }),
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 650,
            useNativeDriver: false,
          }),
        ]),
      ])
    );
    pulseLoop.start();

    // Subscribe to live SOS updates
    const unsubscribeSOS = subscribeToSOSUpdates((list) => {
      setSosIncidents(list);
    });

    // Subscribe to Safety Support updates
    const unsubscribeSafety = subscribeToSafetySupportUpdates(() => {
      setSafetyStats(getSafetySupportStats());
    });

    // Subscribe to Event Permission updates
    const unsubscribeEvent = subscribeToEventPermissionUpdates(() => {
      setEventStats(getEventPermissionStats());
    });

    // Subscribe to Lost Property updates
    const unsubscribeLost = subscribeToLostPropertyUpdates(() => {
      setLostPropertyStats(getLostPropertyStats());
    });

    // Subscribe to Sponsor Donation updates
    const unsubscribeSponsor = subscribeToSponsorDonationUpdates(() => {
      setSponsorStats(getSponsorDonationStats());
    });

    // Subscribe to Incident Information updates
    const unsubscribeIncident = subscribeToIncidentUpdates(() => {
      setIncidentStats(getIncidentStats());
    });

    // Subscribe to Women Safety updates
    const unsubscribeWomenSafety = subscribeToWomenSafetyUpdates(() => {
      setWomenSafetyStats(getWomenSafetyStats());
    });

    // Subscribe to Complaint updates
    const unsubscribeComplaint = subscribeToComplaintUpdates(() => {
      setComplaintStats(getComplaintStats());
    });

    // Subscribe to Locked Home updates for live dashboard counters
    const unsubscribeLockedHomes = subscribeToLockedHomeUpdates((list) => {
      setStats((prev) => {
        if (!prev) return prev;
        const total = list.length;
        const active = list.filter((i) => (i.currentStatus || '').toUpperCase().includes('SURVEILLANCE') || (i.currentStatus || '').toUpperCase().includes('ACTIVE')).length;
        const returned = list.filter((i) => i.citizenReturned || (i.currentStatus || '').toUpperCase().includes('RETURNED')).length;
        return {
          ...prev,
          lockedHouse: {
            active,
            patrolTrack: total,
            alerts: returned,
          },
        };
      });
    });

    // 1-second interval for real-time live elapsed clock
    const ticker = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);

    return () => {
      if (pulseLoop && typeof pulseLoop.stop === 'function') pulseLoop.stop();
      if (typeof unsubscribeSOS === 'function') unsubscribeSOS();
      if (typeof unsubscribeSafety === 'function') unsubscribeSafety();
      if (typeof unsubscribeEvent === 'function') unsubscribeEvent();
      if (typeof unsubscribeLost === 'function') unsubscribeLost();
      if (typeof unsubscribeSponsor === 'function') unsubscribeSponsor();
      if (typeof unsubscribeIncident === 'function') unsubscribeIncident();
      if (typeof unsubscribeWomenSafety === 'function') unsubscribeWomenSafety();
      if (typeof unsubscribeComplaint === 'function') unsubscribeComplaint();
      if (typeof unsubscribeLockedHomes === 'function') unsubscribeLockedHomes();
      if (ticker) clearInterval(ticker);
    };
  }, []);

  const activeSOSList = sosIncidents.filter((i) => i.status === 'ACTIVE' || i.status === 'PATROL_DISPATCHED');
  const hasActiveSOS = activeSOSList.length > 0;
  const topActiveSOS = activeSOSList[0] || null;
  const topBreached = topActiveSOS ? isSLABreached(topActiveSOS) : false;
  const topElapsed = topActiveSOS ? getElapsedTime(topActiveSOS.timestamp) : null;

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBackground }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        
        {/* Top Header */}
        <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => navigation.navigate('Menu')} style={styles.menuIcon}>
            <Ionicons name="menu" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <LogoSvg width={35} height={35} />
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>KOVAI KAVAL</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>ADMINISTRATION</Text>
            </View>
          </View>
          
          <View style={styles.headerRightGroup}>
            {/* Real-Time Blinking SOS Incident Monitor Icon (near profile on top right) */}
            <TouchableOpacity 
              style={[
                styles.sosNotificationIcon, 
                { backgroundColor: hasActiveSOS ? '#FEE2E2' : (isDarkMode ? colors.headerBackground : '#F4F7FC') }
              ]}
              onPress={() => navigation.navigate('EmergencySOS')}
              activeOpacity={0.7}
            >
              {hasActiveSOS && (
                <Animated.View 
                  style={[
                    styles.sosPulseRing, 
                    { 
                      transform: [{ scale: pulseScale }], 
                      opacity: pulseAnim,
                    }
                  ]} 
                />
              )}
              <Ionicons 
                name={hasActiveSOS ? "notifications" : "notifications-outline"} 
                size={18} 
                color={hasActiveSOS ? "#DC2626" : colors.textPrimary} 
              />
              {hasActiveSOS && (
                <Animated.View style={[styles.sosBadge, { opacity: pulseAnim }]}>
                  <Text style={styles.sosBadgeCount}>{activeSOSList.length}</Text>
                </Animated.View>
              )}
            </TouchableOpacity>

            {/* Profile Icon */}
            <TouchableOpacity 
              style={[styles.profileIcon, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Scrollable Content */}
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
        >
          
          {/* Subheader Date */}
          <View style={styles.dateBox}>
            <Ionicons name="business-outline" size={16} color={colors.textMuted} />
            <Text style={styles.dateText}>Coimbatore Commissionerate • 24 Oct 2026, 10:45 AM IST</Text>
          </View>

          {/* Real-Time Emergency SOS Live Incident Alert Banner */}
          {hasActiveSOS && topActiveSOS && (
            <TouchableOpacity
              style={[
                styles.sosAlertBanner, 
                { 
                  borderColor: topBreached ? '#DC2626' : '#EF4444',
                  backgroundColor: topBreached ? '#FEF2F2' : '#FFF1F2',
                }
              ]}
              onPress={() => navigation.navigate('EmergencySOS', { sosId: topActiveSOS.id })}
              activeOpacity={0.85}
            >
              <View style={styles.sosBannerHeader}>
                <View style={styles.sosBannerBadge}>
                  <Animated.View style={[styles.sosBannerDot, { opacity: pulseAnim }]} />
                  <Text style={styles.sosBannerBadgeText}>LIVE EMERGENCY SOS</Text>
                </View>
                <Text style={[styles.sosBannerTimer, { color: topBreached ? '#DC2626' : '#991B1B' }]}>
                  {topElapsed?.formatted} {topBreached ? '• 15m SLA BREACHED' : 'elapsed'}
                </Text>
              </View>

              <View style={styles.sosBannerBody}>
                <View style={styles.sosBannerInfo}>
                  <Text style={styles.sosBannerCode}>{topActiveSOS.sosId}</Text>
                  <Text style={styles.sosBannerCitizen}>
                    {topActiveSOS.citizenName} ({topActiveSOS.bloodGroup})
                  </Text>
                  <Text style={styles.sosBannerLocation} numberOfLines={1}>
                    {topActiveSOS.address}
                  </Text>
                </View>
                <View style={[styles.sosBannerActionBtn, { backgroundColor: topBreached ? '#DC2626' : colors.primary }]}>
                  <Text style={styles.sosBannerActionText}>Command Hub</Text>
                  <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
                </View>
              </View>
            </TouchableOpacity>
          )}

          {loading || !stats ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <>
              {/* Senior Citizen Card */}
              <TouchableOpacity 
                style={[styles.card, { backgroundColor: colors.cardBackground }]}
                onPress={() => navigation.navigate('Services', { initialTab: 'senior_citizen' })}
                activeOpacity={0.85}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2F6' }]}>
                    <Ionicons name="man-outline" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.cardTitleContainer}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Senior Citizen{'\n'}Monitoring</Text>
                    <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Daily wellness & vulnerable citizen tracking</Text>
                  </View>
                  <View style={styles.badgeActive}>
                    <Text style={styles.badgeActiveText}>ACTIVE ZONE</Text>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Reg.</Text>
                    <Text style={[styles.statValue, { color: colors.primary }]}>{stats.seniorCitizen.total}</Text>
                    <Text style={styles.statDesc}>Enrolled base</Text>
                  </View>
                  <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>Today Check-in</Text>
                    <Text style={[styles.statValue, { color: colors.primary }]}>{stats.seniorCitizen.today}</Text>
                    <Text style={styles.statDesc}>Contact logged</Text>
                  </View>
                  <View style={[styles.statBoxLight, isDarkMode && { backgroundColor: '#1C2E4A' }]}>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>Flagged</Text>
                    <Text style={[styles.statValue, { color: colors.primary }]}>{stats.seniorCitizen.flagged < 10 ? `0${stats.seniorCitizen.flagged}` : stats.seniorCitizen.flagged}</Text>
                    <Text style={styles.statDesc}>Assistance req.</Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Locked House Card */}
              <TouchableOpacity 
                style={[styles.card, { backgroundColor: colors.cardBackground }]}
                onPress={() => navigation.navigate('Services', { initialTab: 'locked_home' })}
                activeOpacity={0.85}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2F6' }]}>
                    <Ionicons name="location-outline" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.cardTitleContainer}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Locked House{'\n'}Surveillance</Text>
                    <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Vacation registry & premises integrity</Text>
                  </View>
                  <View style={styles.badgeMonitor}>
                    <Text style={styles.badgeMonitorText}>MONITORED</Text>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>Active Req.</Text>
                    <Text style={[styles.statValue, { color: colors.primary }]}>{stats.lockedHouse.active}</Text>
                    <Text style={styles.statDesc}>Total locked</Text>
                  </View>
                  <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>Patrol Track</Text>
                    <Text style={[styles.statValue, { color: colors.primary }]}>{stats.lockedHouse.patrolTrack}</Text>
                    <Text style={styles.statDesc}>Covered today</Text>
                  </View>
                  <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                    <Text style={[styles.statLabel, { color: colors.textMuted }]}>Alerts</Text>
                    <Text style={[styles.statValue, { color: colors.primary }]}>{stats.lockedHouse.alerts < 10 ? `0${stats.lockedHouse.alerts}` : stats.lockedHouse.alerts}</Text>
                    <Text style={styles.statDesc}>Zero breaches</Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* View More Citizen Services Toggle Button */}
              <View style={styles.viewMoreContainer}>
                <TouchableOpacity
                  style={[
                    styles.viewMoreButton,
                    {
                      backgroundColor: isDarkMode ? colors.headerBackground : '#FFFFFF',
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setShowAllServices((prev) => !prev)}
                  activeOpacity={0.85}
                >
                  <View style={[styles.viewMoreIconBox, { backgroundColor: isDarkMode ? '#1E293B' : '#EEF2F6' }]}>
                    <Ionicons
                      name={showAllServices ? 'chevron-up-circle' : 'apps-outline'}
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.viewMoreTextContainer}>
                    <Text style={[styles.viewMoreTitle, { color: colors.textPrimary }]}>
                      {showAllServices ? 'Show Fewer Services' : 'View More Citizen Services'}
                    </Text>
                    <Text style={[styles.viewMoreSubtitle, { color: colors.textMuted }]}>
                      {showAllServices
                        ? 'Collapse additional citizen modules'
                        : '7 more services (Safety, Event Permits, Lost Property, Complaints...)'}
                    </Text>
                  </View>
                  <View style={[styles.viewMorePill, { backgroundColor: isDarkMode ? '#1E293B' : '#EEF2FF' }]}>
                    <Text style={[styles.viewMorePillText, { color: colors.primary }]}>
                      {showAllServices ? 'Collapse' : '+7 More'}
                    </Text>
                    <Ionicons
                      name={showAllServices ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color={colors.primary}
                      style={{ marginLeft: 2 }}
                    />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Expandable Additional 7 Citizen Service Modules */}
              {showAllServices && (
                <>
                  {/* Safety Support Card (Category A & B) */}
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: colors.cardBackground }]}
                    onPress={() => navigation.navigate('Services', { initialTab: 'hub', openSafetyPrompt: true })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2FF' }]}>
                        <Ionicons name="shield-checkmark" size={20} color="#4F46E5" />
                      </View>
                      <View style={styles.cardTitleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Safety Support{'\n'}(Transit & Threat)</Text>
                        <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Category A Travelling Safety & Category B Threat Protection</Text>
                      </View>
                      <View style={[styles.badgeActive, { backgroundColor: '#EEF2FF' }]}>
                        <Text style={[styles.badgeActiveText, { color: '#4338CA' }]}>CAT A & B</Text>
                      </View>
                    </View>
                    <View style={styles.statsRow}>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>In Transit</Text>
                        <Text style={[styles.statValue, { color: '#4F46E5' }]}>{safetyStats.travellingTotal}</Text>
                        <Text style={styles.statDesc}>{safetyStats.travellingActive} active watch</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Alone Transit</Text>
                        <Text style={[styles.statValue, { color: '#EA580C' }]}>{safetyStats.travellingAlone}</Text>
                        <Text style={styles.statDesc}>Priority escort</Text>
                      </View>
                      <View style={[styles.statBoxLight, isDarkMode ? { backgroundColor: '#3B1515' } : { backgroundColor: '#FEF2F2' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Threat Cases</Text>
                        <Text style={[styles.statValue, { color: '#DC2626' }]}>{safetyStats.threatTotal}</Text>
                        <Text style={[styles.statDesc, { color: '#DC2626' }]}>{safetyStats.threatActive} under inquiry</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Event Permission Card (Civic & Public Gatherings) */}
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: colors.cardBackground }]}
                    onPress={() => navigation.navigate('Services', { initialTab: 'event_permission' })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#E0F2FE' }]}>
                        <Ionicons name="megaphone-outline" size={20} color="#0284C7" />
                      </View>
                      <View style={styles.cardTitleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Event Permission{'\n'}& Assemblies</Text>
                        <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Civic gatherings, rallies & processions</Text>
                      </View>
                      <View style={[styles.badgeActive, { backgroundColor: '#E0F2FE' }]}>
                        <Text style={[styles.badgeActiveText, { color: '#0369A1' }]}>MOD 10</Text>
                      </View>
                    </View>
                    <View style={styles.statsRow}>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Permits</Text>
                        <Text style={[styles.statValue, { color: '#0284C7' }]}>{eventStats.total}</Text>
                        <Text style={styles.statDesc}>Submitted</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>In Review</Text>
                        <Text style={[styles.statValue, { color: '#D97706' }]}>{eventStats.underReview + eventStats.fieldVerification}</Text>
                        <Text style={styles.statDesc}>Field & desk</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Approved</Text>
                        <Text style={[styles.statValue, { color: '#059669' }]}>{eventStats.approved}</Text>
                        <Text style={styles.statDesc}>Active orders</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Lost Property Custody & Registry Card (Module 2) */}
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: colors.cardBackground }]}
                    onPress={() => navigation.navigate('Services', { initialTab: 'lost_property' })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#FEF3C7' }]}>
                        <Ionicons name="cube-outline" size={20} color="#D97706" />
                      </View>
                      <View style={styles.cardTitleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Lost Property{'\n'}Custody & Registry</Text>
                        <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Citizen surrenders & Station Malkhana vaults</Text>
                      </View>
                      <View style={[styles.badgeActive, { backgroundColor: '#FEF3C7' }]}>
                        <Text style={[styles.badgeActiveText, { color: '#B45309' }]}>MOD 02</Text>
                      </View>
                    </View>
                    <View style={styles.statsRow}>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Found</Text>
                        <Text style={[styles.statValue, { color: '#D97706' }]}>{lostPropertyStats.total}</Text>
                        <Text style={styles.statDesc}>Surrendered</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>In Custody</Text>
                        <Text style={[styles.statValue, { color: '#2563EB' }]}>{lostPropertyStats.inCustody}</Text>
                        <Text style={styles.statDesc}>Station vaults</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Claimed</Text>
                        <Text style={[styles.statValue, { color: '#059669' }]}>{lostPropertyStats.claimed}</Text>
                        <Text style={styles.statDesc}>Restituted</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Sponsors & Civic Donations Card (Module 11) */}
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: colors.cardBackground }]}
                    onPress={() => navigation.navigate('Services', { initialTab: 'sponsors_donations' })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#ECFDF5' }]}>
                        <Ionicons name="gift-outline" size={20} color="#059669" />
                      </View>
                      <View style={styles.cardTitleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Sponsors &{'\n'}Civic Donations</Text>
                        <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>NGO & Corporate equipment / welfare offers</Text>
                      </View>
                      <View style={[styles.badgeActive, { backgroundColor: '#ECFDF5' }]}>
                        <Text style={[styles.badgeActiveText, { color: '#065F46' }]}>MOD 11</Text>
                      </View>
                    </View>
                    <View style={styles.statsRow}>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Offers</Text>
                        <Text style={[styles.statValue, { color: '#059669' }]}>{sponsorStats.total}</Text>
                        <Text style={styles.statDesc}>Proposals</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>In Review</Text>
                        <Text style={[styles.statValue, { color: '#D97706' }]}>{sponsorStats.underReview + sponsorStats.pending}</Text>
                        <Text style={styles.statDesc}>Verification</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Approved</Text>
                        <Text style={[styles.statValue, { color: '#2563EB' }]}>{sponsorStats.accepted + sponsorStats.assigned}</Text>
                        <Text style={styles.statDesc}>Active grants</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Incident Information Card (Module 08) */}
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: colors.cardBackground }]}
                    onPress={() => navigation.navigate('Services', { initialTab: 'incident_info' })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#FEE2E2' }]}>
                        <Ionicons name="document-text-outline" size={20} color="#EF4444" />
                      </View>
                      <View style={styles.cardTitleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Incident Reports &{'\n'}Information</Text>
                        <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Citizen crime filings, photo/video evidence & FIRs</Text>
                      </View>
                      <View style={[styles.badgeActive, { backgroundColor: '#FEE2E2' }]}>
                        <Text style={[styles.badgeActiveText, { color: '#DC2626' }]}>MOD 08</Text>
                      </View>
                    </View>
                    <View style={styles.statsRow}>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Reports</Text>
                        <Text style={[styles.statValue, { color: '#EF4444' }]}>{incidentStats.total}</Text>
                        <Text style={styles.statDesc}>Submitted</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Under Inquiry</Text>
                        <Text style={[styles.statValue, { color: '#D97706' }]}>{incidentStats.underInquiry + (incidentStats.newReports || 0)}</Text>
                        <Text style={styles.statDesc}>Preliminary</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>FIR Registered</Text>
                        <Text style={[styles.statValue, { color: '#B91C1C' }]}>{incidentStats.firRegistered}</Text>
                        <Text style={styles.statDesc}>Statutory</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Resolved</Text>
                        <Text style={[styles.statValue, { color: '#059669' }]}>{incidentStats.resolved}</Text>
                        <Text style={styles.statDesc}>Action taken</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Women's Safety Monitoring Card (Module 03) */}
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: colors.cardBackground }]}
                    onPress={() => navigation.navigate('Services', { initialTab: 'women_safety' })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#FDF2F8' }]}>
                        <Ionicons name="shield-half-outline" size={20} color="#EC4899" />
                      </View>
                      <View style={styles.cardTitleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Women's Safety{'\n'}Monitoring</Text>
                        <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Distress alarms, live GPS escort & Pink Patrol response</Text>
                      </View>
                      <View style={[styles.badgeActive, { backgroundColor: '#FDF2F8' }]}>
                        <Text style={[styles.badgeActiveText, { color: '#DB2777' }]}>MOD 03</Text>
                      </View>
                    </View>
                    <View style={styles.statsRow}>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total Req.</Text>
                        <Text style={[styles.statValue, { color: '#EC4899' }]}>{womenSafetyStats.total}</Text>
                        <Text style={styles.statDesc}>Registered</Text>
                      </View>
                      <View style={[styles.statBoxLight, { backgroundColor: '#FEF2F2' }]}>
                        <Text style={[styles.statLabel, { color: '#DC2626' }]}>Immediate</Text>
                        <Text style={[styles.statValue, { color: '#DC2626' }]}>{womenSafetyStats.immediate}</Text>
                        <Text style={styles.statDesc}>Red alerts</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Dispatched</Text>
                        <Text style={[styles.statValue, { color: '#059669' }]}>{womenSafetyStats.activeAlerts + womenSafetyStats.enRouteOrOnScene}</Text>
                        <Text style={styles.statDesc}>Patrol active</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Resolved</Text>
                        <Text style={[styles.statValue, { color: '#2563EB' }]}>{womenSafetyStats.resolved}</Text>
                        <Text style={styles.statDesc}>Escort safe</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Police Complaint System Card (CCTNS Sync) */}
                  <TouchableOpacity 
                    style={[styles.card, { backgroundColor: colors.cardBackground }]}
                    onPress={() => navigation.navigate('Services', { initialTab: 'complaint_system' })}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.cardIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#E0F2FE' }]}>
                        <Ionicons name="document-text" size={20} color="#0284C7" />
                      </View>
                      <View style={styles.cardTitleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Police Complaint{'\n'}System</Text>
                        <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>Citizen grievance petitions, CCTNS sync & station reminders</Text>
                      </View>
                      <View style={[styles.badgeActive, { backgroundColor: '#E0F2FE' }]}>
                        <Text style={[styles.badgeActiveText, { color: '#0369A1' }]}>CCTNS</Text>
                      </View>
                    </View>
                    <View style={styles.statsRow}>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Complaints</Text>
                        <Text style={[styles.statValue, { color: '#0284C7' }]}>{complaintStats.total}</Text>
                        <Text style={styles.statDesc}>Registered</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Pending</Text>
                        <Text style={[styles.statValue, { color: '#D97706' }]}>{complaintStats.pending}</Text>
                        <Text style={styles.statDesc}>Verification</Text>
                      </View>
                      <View style={[styles.statBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                        <Text style={[styles.statLabel, { color: colors.textMuted }]}>Inquiry</Text>
                        <Text style={[styles.statValue, { color: '#2563EB' }]}>{complaintStats.underInquiry}</Text>
                        <Text style={styles.statDesc}>Active probe</Text>
                      </View>
                      <View style={[styles.statBoxLight, { backgroundColor: '#FEF3C7' }]}>
                        <Text style={[styles.statLabel, { color: '#B45309' }]}>Reminders</Text>
                        <Text style={[styles.statValue, { color: '#B45309' }]}>{complaintStats.totalRemindersSent}</Text>
                        <Text style={styles.statDesc}>Nudges sent</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Collapse Footer Button */}
                  <TouchableOpacity
                    style={[
                      styles.collapseFooterBtn,
                      {
                        backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC',
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => setShowAllServices(false)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="chevron-up" size={16} color={colors.primary} />
                    <Text style={[styles.collapseFooterText, { color: colors.primary }]}>
                      Show Less (Collapse to 2 Services)
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          )}

          {/* Recent Registrations & Case Timeline (Above Sector Breakdown) */}
          <View style={[styles.sectionHeader, { alignItems: 'center' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Registrations &{'\n'}Case Timeline</Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>Real-time incoming registry updates & patrol sync</Text>
            </View>
            <TouchableOpacity 
              style={[styles.viewAllBtn, { backgroundColor: colors.iconBoxBackground, borderColor: colors.border }]}
              onPress={() => navigation.navigate('ReportsDashboard')}
            >
              <Text style={[styles.viewAllText, { color: colors.textPrimary }]}>View All{'\n'}(128)</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: 20 }} />
          ) : (
            <View style={styles.timelineContainer}>
              {timeline.map((item) => {
                const isCompleted = item.status === 'Completed';
                const isReview = item.status === 'Under Review';
                const statusBg = isCompleted ? '#E8F5E9' : isReview ? '#FEF3C7' : '#FEE2E2';
                const statusColor = isCompleted ? '#2E7D32' : isReview ? '#B45309' : '#DC2626';
                const statusBorder = isCompleted ? '#C8E6C9' : isReview ? '#FDE68A' : '#FECACA';
                const statusIcon = isCompleted ? 'checkmark-circle' : isReview ? 'hourglass-outline' : 'alert-circle';

                return (
                  <TouchableOpacity 
                    key={item.id} 
                    style={[styles.timelineCardPressable, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                    onPress={() => navigation.navigate('CaseDetail', { caseItem: item })}
                    activeOpacity={0.7}
                  >
                    <View style={styles.timelineHeaderRow}>
                      <View style={styles.timelineHeaderLeft}>
                        <Text style={[styles.timelineCase, { color: colors.textDark }]}>{item.caseNo}</Text>
                        <View style={[styles.timelineBadge, { backgroundColor: colors.iconBoxBackground }]}>
                          <Text style={[styles.timelineBadgeText, { color: colors.textPrimary }]}>{item.badge}</Text>
                        </View>
                      </View>

                      {/* Prominent Status Badge on Right Side */}
                      <View style={[styles.statusBadgeRight, { backgroundColor: statusBg, borderColor: statusBorder }]}>
                        <Ionicons name={statusIcon} size={15} color={statusColor} />
                        <Text style={[styles.statusBadgeTextRight, { color: statusColor }]}>
                          {item.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.timelineTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                    
                    <View style={styles.timelineFooter}>
                      <View style={styles.timelineLocBox}>
                        <Ionicons name="location-outline" size={13} color={colors.textMuted} />
                        <Text style={[styles.timelineFooterText, { color: colors.textMuted }]} numberOfLines={1}>
                          {item.loc}
                        </Text>
                      </View>
                      <View style={styles.timelineTimeBox}>
                        <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                        <Text style={[styles.timelineFooterText, { color: colors.textMuted }]}>
                          {item.time}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Sector Breakdown */}
          <View style={[styles.sectionHeader, { marginTop: 25 }]}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Sector Breakdown</Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>Cross-metric density across key jurisdiction beats</Text>
            </View>
            <Ionicons name="bar-chart" size={20} color={colors.textMuted} />
          </View>

          {loading ? null : sectors.map((item) => (
            <View key={item.id} style={[styles.sectorRow, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.sectorDot, { backgroundColor: colors.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectorTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.sectorSub, { color: colors.textMuted }]}>{item.sub}</Text>
              </View>
              <View style={styles.sectorBadgeRow}>
                <View style={[styles.smallBadge, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                  <Ionicons name="man" size={12} color={colors.primary} />
                  <Text style={[styles.smallBadgeText, { color: colors.primary }]}>{item.man}</Text>
                </View>
                <View style={[styles.smallBadge, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                  <Ionicons name="lock-closed" size={12} color={colors.primary} />
                  <Text style={[styles.smallBadgeText, { color: colors.primary }]}>{item.lock}</Text>
                </View>
              </View>
            </View>
          ))}

          {/* Area Surveillance Map (Below Sector Breakdown) */}
          <View style={[styles.sectionHeader, { marginTop: 25 }]}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Area Surveillance & Activity{'\n'}Map</Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>Geographic spatial monitoring for Coimbatore West & Central</Text>
            </View>
            <TouchableOpacity 
              style={[styles.expandIconBox, { backgroundColor: colors.iconBoxBackground }]}
              onPress={() => navigation.navigate('LocationMap')}
            >
              <Ionicons name="expand" size={16} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[styles.mapPlaceholder, isDarkMode && { backgroundColor: '#162238' }]}
            onPress={() => navigation.navigate('LocationMap')}
            activeOpacity={0.8}
          >
            <Text style={[styles.mapText, isDarkMode && { color: '#93C5FD' }]}>Interactive Coimbatore Police Map</Text>
            <View style={styles.mapFooter}>
              <View style={styles.mapFooterItem}>
                <View style={[styles.mapDot, { backgroundColor: '#A0C4FF' }]} />
                <Text style={styles.mapFooterText}>Senior Citizen (142)</Text>
              </View>
              <View style={styles.mapFooterItem}>
                <View style={[styles.mapDot, { backgroundColor: colors.primary }]} />
                <Text style={styles.mapFooterText}>Locked House (86)</Text>
              </View>
              <View style={styles.mapFooterItem}>
                <Ionicons name="checkmark-circle-outline" size={14} color={colors.textMuted} />
                <Text style={styles.mapFooterText}> Live GPS</Text>
              </View>
            </View>
          </TouchableOpacity>

        </ScrollView>

        {/* Bottom Tab Bar */}
        <View style={[styles.bottomTabBar, { backgroundColor: colors.bottomBarBackground, borderTopColor: colors.border }]}>
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('AdminDashboard')}>
            <Ionicons name="shield-checkmark" size={24} color={colors.textPrimary} />
            <Text style={[styles.tabLabel, { color: colors.textPrimary }]}>Monitor</Text>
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
            onPress={() => navigation.navigate('LocationMap')}
            activeOpacity={0.7}
          >
            <Ionicons name="location-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Location</Text>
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
    backgroundColor: '#F7FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  menuIcon: {
    padding: 5,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleContainer: {
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
  },
  headerSubtitle: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 1,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sosNotificationIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  sosPulseRing: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#DC2626',
  },
  sosBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: '#DC2626',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  sosBadgeCount: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  profileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosAlertBanner: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 20,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  sosBannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sosBannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sosBannerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginRight: 5,
  },
  sosBannerBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sosBannerTimer: {
    fontSize: 11,
    fontWeight: '800',
  },
  sosBannerBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sosBannerInfo: {
    flex: 1,
    marginRight: 10,
  },
  sosBannerCode: {
    fontSize: 14,
    fontWeight: '900',
    color: '#991B1B',
  },
  sosBannerCitizen: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 1,
  },
  sosBannerLocation: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  sosBannerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sosBannerActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginRight: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100, // Space for bottom tab
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  dateText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
    marginLeft: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  cardIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    lineHeight: 22,
  },
  cardSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },
  badgeActive: {
    backgroundColor: '#E6F0FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeActiveText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#3B82F6',
  },
  badgeMonitor: {
    backgroundColor: '#EEF2F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeMonitorText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F4F7FC',
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
  },
  statBoxLight: {
    flex: 1,
    backgroundColor: '#E8EDF8',
    borderRadius: 8,
    padding: 12,
  },
  statLabel: {
    fontSize: 10,
    color: colors.textMuted,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
    marginVertical: 4,
  },
  statDesc: {
    fontSize: 9,
    color: colors.textLight,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    width: width * 0.7,
  },
  sectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  sectorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginRight: 15,
  },
  sectorTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  sectorSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectorBadgeRow: {
    flexDirection: 'row',
  },
  smallBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F7FC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  smallBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    marginLeft: 4,
  },
  expandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EEF2F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#E2E8F0',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  mapText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '600',
  },
  mapFooter: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
  },
  mapFooterItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  mapFooterText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textDark,
  },
  viewAllBtn: {
    backgroundColor: '#E8EDF8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  viewAllText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
  },
  timelineContainer: {
    paddingBottom: 5,
  },
  timelineCardPressable: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timelineHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineCase: {
    fontSize: 12,
    fontWeight: '800',
    marginRight: 8,
  },
  timelineBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  timelineBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadgeRight: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  statusBadgeTextRight: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
    marginBottom: 8,
  },
  timelineFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  timelineLocBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  timelineTimeBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineFooterText: {
    fontSize: 11,
    marginLeft: 4,
    fontWeight: '500',
  },
  bottomTabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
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
  viewMoreContainer: {
    marginBottom: 20,
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  viewMoreIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  viewMoreTextContainer: {
    flex: 1,
  },
  viewMoreTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  viewMoreSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  viewMorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  viewMorePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  collapseFooterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    gap: 6,
  },
  collapseFooterText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

export default AdminDashboardScreen;
