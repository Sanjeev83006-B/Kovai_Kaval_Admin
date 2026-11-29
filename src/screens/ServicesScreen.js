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
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Linking,
  Animated,
  Switch,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';

import {
  fetchLockedHomes,
  updateLockedHomeStatus,
  toggleCitizenReturned,
  assignLockedHomeOfficer,
  addLockedHomeRemark,
  recordPatrolLog,
  subscribeToLockedHomeUpdates,
  getLockedHomeStats,
  LOCKED_HOME_STATUSES,
} from '../services/lockedHomeService';

import {
  fetchSeniorCitizens,
  updateSeniorCitizenSafetyStatus,
  verifySeniorCitizen,
  assignSeniorCitizenOfficer,
  recordSafetyVisit,
  addSeniorCitizenRemark,
  subscribeToSeniorCitizenUpdates,
  getSeniorCitizenStats,
  SENIOR_CITIZEN_STATUSES,
} from '../services/seniorCitizenService';

import {
  fetchTravellingSafetyRequests,
  fetchThreatSupportRequests,
  updateTravellingSafetyStatus,
  updateThreatSupportStatus,
  setTravellingSafetyPriority,
  setThreatSupportPriority,
  notifyOfficerForTravellingSafety,
  notifyOfficerForThreatSupport,
  addTravellingSafetyRemark,
  addThreatSupportRemark,
  subscribeToSafetySupportUpdates,
  getSafetySupportStats,
  SAFETY_SUPPORT_STATUSES,
  PRIORITY_LEVELS,
} from '../services/safetySupportService';

import EventPermissionView, { EventPermissionLogo } from './EventPermissionView';
import LostPropertyView, { LostPropertyLogo } from './LostPropertyView';
import DonationSponsorView, { DonationSponsorLogo } from './DonationSponsorView';
import IncidentInformationView, { IncidentInfoLogo } from './IncidentInformationView';
import WomenSafetyView, { WomenSafetyLogo } from './WomenSafetyView';
import ComplaintManagementView, { ComplaintSystemLogo } from './ComplaintManagementView';
import CyberFraudManagementView, { CyberFraudLogo } from './CyberFraudManagementView';

const { width, height } = Dimensions.get('window');

// 1. Custom Logo/Emblem Component for Locked Home Surveillance (Feature 1)
const LockedHomeLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M32 4L54 13.5V31C54 44.5 44.5 56.5 32 60C19.5 56.5 10 44.5 10 31V13.5L32 4Z"
      fill="#1E3A8A"
      stroke="#F59E0B"
      strokeWidth="2.5"
    />
    <Path
      d="M20 30L32 20L44 30V44H36V36H28V44H20V30Z"
      fill="#2563EB"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <Rect x="27" y="32" width="10" height="8" rx="2" fill="#F59E0B" stroke="#B45309" strokeWidth="1" />
    <Path
      d="M29 32V29C29 27.3431 30.3431 26 32 26C33.6569 26 35 27.3431 35 29V32"
      stroke="#F59E0B"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <Circle cx="32" cy="36" r="1.2" fill="#78350F" />
  </Svg>
);

// 2. Custom Logo/Emblem Component for Senior Citizen Care & Welfare (Feature 5)
const SeniorCitizenLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M32 4L54 16V48L32 60L10 48V16L32 4Z"
      fill="#064E3B"
      stroke="#10B981"
      strokeWidth="2.5"
    />
    <Path
      d="M32 45C32 45 44 36.5 44 28C44 24 41 21 37.5 21C35 21 33 22.5 32 24C31 22.5 29 21 26.5 21C23 21 20 24 20 28C20 36.5 32 45 32 45Z"
      fill="#047857"
      stroke="#34D399"
      strokeWidth="1.5"
    />
    <Circle cx="32" cy="27" r="3.5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" />
    <Path
      d="M27 38C27 34 29 32 32 32C35 32 37 34 37 38"
      stroke="#FEF3C7"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M40 33V42C40 43.1 39.1 44 38 44"
      stroke="#FCD34D"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </Svg>
);

// 3. Custom Logo/Emblem Component for Category A — Travelling Safety
const TravellingSafetyLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M32 4L56 14V34C56 46 45 57 32 60C19 57 8 46 8 34V14L32 4Z"
      fill="#1E1B4B"
      stroke="#6366F1"
      strokeWidth="2.5"
    />
    {/* Highway Route / Radar Path */}
    <Path
      d="M22 46L28 18H36L42 46"
      stroke="#4338CA"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M32 22V28M32 34V42"
      stroke="#F59E0B"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeDasharray="2 3"
    />
    {/* Live GPS Radar Dot */}
    <Circle cx="32" cy="22" r="5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
    <Circle cx="32" cy="22" r="8" stroke="#38BDF8" strokeWidth="1.2" strokeOpacity="0.6" />
  </Svg>
);

// 4. Custom Logo/Emblem Component for Category B — Threat / General Safety Support
const ThreatSupportLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M32 4L55 15V32C55 45.5 44.5 56.5 32 60C19.5 56.5 9 45.5 9 32V15L32 4Z"
      fill="#450A0A"
      stroke="#EF4444"
      strokeWidth="2.5"
    />
    {/* Tactical Alert Triangle */}
    <Path
      d="M32 18L46 42H18L32 18Z"
      fill="#991B1B"
      stroke="#FCA5A5"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Exclamation Mark */}
    <Path
      d="M32 26V34"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <Circle cx="32" cy="38" r="1.5" fill="#FFFFFF" />
  </Svg>
);

// 5. Custom Logo/Emblem Component for Unified Safety Support (Category A & B)
const SafetySupportLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M32 4L56 14V34C56 46 45 57 32 60C19 57 8 46 8 34V14L32 4Z"
      fill="#1E1B4B"
      stroke="#6366F1"
      strokeWidth="2.5"
    />
    {/* Inner Radar Waves */}
    <Circle cx="32" cy="32" r="15" stroke="#818CF8" strokeWidth="1.5" strokeDasharray="3 3" />
    <Circle cx="32" cy="32" r="9" stroke="#38BDF8" strokeWidth="1.2" strokeOpacity="0.7" />
    {/* Protective Star Guard Cross */}
    <Path
      d="M32 18V46M18 32H46"
      stroke="#38BDF8"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Central Alert Dot */}
    <Circle cx="32" cy="32" r="5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
    <Path
      d="M32 29V32"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Circle cx="32" cy="34.5" r="0.8" fill="#FFFFFF" />
  </Svg>
);

const ServicesScreen = ({ navigation, route }) => {
  const { colors, isDarkMode } = useTheme();

  // Active Main Tab: 'hub' | 'locked_home' | 'senior_citizen' | 'safety_support'
  const initialTab = route?.params?.initialTab || 'hub';
  const [activeTab, setActiveTab] = useState(initialTab === 'travelling_safety' || initialTab === 'threat_support' ? 'safety_support' : initialTab);
  const [safetySubCategory, setSafetySubCategory] = useState(
    route?.params?.initialTab === 'threat_support' || route?.params?.subCategory === 'THREAT' ? 'THREAT' : 'TRAVELLING'
  ); // 'TRAVELLING' | 'THREAT'

  // Safety Support Category Inquiry Modal State ("Are you asking safety while travelling?")
  const [safetyPromptModalVisible, setSafetyPromptModalVisible] = useState(false);

  const handleSafetySupportCardPress = () => {
    setSafetyPromptModalVisible(true);
  };

  const handleSelectSafetyCategory = (cat) => {
    setSafetyPromptModalVisible(false);
    setSafetySubCategory(cat);
    setActiveTab('safety_support');
  };

  useEffect(() => {
    if (route?.params?.openSafetyPrompt) {
      setSafetyPromptModalVisible(true);
    }
    if (route?.params?.initialTab) {
      const tab = route.params.initialTab;
      if (tab === 'travelling_safety') {
        setActiveTab('safety_support');
        setSafetySubCategory('TRAVELLING');
      } else if (tab === 'threat_support') {
        setActiveTab('safety_support');
        setSafetySubCategory('THREAT');
      } else {
        setActiveTab(tab);
      }
    }
  }, [route?.params]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [lockedStatusFilter, setLockedStatusFilter] = useState('ALL');
  const [seniorStatusFilter, setSeniorStatusFilter] = useState('ALL');
  const [seniorLivingFilter, setSeniorLivingFilter] = useState('ALL');
  const [trvStatusFilter, setTrvStatusFilter] = useState('ALL');
  const [trvPriorityFilter, setTrvPriorityFilter] = useState('ALL');
  const [thtStatusFilter, setThtStatusFilter] = useState('ALL');
  const [thtPriorityFilter, setThtPriorityFilter] = useState('ALL');

  // Datasets
  const [lockedHomesList, setLockedHomesList] = useState([]);
  const [seniorCitizensList, setSeniorCitizensList] = useState([]);
  const [travellingList, setTravellingList] = useState([]);
  const [threatList, setThreatList] = useState([]);

  // Pull-to-refresh state
  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchLockedHomes(),
        fetchSeniorCitizens(),
        fetchTravellingSafetyRequests(),
        fetchThreatSupportRequests(),
      ]);
    } catch (e) {
      console.warn('Refresh error:', e);
    }
    setRefreshing(false);
  };

  // Stats
  const [lockedStats, setLockedStats] = useState({ total: 0, activeSurveillance: 0, returned: 0 });
  const [seniorStats, setSeniorStats] = useState({ total: 0, livingAlone: 0, underMonitoring: 0 });
  const [safetyStats, setSafetyStats] = useState({
    travellingTotal: 0,
    travellingActive: 0,
    travellingAlone: 0,
    threatTotal: 0,
    threatActive: 0,
  });

  // Modal Dossier States
  const [selectedLockedHome, setSelectedLockedHome] = useState(null);
  const [selectedSeniorCitizen, setSelectedSeniorCitizen] = useState(null);
  const [selectedTravelling, setSelectedTravelling] = useState(null);
  const [selectedThreat, setSelectedThreat] = useState(null);
  const [newRemarkText, setNewRemarkText] = useState('');
  const [newLockedRemarkText, setNewLockedRemarkText] = useState('');
  const [newSeniorRemarkText, setNewSeniorRemarkText] = useState('');

  // Reusable Officer Notification Modal State
  const [notifyModalVisible, setNotifyModalVisible] = useState(false);
  const [notifyType, setNotifyType] = useState('locked'); // 'locked' | 'senior' | 'travelling' | 'threat'
  const [selectedStation, setSelectedStation] = useState('B-2 R.S. Puram Police Station');
  const [officerNameInput, setOfficerNameInput] = useState('');
  const [officerRankInput, setOfficerRankInput] = useState('Sub-Inspector');
  const [officerPhoneInput, setOfficerPhoneInput] = useState('');

  // Safety Visit Recording Modal
  const [safetyVisitModalVisible, setSafetyVisitModalVisible] = useState(false);
  const [visitWellnessRating, setVisitWellnessRating] = useState('Good & Healthy');
  const [visitObservations, setVisitObservations] = useState('');
  const [nextVisitDateInput, setNextVisitDateInput] = useState('2026-09-28');

  // Stations List
  const policeStationsList = [
    'B-1 Bazaar Police Station (Gandhipuram)',
    'B-2 R.S. Puram Police Station',
    'B-3 Kattoor Police Station',
    'B-4 Peelamedu Police Station',
    'E-1 Ramanathapuram Police Station',
    'Saravanampatti Police Station',
    'Vadavalli Police Station',
    'Ukkadam Police Station',
  ];

  // Subscriptions
  useEffect(() => {
    const unsubLocked = subscribeToLockedHomeUpdates((list) => {
      setLockedHomesList(list);
      setLockedStats(getLockedHomeStats());
    });

    const unsubSenior = subscribeToSeniorCitizenUpdates((list) => {
      setSeniorCitizensList(list);
      setSeniorStats(getSeniorCitizenStats());
    });

    const unsubSafety = subscribeToSafetySupportUpdates(({ travellingSafety, threatSupport }) => {
      setTravellingList(travellingSafety);
      setThreatList(threatSupport);
      setSafetyStats(getSafetySupportStats());
    });

    return () => {
      unsubLocked();
      unsubSenior();
      unsubSafety();
    };
  }, []);

  // Sync initial tab if passed from navigation
  useEffect(() => {
    if (route?.params?.initialTab) {
      if (route.params.initialTab === 'safety_support') {
        setActiveTab('safety_support');
        if (route.params.subCategory) setSafetySubCategory(route.params.subCategory);
      } else if (route.params.initialTab === 'travelling_safety') {
        setActiveTab('safety_support');
        setSafetySubCategory('TRAVELLING');
      } else if (route.params.initialTab === 'threat_support') {
        setActiveTab('safety_support');
        setSafetySubCategory('THREAT');
      } else {
        setActiveTab(route.params.initialTab);
      }
    }
  }, [route?.params?.initialTab, route?.params?.subCategory]);

  // Keep open dossiers in sync
  useEffect(() => {
    if (selectedLockedHome) {
      const u = lockedHomesList.find((i) => i.id === selectedLockedHome.id);
      if (u) setSelectedLockedHome(u);
    }
  }, [lockedHomesList]);

  useEffect(() => {
    if (selectedSeniorCitizen) {
      const u = seniorCitizensList.find((i) => i.id === selectedSeniorCitizen.id);
      if (u) setSelectedSeniorCitizen(u);
    }
  }, [seniorCitizensList]);

  useEffect(() => {
    if (selectedTravelling) {
      const u = travellingList.find((i) => i.id === selectedTravelling.id);
      if (u) setSelectedTravelling(u);
    }
  }, [travellingList]);

  useEffect(() => {
    if (selectedThreat) {
      const u = threatList.find((i) => i.id === selectedThreat.id);
      if (u) setSelectedThreat(u);
    }
  }, [threatList]);

  // Filtered Lists
  const filteredLockedHomes = lockedHomesList.filter((item) => {
    const normItem = (item.currentStatus || '').toUpperCase().replace(/\s+/g, '_');
    const normFilter = (lockedStatusFilter || 'ALL').toUpperCase().replace(/\s+/g, '_');
    const matchesStatus = normFilter === 'ALL' || 
      normItem === normFilter ||
      (normFilter === 'OFFICER_ASSIGNED' && (normItem === 'ASSIGNED' || normItem === 'OFFICER_ASSIGNED')) ||
      (normFilter === 'SUBMITTED' && (normItem === 'SUBMITTED' || normItem === 'PENDING')) ||
      (normFilter === 'SURVEILLANCE_ACTIVE' && (normItem === 'SURVEILLANCE_ACTIVE' || normItem === 'ACTIVE_PATROL' || normItem === 'IN_PROGRESS'));

    const q = searchQuery.toLowerCase().trim();
    const citizenName = (item.citizenName || '').toLowerCase();
    const contactNumber = String(item.contactNumber || '');
    const houseAddress = (item.houseAddress || '').toLowerCase();
    const travelLocation = (item.travelLocation || '').toLowerCase();
    const token = (item.token || '').toLowerCase();
    const matchesSearch = !q || citizenName.includes(q) || contactNumber.includes(q) || houseAddress.includes(q) || travelLocation.includes(q) || token.includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredSeniorCitizens = seniorCitizensList.filter((item) => {
    const matchesStatus = seniorStatusFilter === 'ALL' || item.safetyStatus.toLowerCase() === seniorStatusFilter.toLowerCase();
    const matchesLiving = seniorLivingFilter === 'ALL' || item.livingStatus.toLowerCase() === seniorLivingFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || item.name.toLowerCase().includes(q) || item.contactNumber.includes(q) || item.address.toLowerCase().includes(q) || item.regId.toLowerCase().includes(q) || item.area.toLowerCase().includes(q);
    return matchesStatus && matchesLiving && matchesSearch;
  });

  const filteredTravelling = travellingList.filter((item) => {
    const matchesStatus = trvStatusFilter === 'ALL' || item.status.toLowerCase() === trvStatusFilter.toLowerCase();
    const matchesPriority = trvPriorityFilter === 'ALL' || item.priority.toLowerCase() === trvPriorityFilter.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || item.citizenName.toLowerCase().includes(q) || item.contactNumber.includes(q) || item.destination.toLowerCase().includes(q) || item.startingLocation.toLowerCase().includes(q) || item.token.toLowerCase().includes(q) || item.modeOfTravel.toLowerCase().includes(q);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  const filteredThreat = threatList.filter((item) => {
    const matchesStatus = thtStatusFilter === 'ALL' || (item.status && item.status.toLowerCase() === thtStatusFilter.toLowerCase());
    const matchesPriority = thtPriorityFilter === 'ALL' || (item.priority && item.priority.toLowerCase() === thtPriorityFilter.toLowerCase());
    const q = searchQuery.toLowerCase().trim();
    const citizenName = item.citizenDetails?.name || item.citizenName || '';
    const contactNum = item.citizenDetails?.contactNumber || item.contactNumber || '';
    const suspect = item.suspectName || item.suspectDetails?.name || '';
    const threatReason = item.reasonForThreat || item.suspectDetails?.threatReason || '';
    const token = item.token || '';
    const locAddress = item.liveLocation?.address || item.currentLocation || '';
    const matchesSearch = !q || citizenName.toLowerCase().includes(q) || contactNum.includes(q) || suspect.toLowerCase().includes(q) || threatReason.toLowerCase().includes(q) || token.toLowerCase().includes(q) || locAddress.toLowerCase().includes(q);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  // Action: Open Tactical Map with coordinates
  const handleViewOnMap = (caseData, type) => {
    if (type === 'locked') {
      navigation.navigate('LocationMap', {
        caseItem: {
          id: caseData.id,
          caseNo: caseData.token,
          title: `Locked Home: ${caseData.citizenName}`,
          category: 'Locked House',
          categoryColor: '#7C3AED',
          status: caseData.currentStatus,
          priority: 'MEDIUM',
          timeAgo: `From: ${caseData.fromDate}`,
          locationName: caseData.locality || caseData.houseAddress.split(',')[0],
          address: caseData.houseAddress,
          latitude: caseData.latitude,
          longitude: caseData.longitude,
          officer: caseData.assignedOfficer?.name || 'Patrol Unit RS Puram',
          phone: caseData.contactNumber,
          reportedBy: `Citizen Registration (End: ${caseData.endDate})`,
          desc: `Travel: ${caseData.travelLocation} (${caseData.travelPurpose}). CCTV: ${caseData.cctvActive ? 'Active' : 'None'}. Return status: ${caseData.citizenReturned ? 'Returned' : 'Outstation'}.`,
          mapX: 42,
          mapY: 48,
          icon: 'home',
        },
      });
    } else if (type === 'senior') {
      navigation.navigate('LocationMap', {
        caseItem: {
          id: caseData.id,
          caseNo: caseData.regId,
          title: `Senior Citizen: ${caseData.name} (${caseData.age}y)`,
          category: 'Senior Citizen',
          categoryColor: '#047857',
          status: caseData.safetyStatus,
          priority: caseData.livingStatus === 'Alone' ? 'HIGH' : 'MEDIUM',
          timeAgo: `Enrolled: ${caseData.registrationDate}`,
          locationName: caseData.area || caseData.address.split(',')[0],
          address: caseData.address,
          latitude: caseData.latitude,
          longitude: caseData.longitude,
          officer: caseData.assignedOfficer?.name || 'Beat Welfare Officer',
          phone: caseData.contactNumber,
          reportedBy: `Senior Citizen Registry (${caseData.livingStatus === 'Alone' ? 'LIVING ALONE' : 'With Family'})`,
          desc: `Medical: ${caseData.medicalNotes}. House worker: ${caseData.houseWorkerDetails?.workerName || 'None'}. Emergency: ${caseData.relativesEmergencyContacts?.[0]?.phone || 'N/A'}.`,
          mapX: 38,
          mapY: 52,
          icon: 'heart-circle',
        },
      });
    } else if (type === 'travelling') {
      navigation.navigate('LocationMap', {
        caseItem: {
          id: caseData.id,
          caseNo: caseData.token,
          title: `Transit Safety: ${caseData.citizenName}`,
          category: 'Travelling Safety',
          categoryColor: '#4F46E5',
          status: caseData.status,
          priority: caseData.priority,
          timeAgo: `Time: ${caseData.travelTime}`,
          locationName: caseData.liveLocation?.landmark || caseData.destination,
          address: `${caseData.liveLocation?.address || caseData.startingLocation} (Destination: ${caseData.destination})`,
          latitude: caseData.liveLocation?.latitude || caseData.latitude,
          longitude: caseData.liveLocation?.longitude || caseData.longitude,
          officer: caseData.assignedOfficer?.name || 'Patrol Hawk Unit',
          phone: caseData.contactNumber,
          emergencyPhone: caseData.emergencyContact?.phone,
          reportedBy: `Commuter Transit (${caseData.travellingAlone ? 'TRAVELLING ALONE' : 'Accompanied'})`,
          desc: `Route: ${caseData.startingLocation} → ${caseData.destination}. Mode: ${caseData.modeOfTravel}. Expected Arrival: ${caseData.expectedArrival}. Concern: ${caseData.safetyConcern}.`,
          mapX: 52,
          mapY: 46,
          icon: 'navigate-circle',
        },
      });
    } else if (type === 'threat') {
      navigation.navigate('LocationMap', {
        caseItem: {
          id: caseData.id,
          caseNo: caseData.token,
          title: `Threat Support: ${caseData.citizenDetails?.name || caseData.citizenName || 'Citizen'}`,
          category: 'Threat Support',
          categoryColor: '#DC2626',
          status: caseData.status,
          priority: caseData.priority,
          timeAgo: `Reported: ${caseData.requestTime}`,
          locationName: caseData.liveLocation?.landmark || 'Incident Site',
          address: caseData.liveLocation?.address || 'Coimbatore',
          latitude: caseData.liveLocation?.latitude || caseData.latitude,
          longitude: caseData.liveLocation?.longitude || caseData.longitude,
          officer: caseData.assignedOfficer?.name || 'Crime Prevention Beat',
          phone: caseData.citizenDetails?.contactNumber || caseData.contactNumber || 'N/A',
          reportedBy: `Citizen Threat Complaint (${caseData.priority} Priority)`,
          desc: `Suspect: ${caseData.suspectName}. Reason: ${caseData.reasonForThreat}. Suspect Contact: ${caseData.suspectContactNumber}. Remarks: ${caseData.additionalRemarks}.`,
          mapX: 48,
          mapY: 54,
          icon: 'warning',
        },
      });
    }
  };

  // Action: Call Phone
  const handleDialPhone = (phone, name) => {
    if (!phone || phone.includes('Unknown') || phone.includes('Not')) {
      Alert.alert('Phone Unavailable', 'No valid contact phone number was provided.');
      return;
    }
    Alert.alert(
      'Dial Contact',
      `Establish departmental telephone link to ${name}?\nNumber: ${phone}`,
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

  // Open Reusable Notify Officer Modal
  const openNotifyModal = (type, item) => {
    setNotifyType(type);
    if (type === 'locked') {
      setSelectedLockedHome(item);
      setSelectedStation(item.jurisdictionStation || policeStationsList[1]);
      setOfficerNameInput(item.assignedOfficer?.name || 'SI R. Selvam');
      setOfficerRankInput(item.assignedOfficer?.rank || 'Sub-Inspector');
      setOfficerPhoneInput(item.assignedOfficer?.phone || '+91 94441 23001');
    } else if (type === 'senior') {
      setSelectedSeniorCitizen(item);
      setSelectedStation(item.assignedStation || policeStationsList[0]);
      setOfficerNameInput(item.assignedOfficer?.name || 'HC K. Lakshmi');
      setOfficerRankInput(item.assignedOfficer?.rank || 'Head Constable');
      setOfficerPhoneInput(item.assignedOfficer?.phone || '+91 91234 56789');
    } else if (type === 'travelling') {
      setSelectedTravelling(item);
      setSelectedStation(policeStationsList[0]);
      setOfficerNameInput(item.assignedOfficer?.name || 'SI M. Karthikeyan');
      setOfficerRankInput(item.assignedOfficer?.rank || 'Sub-Inspector');
      setOfficerPhoneInput(item.assignedOfficer?.phone || '+91 99887 76655');
    } else if (type === 'threat') {
      setSelectedThreat(item);
      setSelectedStation(policeStationsList[1]);
      setOfficerNameInput(item.assignedOfficer?.name || 'SI R. Selvam');
      setOfficerRankInput(item.assignedOfficer?.rank || 'Sub-Inspector');
      setOfficerPhoneInput(item.assignedOfficer?.phone || '+91 94441 23001');
    }
    setNotifyModalVisible(true);
  };

  // Submit Notify Officer
  const handleConfirmNotification = async () => {
    if (!officerNameInput.trim()) {
      Alert.alert('Missing Field', 'Please enter officer name.');
      return;
    }
    try {
      const officerData = {
        name: officerNameInput.trim(),
        rank: officerRankInput.trim(),
        station: selectedStation,
        phone: officerPhoneInput.trim(),
        beatUnit: 'Transit & Safety Patrol',
      };

      if (notifyType === 'locked' && selectedLockedHome) {
        await assignLockedHomeOfficer(selectedLockedHome.id, officerData);
        Alert.alert('Officer Notified', `Notice transmitted to ${officerNameInput} (${selectedStation}).`);
      } else if (notifyType === 'senior' && selectedSeniorCitizen) {
        await assignSeniorCitizenOfficer(selectedSeniorCitizen.id, officerData);
        Alert.alert('Welfare Officer Notified', `Designated ${officerNameInput} for welfare visits.`);
      } else if (notifyType === 'travelling' && selectedTravelling) {
        await notifyOfficerForTravellingSafety(selectedTravelling.id, officerData);
        Alert.alert('Transit Officer Notified', `Patrol vehicle alerted: ${officerNameInput} designated for route watch.`);
      } else if (notifyType === 'threat' && selectedThreat) {
        await notifyOfficerForThreatSupport(selectedThreat.id, officerData);
        Alert.alert('Officer Notified', `Threat inquiry assigned to ${officerNameInput} at ${selectedStation}.`);
      }
      setNotifyModalVisible(false);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Priority color helper
  const getPriorityColor = (p) => {
    switch (p) {
      case 'CRITICAL':
        return { bg: '#FEE2E2', text: '#DC2626', border: '#FECACA' };
      case 'HIGH':
        return { bg: '#FFEDD5', text: '#EA580C', border: '#FED7AA' };
      case 'MEDIUM':
        return { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' };
      case 'LOW':
        return { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' };
      default:
        return { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' };
    }
  };

  // Status color helper for Category A & B
  const getSafetyStatusColor = (status) => {
    switch (status) {
      case 'Request Received':
        return { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' };
      case 'Under Review':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'Officer Assigned':
        return { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF' };
      case 'Assistance in Progress':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'Resolved':
        return { bg: '#F0FDFA', text: '#0F766E', border: '#99F6E4' };
      case 'Closed':
        return { bg: '#F3F4F6', text: '#4B5563', border: '#E5E7EB' };
      default:
        return { bg: '#F4F7FC', text: '#1E293B', border: '#CBD5E1' };
    }
  };

  // Senior Citizen Helpers & Action Handlers
  const getSeniorStatusColor = (status) => {
    switch (status) {
      case 'Registered':
        return { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' };
      case 'Verification Pending':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'Verified':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'Under Monitoring':
        return { bg: '#F0FDF4', text: '#16A34A', border: '#BBF7D0' };
      case 'Closed/Inactive':
      case 'Closed':
        return { bg: '#F3F4F6', text: '#4B5563', border: '#E5E7EB' };
      default:
        return { bg: '#F4F7FC', text: '#1E293B', border: '#CBD5E1' };
    }
  };

  const handleUpdateSeniorStatus = async (id, newStatus) => {
    try {
      await updateSeniorCitizenSafetyStatus(id, newStatus);
      Alert.alert('Status Updated', `Welfare status updated to: ${newStatus}`);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleVerifySenior = async (id) => {
    try {
      await verifySeniorCitizen(id, 'Verified by Beat Welfare Officer during physical inspection.', 'SI R. Selvam');
      Alert.alert('Verification Confirmed', 'Senior citizen residence and contacts verified by police.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleAddSeniorRemark = async (id) => {
    if (!newSeniorRemarkText.trim()) return;
    try {
      await addSeniorCitizenRemark(id, newSeniorRemarkText.trim());
      setNewSeniorRemarkText('');
      Alert.alert('Remark Logged', 'Police welfare note recorded.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleRecordSafetyVisitSubmit = async () => {
    if (!selectedSeniorCitizen) return;
    try {
      const visitData = {
        wellnessRating: visitWellnessRating,
        observations: visitObservations.trim() || 'Routine beat welfare wellness check completed.',
        nextVisitDate: nextVisitDateInput || '2026-10-05',
      };
      await recordSafetyVisit(selectedSeniorCitizen.id, visitData);
      setSafetyVisitModalVisible(false);
      setVisitObservations('');
      Alert.alert('Visit Logged', 'Safety wellness visit recorded in senior citizen dossier.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  // Locked Home Helpers & Action Handlers
  const getLockedHomeStatusColor = (status) => {
    switch (status) {
      case 'Submitted':
        return { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' };
      case 'Verified':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'Assigned':
        return { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF' };
      case 'Surveillance Active':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'Citizen Returned':
        return { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' };
      case 'Closed':
        return { bg: '#F3F4F6', text: '#4B5563', border: '#E5E7EB' };
      default:
        return { bg: '#F4F7FC', text: '#1E293B', border: '#CBD5E1' };
    }
  };

  const handleUpdateLockedStatus = async (id, newStatus) => {
    try {
      await updateLockedHomeStatus(id, newStatus);
      Alert.alert('Status Updated', `Surveillance status updated to: ${newStatus}`);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleToggleCitizenReturn = async (id, currentVal) => {
    try {
      const newVal = !currentVal;
      await toggleCitizenReturned(id, newVal);
      Alert.alert(
        'Return Status Updated',
        newVal
          ? 'Citizen confirmed returned home safely. Surveillance deactivated.'
          : 'Citizen marked as still outstation. Active beat surveillance restored.'
      );
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleAddLockedRemark = async (id) => {
    if (!newLockedRemarkText.trim()) return;
    try {
      await addLockedHomeRemark(id, newLockedRemarkText.trim());
      setNewLockedRemarkText('');
      Alert.alert('Remark Logged', 'Surveillance inspection note recorded.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleQuickPatrolCheck = async (id) => {
    try {
      await recordPatrolLog(id, {
        status: 'Verified & Secure',
        notes: 'Physical lock verification performed. Perimeter and entry points secure.',
      });
      Alert.alert('Patrol Check Recorded', 'Night beat patrol check successfully logged.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBackground }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>

        {/* Top Header */}
        <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={styles.menuIcon}
            onPress={() => navigation.navigate('Menu')}
            activeOpacity={0.7}
          >
            <Ionicons name="menu" size={26} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <LogoSvg width={34} height={34} />
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>CITIZEN SERVICES</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
                COIMBATORE CITY POLICE • PUBLIC SAFETY
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.headerActionBtn, { backgroundColor: colors.iconBoxBackground }]}
            onPress={() => Alert.alert('Citizen Services Hub', 'Centralized monitoring registry for Locked Homes, Senior Citizens, Transit Safety, and Threat Support across Coimbatore police beats.')}
            activeOpacity={0.7}
          >
            <Ionicons name="information-circle-outline" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Main Content Area */}
        {activeTab === 'event_permission' ? (
          <EventPermissionView
            onBackToHub={() => setActiveTab('hub')}
            navigation={navigation}
          />
        ) : activeTab === 'lost_property' ? (
          <LostPropertyView
            onBackToHub={() => setActiveTab('hub')}
            navigation={navigation}
          />
        ) : activeTab === 'sponsors_donations' ? (
          <DonationSponsorView
            onBackToHub={() => setActiveTab('hub')}
            navigation={navigation}
          />
        ) : activeTab === 'incident_info' ? (
          <IncidentInformationView
            onBackToHub={() => setActiveTab('hub')}
            navigation={navigation}
          />
        ) : activeTab === 'women_safety' ? (
          <WomenSafetyView
            onBackToHub={() => setActiveTab('hub')}
            navigation={navigation}
          />
        ) : activeTab === 'complaint_system' ? (
          <ComplaintManagementView
            onBackToHub={() => setActiveTab('hub')}
            navigation={navigation}
          />
        ) : activeTab === 'cyber_fraud' ? (
          <CyberFraudManagementView
            onBackToHub={() => setActiveTab('hub')}
            navigation={navigation}
          />
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
            }
          >

          {/* ========================================================================= */}
          {/* CITIZEN SERVICES HUB                                                      */}
          {/* Logos and titles only — no data clutter                                   */}
          {/* ========================================================================= */}
          {activeTab === 'hub' && (
            <>
              {/* Clean Section Header */}
              <View style={styles.hubHeaderBox}>
                <Text style={[styles.hubSectionTitle, { color: colors.textPrimary }]}>CITIZEN SERVICES</Text>
                <Text style={[styles.hubSectionSubtitle, { color: colors.textMuted }]}>
                  Select a public safety module to view registry details
                </Text>
              </View>

              {/* FEATURE 1: LOCKED HOME SURVEILLANCE */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('locked_home')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('locked_home')}
                  activeOpacity={0.7}
                >
                  <LockedHomeLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Locked Home Surveillance
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color={colors.primary} />
              </TouchableOpacity>

              {/* FEATURE 2: SENIOR CITIZEN WELFARE */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('senior_citizen')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('senior_citizen')}
                  activeOpacity={0.7}
                >
                  <SeniorCitizenLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Senior Citizen Welfare
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#059669" />
              </TouchableOpacity>

              {/* FEATURE 3: UNIFIED SAFETY SUPPORT SERVICES (TRAVELLING + THREAT) */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={handleSafetySupportCardPress}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={handleSafetySupportCardPress}
                  activeOpacity={0.7}
                >
                  <SafetySupportLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Safety Support Services
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#4F46E5" />
              </TouchableOpacity>

              {/* FEATURE 4: EVENT PERMISSION */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('event_permission')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('event_permission')}
                  activeOpacity={0.7}
                >
                  <EventPermissionLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Event Permission
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#0284C7" />
              </TouchableOpacity>

              {/* FEATURE 5: LOST PROPERTY CUSTODY & REGISTRY (MODULE 2) */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('lost_property')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('lost_property')}
                  activeOpacity={0.7}
                >
                  <LostPropertyLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Lost Property Custody & Registry
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#D97706" />
              </TouchableOpacity>

              {/* FEATURE 6: SPONSORS & CIVIC DONATIONS (MODULE 11) */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('sponsors_donations')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('sponsors_donations')}
                  activeOpacity={0.7}
                >
                  <DonationSponsorLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Sponsors & Civic Donations
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#059669" />
              </TouchableOpacity>

              {/* FEATURE 7: INCIDENT INFORMATION (MODULE 08) */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('incident_info')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('incident_info')}
                  activeOpacity={0.7}
                >
                  <IncidentInfoLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Incident Information & Reports
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#EF4444" />
              </TouchableOpacity>

              {/* FEATURE 8: WOMEN'S SAFETY MONITORING (MODULE 03) */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('women_safety')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('women_safety')}
                  activeOpacity={0.7}
                >
                  <WomenSafetyLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Women's Safety Monitoring
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#EC4899" />
              </TouchableOpacity>

              {/* FEATURE 9: POLICE COMPLAINT SYSTEM (CCTNS / CITIZEN GRIEVANCES) */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('complaint_system')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('complaint_system')}
                  activeOpacity={0.7}
                >
                  <ComplaintSystemLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Police Complaint System
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#0284C7" />
              </TouchableOpacity>

              {/* FEATURE 10: CYBER FRAUD QUICK ALERT & FREEZING DESK (MODULE 10) */}
              <TouchableOpacity
                style={[styles.serviceModuleCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => setActiveTab('cyber_fraud')}
                activeOpacity={0.85}
              >
                <TouchableOpacity
                  style={styles.serviceModuleLogoBtn}
                  onPress={() => setActiveTab('cyber_fraud')}
                  activeOpacity={0.7}
                >
                  <CyberFraudLogo size={56} />
                </TouchableOpacity>
                <View style={styles.serviceModuleContent}>
                  <Text style={[styles.serviceModuleTitle, { color: colors.textPrimary }]}>
                    Cyber Fraud Quick Alert & Freezing Desk
                  </Text>
                </View>
                <Ionicons name="chevron-forward-circle" size={24} color="#06B6D4" />
              </TouchableOpacity>
            </>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: LOCKED HOME SURVEILLANCE                                          */}
          {/* ========================================================================= */}
          {activeTab === 'locked_home' && (
            <>
              {/* Back to Citizen Services Navigation */}
              <TouchableOpacity
                style={[styles.backNavRow, { backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2F6', borderColor: colors.border }]}
                onPress={() => setActiveTab('hub')}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={16} color={colors.primary} />
                <Text style={[styles.backNavText, { color: colors.primary }]}>Back to Citizen Services</Text>
              </TouchableOpacity>
              <View style={styles.moduleHeaderBox}>
                <View style={styles.moduleHeaderTop}>
                  <LockedHomeLogo size={36} />
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>
                      Locked Home Surveillance Registry
                    </Text>
                    <Text style={[styles.moduleSubtitle, { color: colors.textMuted }]}>
                      Vacation registry & night beat checks • {filteredLockedHomes.length} registered
                    </Text>
                  </View>
                </View>
              </View>

              <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <Ionicons name="search-outline" size={18} color={colors.textMuted} />
                <TextInput
                  style={[styles.searchInput, { color: colors.textDark }]}
                  placeholder="Search citizen name, phone, token, destination..."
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

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsRow}>
                {['ALL', ...LOCKED_HOME_STATUSES].map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.filterPill,
                      { backgroundColor: colors.cardBackground, borderColor: colors.border },
                      lockedStatusFilter === st && [styles.activeFilterPill, { backgroundColor: colors.primary, borderColor: colors.primary }],
                    ]}
                    onPress={() => setLockedStatusFilter(st)}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        { color: colors.textMuted },
                        lockedStatusFilter === st && styles.activeFilterPillText,
                      ]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {filteredLockedHomes.map((item) => {
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.cardItem, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                    onPress={() => setSelectedLockedHome(item)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardItemTop}>
                      <View>
                        <Text style={[styles.tokenText, { color: colors.textPrimary }]}>{item.token}</Text>
                        <Text style={[styles.submissionDateText, { color: colors.textMuted }]}>
                          Submitted: {item.submissionDate}
                        </Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                        <Text style={[styles.statusBadgeText, { color: '#1D4ED8' }]}>{item.currentStatus}</Text>
                      </View>
                    </View>

                    <View style={styles.citizenRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.citizenName, { color: colors.textDark }]}>{item.citizenName}</Text>
                        <Text style={[styles.citizenAddress, { color: colors.textMuted }]} numberOfLines={2}>
                          {item.houseAddress}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={[styles.phoneQuickBtn, { backgroundColor: colors.iconBoxBackground }]}
                        onPress={() => handleDialPhone(item.contactNumber, item.citizenName)}
                      >
                        <Ionicons name="call" size={15} color="#059669" />
                        <Text style={styles.phoneQuickText}>Call</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={[styles.travelBanner, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
                      <Text style={[styles.travelBannerText, { color: colors.textDark }]}>
                        ✈️ {item.travelLocation} • {item.travelPurpose}
                      </Text>
                      <Text style={[styles.dateSubText, { color: colors.textMuted }]}>
                        {item.fromDate} → {item.endDate}
                      </Text>
                    </View>

                    <View style={[styles.cardButtonsRow, { borderTopColor: colors.border }]}>
                      <TouchableOpacity style={styles.cardSecondaryBtn} onPress={() => handleViewOnMap(item, 'locked')}>
                        <Ionicons name="map-outline" size={14} color={colors.primary} />
                        <Text style={[styles.cardSecondaryBtnText, { color: colors.primary }]}>View on Map</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.cardPrimaryBtn, { backgroundColor: colors.primary }]} onPress={() => setSelectedLockedHome(item)}>
                        <Text style={styles.cardPrimaryBtnText}>Manage Request</Text>
                        <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: SENIOR CITIZEN CARE                                               */}
          {/* ========================================================================= */}
          {activeTab === 'senior_citizen' && (
            <>
              {/* Back to Citizen Services Navigation */}
              <TouchableOpacity
                style={[styles.backNavRow, { backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2F6', borderColor: colors.border }]}
                onPress={() => setActiveTab('hub')}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={16} color={colors.primary} />
                <Text style={[styles.backNavText, { color: colors.primary }]}>Back to Citizen Services</Text>
              </TouchableOpacity>
              <View style={styles.moduleHeaderBox}>
                <View style={styles.moduleHeaderTop}>
                  <SeniorCitizenLogo size={36} />
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>
                      Senior Citizen Welfare Directory
                    </Text>
                    <Text style={[styles.moduleSubtitle, { color: colors.textMuted }]}>
                      Daily wellness monitoring & vulnerable resident protection • {filteredSeniorCitizens.length} enrolled
                    </Text>
                  </View>
                </View>
              </View>

              <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <Ionicons name="search-outline" size={18} color={colors.textMuted} />
                <TextInput
                  style={[styles.searchInput, { color: colors.textDark }]}
                  placeholder="Search by senior name, age, phone, address, landmark..."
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

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsRow}>
                {['ALL', ...SENIOR_CITIZEN_STATUSES].map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.filterPill,
                      { backgroundColor: colors.cardBackground, borderColor: colors.border },
                      seniorStatusFilter === st && [styles.activeFilterPill, { backgroundColor: '#047857', borderColor: '#047857' }],
                    ]}
                    onPress={() => setSeniorStatusFilter(st)}
                  >
                    <Text style={[styles.filterPillText, { color: colors.textMuted }, seniorStatusFilter === st && styles.activeFilterPillText]}>
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {filteredSeniorCitizens.map((item) => {
                const isLivingAlone = item.livingStatus === 'Alone';
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.cardItem,
                      { backgroundColor: colors.cardBackground, borderColor: colors.border },
                      isLivingAlone && { borderLeftWidth: 4, borderLeftColor: '#DC2626' },
                    ]}
                    onPress={() => setSelectedSeniorCitizen(item)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardItemTop}>
                      <Text style={[styles.tokenText, { color: colors.textPrimary }]}>{item.regId}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                        <Text style={[styles.statusBadgeText, { color: '#047857' }]}>{item.safetyStatus}</Text>
                      </View>
                    </View>

                    <View style={styles.seniorProfileRow}>
                      <View style={[styles.avatarCircle, { backgroundColor: isLivingAlone ? '#FEE2E2' : '#EFF6FF' }]}>
                        <Ionicons name="person" size={22} color={isLivingAlone ? '#DC2626' : '#2563EB'} />
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Text style={[styles.citizenName, { color: colors.textDark }]}>{item.name}</Text>
                          <View style={styles.ageBadge}><Text style={styles.ageBadgeText}>{item.age} yrs</Text></View>
                        </View>
                        {isLivingAlone ? (
                          <View style={styles.aloneAlertTag}>
                            <Ionicons name="warning" size={12} color="#DC2626" />
                            <Text style={styles.aloneAlertTagText}>LIVING ALONE • HIGH WATCH</Text>
                          </View>
                        ) : (
                          <View style={styles.familyTag}>
                            <Ionicons name="people" size={12} color="#2563EB" />
                            <Text style={styles.familyTagText}>With Family / Spouse</Text>
                          </View>
                        )}
                      </View>
                      <TouchableOpacity
                        style={[styles.phoneQuickBtn, { backgroundColor: colors.iconBoxBackground }]}
                        onPress={() => handleDialPhone(item.contactNumber, item.name)}
                      >
                        <Ionicons name="call" size={15} color="#059669" />
                        <Text style={styles.phoneQuickText}>Call</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={[styles.citizenAddress, { color: colors.textMuted }]}>📍 {item.address}</Text>

                    <View style={[styles.cardButtonsRow, { borderTopColor: colors.border }]}>
                      <TouchableOpacity style={styles.cardSecondaryBtn} onPress={() => handleViewOnMap(item, 'senior')}>
                        <Ionicons name="map-outline" size={14} color="#047857" />
                        <Text style={[styles.cardSecondaryBtnText, { color: '#047857' }]}>View on Map</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.cardPrimaryBtn, { backgroundColor: '#047857' }]} onPress={() => setSelectedSeniorCitizen(item)}>
                        <Text style={styles.cardPrimaryBtnText}>Complete Profile</Text>
                        <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </>
          )}

          {/* ========================================================================= */}
          {/* TAB: UNIFIED SAFETY SUPPORT SERVICES (CATEGORY A & CATEGORY B)           */}
          {/* ========================================================================= */}
          {activeTab === 'safety_support' && (
            <>
              {/* Back to Citizen Services Navigation */}
              <TouchableOpacity
                style={[styles.backNavRow, { backgroundColor: isDarkMode ? colors.headerBackground : '#EEF2FF', borderColor: '#C7D2FE' }]}
                onPress={() => setActiveTab('hub')}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={16} color="#4F46E5" />
                <Text style={[styles.backNavText, { color: '#4F46E5' }]}>Back to Citizen Services</Text>
              </TouchableOpacity>

              {/* Header Box */}
              <View style={styles.moduleHeaderBox}>
                <View style={styles.moduleHeaderTop}>
                  <SafetySupportLogo size={40} />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>
                        {safetySubCategory === 'TRAVELLING' ? 'Travelling Safety Registry' : 'General Safety Support Registry'}
                      </Text>
                      <View style={[styles.statusBadge, { backgroundColor: safetySubCategory === 'TRAVELLING' ? '#EEF2FF' : '#FEE2E2', borderColor: safetySubCategory === 'TRAVELLING' ? '#C7D2FE' : '#FECACA' }]}>
                        <Text style={[styles.statusBadgeText, { color: safetySubCategory === 'TRAVELLING' ? '#4338CA' : '#DC2626' }]}>
                          {safetySubCategory === 'TRAVELLING' ? 'CATEGORY A' : 'CATEGORY B'}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.moduleSubtitle, { color: colors.textMuted }]}>
                      {safetySubCategory === 'TRAVELLING'
                        ? `Category A: Transit tracking & lone commuter escort • ${filteredTravelling.length} active`
                        : `Category B: Threat response, anti-stalking & harassment • ${filteredThreat.length} active`}
                    </Text>
                  </View>
                </View>
              </View>

              {/* 2-Pill Segmented Switcher: Travelling Safety (Cat A) vs General Safety Support (Cat B) */}
              <View style={[styles.subCategoryRow, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <TouchableOpacity
                  style={[
                    styles.subCategoryBtn,
                    safetySubCategory === 'TRAVELLING' && [styles.activeSubCategoryBtn, { backgroundColor: '#4F46E5' }],
                  ]}
                  onPress={() => setSafetySubCategory('TRAVELLING')}
                >
                  <Ionicons
                    name="navigate"
                    size={14}
                    color={safetySubCategory === 'TRAVELLING' ? '#FFFFFF' : colors.textMuted}
                  />
                  <Text style={[styles.subCategoryBtnText, { color: safetySubCategory === 'TRAVELLING' ? '#FFFFFF' : colors.textMuted }]}>
                    Travelling Safety ({filteredTravelling.length})
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.subCategoryBtn,
                    safetySubCategory === 'THREAT' && [styles.activeSubCategoryBtn, { backgroundColor: '#DC2626' }],
                  ]}
                  onPress={() => setSafetySubCategory('THREAT')}
                >
                  <Ionicons
                    name="warning"
                    size={14}
                    color={safetySubCategory === 'THREAT' ? '#FFFFFF' : colors.textMuted}
                  />
                  <Text style={[styles.subCategoryBtnText, { color: safetySubCategory === 'THREAT' ? '#FFFFFF' : colors.textMuted }]}>
                    General Safety Support ({filteredThreat.length})
                  </Text>
                </TouchableOpacity>
              </View>

              {/* VIEW 1: CATEGORY A — TRAVELLING SAFETY */}
              {safetySubCategory === 'TRAVELLING' && (
                <>
                  {/* Search Bar */}
                  <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                    <Ionicons name="search-outline" size={18} color={colors.textMuted} />
                    <TextInput
                      style={[styles.searchInput, { color: colors.textDark }]}
                      placeholder="Search commuter name, phone, destination, route..."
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

                  {/* Priority Filter */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsRow}>
                    {['ALL', ...PRIORITY_LEVELS].map((pr) => (
                      <TouchableOpacity
                        key={pr}
                        style={[
                          styles.filterPill,
                          { backgroundColor: colors.cardBackground, borderColor: colors.border },
                          trvPriorityFilter === pr && [styles.activeFilterPill, { backgroundColor: '#4F46E5', borderColor: '#4F46E5' }],
                        ]}
                        onPress={() => setTrvPriorityFilter(pr)}
                      >
                        <Text style={[styles.filterPillText, { color: colors.textMuted }, trvPriorityFilter === pr && styles.activeFilterPillText]}>
                          Priority: {pr}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  {/* Status Filter */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.filterPillsRow, { marginTop: -4 }]}>
                    {['ALL', ...SAFETY_SUPPORT_STATUSES].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.filterPill,
                          { backgroundColor: colors.cardBackground, borderColor: colors.border },
                          trvStatusFilter === st && [styles.activeFilterPill, { backgroundColor: colors.primary, borderColor: colors.primary }],
                        ]}
                        onPress={() => setTrvStatusFilter(st)}
                      >
                        <Text style={[styles.filterPillText, { color: colors.textMuted }, trvStatusFilter === st && styles.activeFilterPillText]}>
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  {filteredTravelling.length === 0 ? (
                    <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                      <Ionicons name="navigate-circle-outline" size={40} color={colors.textMuted} />
                      <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Travelling Requests Found</Text>
                      <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>No records match current filter criteria.</Text>
                    </View>
                  ) : (
                    filteredTravelling.map((item) => {
                      const pStyle = getPriorityColor(item.priority);
                      const sStyle = getSafetyStatusColor(item.status);
                      const isAlone = item.travellingAlone;

                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={[
                            styles.cardItem,
                            { backgroundColor: colors.cardBackground, borderColor: colors.border },
                            isAlone && { borderLeftWidth: 4, borderLeftColor: '#EA580C' },
                          ]}
                          onPress={() => setSelectedTravelling(item)}
                          activeOpacity={0.85}
                        >
                          <View style={styles.cardItemTop}>
                            <View>
                              <Text style={[styles.tokenText, { color: colors.textPrimary }]}>{item.token}</Text>
                              <Text style={[styles.submissionDateText, { color: colors.textMuted }]}>
                                {item.travelDate} at {item.travelTime}
                              </Text>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 6 }}>
                              <View style={[styles.statusBadge, { backgroundColor: pStyle.bg, borderColor: pStyle.border }]}>
                                <Text style={[styles.statusBadgeText, { color: pStyle.text }]}>{item.priority}</Text>
                              </View>
                              <View style={[styles.statusBadge, { backgroundColor: sStyle.bg, borderColor: sStyle.border }]}>
                                <Text style={[styles.statusBadgeText, { color: sStyle.text }]}>{item.status}</Text>
                              </View>
                            </View>
                          </View>

                          <View style={styles.citizenRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={[styles.citizenName, { color: colors.textDark }]}>{item.citizenName}</Text>
                              {isAlone ? (
                                <View style={[styles.aloneAlertTag, { backgroundColor: '#FFEDD5' }]}>
                                  <Ionicons name="alert-circle" size={12} color="#EA580C" />
                                  <Text style={[styles.aloneAlertTagText, { color: '#EA580C' }]}>TRAVELLING ALONE</Text>
                                </View>
                              ) : (
                                <View style={styles.familyTag}>
                                  <Ionicons name="people" size={12} color="#2563EB" />
                                  <Text style={styles.familyTagText}>With Someone</Text>
                                </View>
                              )}
                            </View>

                            <TouchableOpacity
                              style={[styles.phoneQuickBtn, { backgroundColor: colors.iconBoxBackground }]}
                              onPress={() => handleDialPhone(item.contactNumber, item.citizenName)}
                            >
                              <Ionicons name="call" size={15} color="#059669" />
                              <Text style={styles.phoneQuickText}>Call</Text>
                            </TouchableOpacity>
                          </View>

                          <View style={[styles.travelBanner, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <Ionicons name="navigate" size={15} color="#4F46E5" />
                              <Text style={[styles.travelBannerText, { color: colors.textDark }]} numberOfLines={1}>
                                {item.startingLocation} → {item.destination}
                              </Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                              <Text style={[styles.dateSubText, { color: colors.textMuted }]}>
                                Mode: {item.modeOfTravel}
                              </Text>
                              <Text style={[styles.dateSubText, { color: '#4F46E5', fontWeight: '700' }]}>
                                Arrival: ~{item.expectedArrival}
                              </Text>
                            </View>
                          </View>

                          <Text style={[styles.citizenAddress, { color: colors.textMuted }]} numberOfLines={2}>
                            ⚠️ Concern: {item.safetyConcern}
                          </Text>
                          <Text style={[styles.dateSubText, { color: colors.textMuted, marginTop: 4 }]} numberOfLines={1}>
                            📍 Live: {item.liveLocation.address} ({item.liveLocation.lastUpdated})
                          </Text>

                          <View style={[styles.cardButtonsRow, { borderTopColor: colors.border }]}>
                            <TouchableOpacity style={styles.cardSecondaryBtn} onPress={() => handleViewOnMap(item, 'travelling')}>
                              <Ionicons name="map-outline" size={14} color="#4F46E5" />
                              <Text style={[styles.cardSecondaryBtnText, { color: '#4F46E5' }]}>View on Map</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.cardPrimaryBtn, { backgroundColor: '#4F46E5' }]} onPress={() => setSelectedTravelling(item)}>
                              <Text style={styles.cardPrimaryBtnText}>Complete Details</Text>
                              <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                            </TouchableOpacity>
                          </View>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </>
              )}

              {/* VIEW 2: CATEGORY B — THREAT & GENERAL SAFETY SUPPORT */}
              {safetySubCategory === 'THREAT' && (
                <>
                  {/* Search Bar */}
                  <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                    <Ionicons name="search-outline" size={18} color={colors.textMuted} />
                    <TextInput
                      style={[styles.searchInput, { color: colors.textDark }]}
                      placeholder="Search citizen name, suspect name, threat reason, location..."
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

                  {/* Priority Filter */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsRow}>
                    {['ALL', ...PRIORITY_LEVELS].map((pr) => (
                      <TouchableOpacity
                        key={pr}
                        style={[
                          styles.filterPill,
                          { backgroundColor: colors.cardBackground, borderColor: colors.border },
                          thtPriorityFilter === pr && [styles.activeFilterPill, { backgroundColor: '#DC2626', borderColor: '#DC2626' }],
                        ]}
                        onPress={() => setThtPriorityFilter(pr)}
                      >
                        <Text style={[styles.filterPillText, { color: colors.textMuted }, thtPriorityFilter === pr && styles.activeFilterPillText]}>
                          Priority: {pr}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  {/* Status Filter */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.filterPillsRow, { marginTop: -4 }]}>
                    {['ALL', ...SAFETY_SUPPORT_STATUSES].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.filterPill,
                          { backgroundColor: colors.cardBackground, borderColor: colors.border },
                          thtStatusFilter === st && [styles.activeFilterPill, { backgroundColor: colors.primary, borderColor: colors.primary }],
                        ]}
                        onPress={() => setThtStatusFilter(st)}
                      >
                        <Text style={[styles.filterPillText, { color: colors.textMuted }, thtStatusFilter === st && styles.activeFilterPillText]}>
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  {filteredThreat.length === 0 ? (
                    <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                      <Ionicons name="shield-outline" size={40} color={colors.textMuted} />
                      <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Threat Reports Found</Text>
                      <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>No records match current filter criteria.</Text>
                    </View>
                  ) : (
                    filteredThreat.map((item) => {
                      const pStyle = getPriorityColor(item.priority);
                      const sStyle = getSafetyStatusColor(item.status);

                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={[
                            styles.cardItem,
                            { backgroundColor: colors.cardBackground, borderColor: colors.border },
                            (item.priority === 'CRITICAL' || item.priority === 'HIGH') && { borderLeftWidth: 4, borderLeftColor: '#DC2626' },
                          ]}
                          onPress={() => setSelectedThreat(item)}
                          activeOpacity={0.85}
                        >
                          <View style={styles.cardItemTop}>
                            <View>
                              <Text style={[styles.tokenText, { color: colors.textPrimary }]}>{item.token}</Text>
                              <Text style={[styles.submissionDateText, { color: colors.textMuted }]}>
                                Request Time: {item.requestTime}
                              </Text>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 6 }}>
                              <View style={[styles.statusBadge, { backgroundColor: pStyle.bg, borderColor: pStyle.border }]}>
                                <Text style={[styles.statusBadgeText, { color: pStyle.text }]}>{item.priority}</Text>
                              </View>
                              <View style={[styles.statusBadge, { backgroundColor: sStyle.bg, borderColor: sStyle.border }]}>
                                <Text style={[styles.statusBadgeText, { color: sStyle.text }]}>{item.status}</Text>
                              </View>
                            </View>
                          </View>

                          <View style={styles.citizenRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={[styles.citizenName, { color: colors.textDark }]}>
                                {item.citizenDetails?.name || item.citizenName || 'Citizen'} ({item.citizenDetails?.gender || 'N/A'}, {item.citizenDetails?.age || ''}y)
                              </Text>
                              <Text style={[styles.citizenAddress, { color: colors.textMuted }]}>
                                📍 {item.liveLocation?.address || item.currentLocation || 'Location on file'}
                              </Text>
                            </View>

                            <TouchableOpacity
                              style={[styles.phoneQuickBtn, { backgroundColor: colors.iconBoxBackground }]}
                              onPress={() => handleDialPhone(item.citizenDetails?.contactNumber || item.contactNumber, item.citizenDetails?.name || item.citizenName)}
                            >
                              <Ionicons name="call" size={15} color="#059669" />
                              <Text style={styles.phoneQuickText}>Call</Text>
                            </TouchableOpacity>
                          </View>

                          <View style={[styles.travelBanner, { backgroundColor: isDarkMode ? colors.headerBackground : '#FEF2F2' }]}>
                            <Text style={[styles.travelBannerText, { color: '#DC2626' }]} numberOfLines={1}>
                              🚨 Suspect: {item.suspectName || item.suspectDetails?.name || 'Unknown'}
                            </Text>
                            <Text style={[styles.dateSubText, { color: colors.textDark, marginTop: 3 }]} numberOfLines={2}>
                              Reason: {item.reasonForThreat || item.suspectDetails?.threatReason || 'Support Request'}
                            </Text>
                          </View>

                          {(item.suspectContactNumber || item.suspectDetails?.contactNumber) && !(item.suspectContactNumber || item.suspectDetails?.contactNumber).includes('Unknown') && !(item.suspectContactNumber || item.suspectDetails?.contactNumber).includes('Not Known') && (
                            <Text style={[styles.dateSubText, { color: '#B91C1C', fontWeight: '700', marginBottom: 6 }]}>
                              📞 Suspect Contact: {item.suspectContactNumber || item.suspectDetails?.contactNumber}
                            </Text>
                          )}

                          <Text style={[styles.assignedOfficerText, { color: colors.textMuted }]}>
                            👮 Officer: {item.assignedOfficer ? `${item.assignedOfficer.name} (${item.assignedOfficer.station})` : 'Unassigned (Awaiting Desk Notification)'}
                          </Text>

                          <View style={[styles.cardButtonsRow, { borderTopColor: colors.border }]}>
                            <TouchableOpacity style={styles.cardSecondaryBtn} onPress={() => handleViewOnMap(item, 'threat')}>
                              <Ionicons name="map-outline" size={14} color="#DC2626" />
                              <Text style={[styles.cardSecondaryBtnText, { color: '#DC2626' }]}>View on Map</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.cardPrimaryBtn, { backgroundColor: '#DC2626' }]} onPress={() => setSelectedThreat(item)}>
                              <Text style={styles.cardPrimaryBtnText}>Complete Request</Text>
                              <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                            </TouchableOpacity>
                          </View>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </>
              )}
            </>
          )}

          </ScrollView>
        )}

        {/* ========================================================================= */}
        {/* MODAL 1: COMPLETE DOSSIER FOR CATEGORY A (TRAVELLING SAFETY)              */}
        {/* ========================================================================= */}
        <Modal
          visible={!!selectedTravelling}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedTravelling(null)}
        >
          {selectedTravelling && (
            <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                <View>
                  <Text style={[styles.modalHeaderTitle, { color: '#4F46E5' }]}>
                    TRAVELLING SAFETY DOSSIER
                  </Text>
                  <Text style={[styles.modalHeaderSubtitle, { color: colors.textMuted }]}>
                    {selectedTravelling.token} • Transit Route Escort
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                  onPress={() => setSelectedTravelling(null)}
                >
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Priority & Status Banner */}
                {(() => {
                  const pStyle = getPriorityColor(selectedTravelling.priority);
                  const sStyle = getSafetyStatusColor(selectedTravelling.status);
                  return (
                    <View style={[styles.dossierStatusBanner, { backgroundColor: sStyle.bg, borderColor: sStyle.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierStatusLabel, { color: sStyle.text }]}>TRANSIT STATUS</Text>
                        <Text style={[styles.dossierStatusValue, { color: sStyle.text }]}>
                          {selectedTravelling.status}
                        </Text>
                      </View>
                      <View style={[styles.alonePillDossier, { backgroundColor: pStyle.bg, borderColor: pStyle.border }]}>
                        <Ionicons name="shield" size={14} color={pStyle.text} />
                        <Text style={[styles.alonePillDossierText, { color: pStyle.text }]}>
                          {selectedTravelling.priority} PRIORITY
                        </Text>
                      </View>
                    </View>
                  );
                })()}

                {/* Section 1: Commuter & Route Telemetry */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="navigate-outline" size={18} color="#4F46E5" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>1. Commuter & Route Telemetry</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Citizen Name:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedTravelling.citizenName}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Contact Number:</Text>
                    <TouchableOpacity
                      style={styles.clickablePhone}
                      onPress={() => handleDialPhone(selectedTravelling.contactNumber, selectedTravelling.citizenName)}
                    >
                      <Text style={[styles.clickablePhoneText, { color: '#4F46E5' }]}>{selectedTravelling.contactNumber} 📞</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Starting Location:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>{selectedTravelling.startingLocation}</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Destination:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedTravelling.destination}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Travel Schedule:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedTravelling.travelDate} at {selectedTravelling.travelTime} (Expected Arrival: {selectedTravelling.expectedArrival})
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Mode of Travel:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedTravelling.modeOfTravel}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Travelling Status:</Text>
                    <Text style={[styles.dossierVal, { color: selectedTravelling.travellingAlone ? '#EA580C' : '#2563EB', fontWeight: '700' }]}>
                      {selectedTravelling.travellingAlone ? '⚠️ Travelling Alone' : 'Travelling with Someone'}
                    </Text>
                  </View>
                </View>

                {/* Section 2: Live Location & Tactical Map */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="location-outline" size={18} color="#4F46E5" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>2. Live Geolocation & Coordinates</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Live GPS Address:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>{selectedTravelling.liveLocation.address}</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Landmark & Accuracy:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedTravelling.liveLocation.landmark} ({selectedTravelling.liveLocation.accuracy}) • Last updated {selectedTravelling.liveLocation.lastUpdated}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.mapActionButton, { backgroundColor: '#4F46E5' }]}
                    onPress={() => {
                      setSelectedTravelling(null);
                      handleViewOnMap(selectedTravelling, 'travelling');
                    }}
                  >
                    <Ionicons name="map" size={16} color="#FFFFFF" />
                    <Text style={styles.mapActionButtonText}>View Live Commuter Location on Map</Text>
                  </TouchableOpacity>
                </View>

                {/* Section 3: Safety Concern & Emergency Contact */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="alert-circle-outline" size={18} color="#4F46E5" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>3. Safety Concern & Emergency Contact</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Reported Safety Concern:</Text>
                    <Text style={[styles.dossierVal, { color: '#B91C1C', fontWeight: '600' }]}>
                      {selectedTravelling.safetyConcern}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Emergency Contact:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedTravelling.emergencyContact?.name} ({selectedTravelling.emergencyContact?.relation})
                    </Text>
                    <TouchableOpacity
                      style={styles.clickablePhone}
                      onPress={() => handleDialPhone(selectedTravelling.emergencyContact?.phone, selectedTravelling.emergencyContact?.name)}
                    >
                      <Text style={[styles.clickablePhoneText, { color: '#047857' }]}>{selectedTravelling.emergencyContact?.phone} 📞</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Section 4: Assigned / Notified Officer */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="shield-checkmark-outline" size={18} color="#4F46E5" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>4. Officer Notification & Station</Text>
                  </View>

                  {selectedTravelling.assignedOfficer ? (
                    <>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Notified Officer:</Text>
                        <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                          {selectedTravelling.assignedOfficer.name} ({selectedTravelling.assignedOfficer.rank})
                        </Text>
                      </View>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Station & Unit:</Text>
                        <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                          {selectedTravelling.assignedOfficer.station} • {selectedTravelling.assignedOfficer.beatUnit}
                        </Text>
                      </View>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Officer Phone:</Text>
                        <TouchableOpacity
                          style={styles.clickablePhone}
                          onPress={() => handleDialPhone(selectedTravelling.assignedOfficer.phone, selectedTravelling.assignedOfficer.name)}
                        >
                          <Text style={[styles.clickablePhoneText, { color: '#4F46E5' }]}>{selectedTravelling.assignedOfficer.phone} 📞</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    <Text style={[styles.unassignedNotice, { color: '#D97706' }]}>
                      ⚠️ No officer currently notified. Use button below to notify patrol unit.
                    </Text>
                  )}

                  <TouchableOpacity
                    style={[styles.reassignBtn, { backgroundColor: colors.iconBoxBackground, borderColor: colors.border }]}
                    onPress={() => openNotifyModal('travelling', selectedTravelling)}
                  >
                    <Ionicons name="notifications-outline" size={16} color="#4F46E5" />
                    <Text style={[styles.reassignBtnText, { color: '#4F46E5' }]}>
                      {selectedTravelling.assignedOfficer ? 'Re-notify / Change Officer' : 'Notify Concerned Officer'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Section 5: Action & Response History */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="time-outline" size={18} color="#4F46E5" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>5. Response / Action History</Text>
                  </View>

                  {selectedTravelling.actionHistory?.map((act) => (
                    <View key={act.id} style={[styles.patrolLogItem, { borderBottomColor: colors.border }]}>
                      <View style={styles.patrolLogTop}>
                        <Text style={[styles.patrolDate, { color: colors.textDark }]}>{act.action}</Text>
                        <Text style={[styles.remarkTime, { color: colors.textMuted }]}>{act.timestamp}</Text>
                      </View>
                      <Text style={[styles.patrolOfficer, { color: '#4F46E5' }]}>By: {act.performedBy}</Text>
                      <Text style={[styles.patrolNotes, { color: colors.textDark }]}>{act.details}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </SafeAreaView>
          )}
        </Modal>

        {/* ========================================================================= */}
        {/* MODAL 2: COMPLETE DOSSIER FOR CATEGORY B (THREAT / GENERAL SAFETY)        */}
        {/* ========================================================================= */}
        <Modal
          visible={!!selectedThreat}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedThreat(null)}
        >
          {selectedThreat && (
            <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                <View>
                  <Text style={[styles.modalHeaderTitle, { color: '#DC2626' }]}>
                    THREAT & SAFETY SUPPORT DOSSIER
                  </Text>
                  <Text style={[styles.modalHeaderSubtitle, { color: colors.textMuted }]}>
                    {selectedThreat.token} • Anti-Harassment & Protection
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                  onPress={() => setSelectedThreat(null)}
                >
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Priority & Status Banner */}
                {(() => {
                  const pStyle = getPriorityColor(selectedThreat.priority);
                  const sStyle = getSafetyStatusColor(selectedThreat.status);
                  return (
                    <View style={[styles.dossierStatusBanner, { backgroundColor: sStyle.bg, borderColor: sStyle.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierStatusLabel, { color: sStyle.text }]}>INCIDENT STATUS</Text>
                        <Text style={[styles.dossierStatusValue, { color: sStyle.text }]}>
                          {selectedThreat.status}
                        </Text>
                      </View>
                      <View style={[styles.alonePillDossier, { backgroundColor: pStyle.bg, borderColor: pStyle.border }]}>
                        <Ionicons name="warning" size={14} color={pStyle.text} />
                        <Text style={[styles.alonePillDossierText, { color: pStyle.text }]}>
                          {selectedThreat.priority} PRIORITY
                        </Text>
                      </View>
                    </View>
                  );
                })()}

                {/* Section 1: Citizen Details */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="person-outline" size={18} color="#DC2626" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>1. Citizen Details</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Full Name:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedThreat.citizenDetails?.name || selectedThreat.citizenName} ({selectedThreat.citizenDetails?.gender || 'N/A'}, {selectedThreat.citizenDetails?.age || ''} years)
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Contact Phone:</Text>
                    <TouchableOpacity
                      style={styles.clickablePhone}
                      onPress={() => handleDialPhone(selectedThreat.citizenDetails?.contactNumber || selectedThreat.contactNumber, selectedThreat.citizenDetails?.name || selectedThreat.citizenName)}
                    >
                      <Text style={[styles.clickablePhoneText, { color: '#DC2626' }]}>{selectedThreat.citizenDetails?.contactNumber || selectedThreat.contactNumber} 📞</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Residential Address:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>{selectedThreat.citizenDetails?.address || selectedThreat.currentLocation || 'N/A'}</Text>
                  </View>
                </View>

                {/* Section 2: Live Location */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="location-outline" size={18} color="#DC2626" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>2. Current / Live Incident Location</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Incident Site Address:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>{selectedThreat.liveLocation?.address || selectedThreat.currentLocation}</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Landmark:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedThreat.liveLocation?.landmark || 'Reported Spot'} (Updated: {selectedThreat.liveLocation?.lastUpdated || 'Recent'})
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.mapActionButton, { backgroundColor: '#DC2626' }]}
                    onPress={() => {
                      setSelectedThreat(null);
                      handleViewOnMap(selectedThreat, 'threat');
                    }}
                  >
                    <Ionicons name="map" size={16} color="#FFFFFF" />
                    <Text style={styles.mapActionButtonText}>View Incident Location on Tactical Map</Text>
                  </TouchableOpacity>
                </View>

                {/* Section 3: Suspect Profile & Threat Intelligence */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>3. Suspect & Threat Intelligence</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Suspect Name / Description:</Text>
                    <Text style={[styles.dossierVal, { color: '#B91C1C', fontWeight: '700' }]}>
                      {selectedThreat.suspectName || selectedThreat.suspectDetails?.name || 'Unknown Subject'}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Suspect Contact Number:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedThreat.suspectContactNumber || selectedThreat.suspectDetails?.contactNumber || 'Not Known'}
                    </Text>
                    {(selectedThreat.suspectContactNumber || selectedThreat.suspectDetails?.contactNumber) && !(selectedThreat.suspectContactNumber || selectedThreat.suspectDetails?.contactNumber).includes('Unknown') && !(selectedThreat.suspectContactNumber || selectedThreat.suspectDetails?.contactNumber).includes('Not Known') && (
                      <TouchableOpacity
                        style={styles.clickablePhone}
                        onPress={() => handleDialPhone(selectedThreat.suspectContactNumber || selectedThreat.suspectDetails?.contactNumber, 'Suspect Number')}
                      >
                        <Text style={[styles.clickablePhoneText, { color: '#DC2626' }]}>Dial Suspect Number 📞</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Reason for Threat / Support:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>{selectedThreat.reasonForThreat || selectedThreat.suspectDetails?.threatReason || 'N/A'}</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Additional Citizen Remarks:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>{selectedThreat.additionalRemarks || 'None'}</Text>
                  </View>
                </View>

                {/* Section 4: Officer Notification */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="shield-outline" size={18} color="#DC2626" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>4. Officer Notification & Station</Text>
                  </View>

                  {selectedThreat.assignedOfficer ? (
                    <>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Designated Officer:</Text>
                        <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                          {selectedThreat.assignedOfficer.name} ({selectedThreat.assignedOfficer.rank})
                        </Text>
                      </View>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Station Jurisdiction:</Text>
                        <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                          {selectedThreat.assignedOfficer.station} • {selectedThreat.assignedOfficer.beatUnit}
                        </Text>
                      </View>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Officer Phone:</Text>
                        <TouchableOpacity
                          style={styles.clickablePhone}
                          onPress={() => handleDialPhone(selectedThreat.assignedOfficer.phone, selectedThreat.assignedOfficer.name)}
                        >
                          <Text style={[styles.clickablePhoneText, { color: '#DC2626' }]}>{selectedThreat.assignedOfficer.phone} 📞</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    <Text style={[styles.unassignedNotice, { color: '#D97706' }]}>
                      ⚠️ No officer currently notified. Use button below to notify beat patrol.
                    </Text>
                  )}

                  <TouchableOpacity
                    style={[styles.reassignBtn, { backgroundColor: colors.iconBoxBackground, borderColor: colors.border }]}
                    onPress={() => openNotifyModal('threat', selectedThreat)}
                  >
                    <Ionicons name="notifications-outline" size={16} color="#DC2626" />
                    <Text style={[styles.reassignBtnText, { color: '#DC2626' }]}>
                      {selectedThreat.assignedOfficer ? 'Re-notify / Change Officer' : 'Notify Concerned Officer'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Section 5: Action & Response History */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="time-outline" size={18} color="#DC2626" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>5. Response / Action History</Text>
                  </View>

                  {selectedThreat.actionHistory?.map((act) => (
                    <View key={act.id} style={[styles.patrolLogItem, { borderBottomColor: colors.border }]}>
                      <View style={styles.patrolLogTop}>
                        <Text style={[styles.patrolDate, { color: colors.textDark }]}>{act.action}</Text>
                        <Text style={[styles.remarkTime, { color: colors.textMuted }]}>{act.timestamp}</Text>
                      </View>
                      <Text style={[styles.patrolOfficer, { color: '#DC2626' }]}>By: {act.performedBy}</Text>
                      <Text style={[styles.patrolNotes, { color: colors.textDark }]}>{act.details}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </SafeAreaView>
          )}
        </Modal>

        {/* ========================================================================= */}
        {/* MODAL 3: COMPLETE DOSSIER FOR LOCKED HOME SURVEILLANCE                    */}
        {/* ========================================================================= */}
        <Modal
          visible={!!selectedLockedHome}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedLockedHome(null)}
        >
          {selectedLockedHome && (
            <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalHeaderTitle, { color: '#1D4ED8' }]}>
                    LOCKED HOME SURVEILLANCE DOSSIER
                  </Text>
                  <Text style={[styles.modalHeaderSubtitle, { color: colors.textMuted }]}>
                    {selectedLockedHome.token} • Vacation Registry & Night Beat Surveillance
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                  onPress={() => setSelectedLockedHome(null)}
                >
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Status & Return Banner */}
                {(() => {
                  const sStyle = getLockedHomeStatusColor(selectedLockedHome.currentStatus);
                  return (
                    <View style={[styles.dossierStatusBanner, { backgroundColor: sStyle.bg, borderColor: sStyle.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierStatusLabel, { color: sStyle.text }]}>SURVEILLANCE STATUS</Text>
                        <Text style={[styles.dossierStatusValue, { color: sStyle.text }]}>
                          {selectedLockedHome.currentStatus}
                        </Text>
                      </View>
                      <View style={[styles.alonePillDossier, {
                        backgroundColor: selectedLockedHome.citizenReturned ? '#DCFCE7' : '#EFF6FF',
                        borderColor: selectedLockedHome.citizenReturned ? '#86EFAC' : '#BFDBFE',
                      }]}>
                        <Ionicons
                          name={selectedLockedHome.citizenReturned ? 'checkmark-circle' : 'shield'}
                          size={14}
                          color={selectedLockedHome.citizenReturned ? '#15803D' : '#1D4ED8'}
                        />
                        <Text style={[styles.alonePillDossierText, {
                          color: selectedLockedHome.citizenReturned ? '#15803D' : '#1D4ED8',
                        }]}>
                          {selectedLockedHome.citizenReturned ? 'CITIZEN RETURNED' : 'OUTSTATION • ACTIVE'}
                        </Text>
                      </View>
                    </View>
                  );
                })()}

                {/* Section 1: Property & Citizen Telemetry */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="home-outline" size={18} color="#1D4ED8" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>1. Property & Citizen Telemetry</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Citizen / House Owner:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedLockedHome.citizenName}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Contact Phone:</Text>
                    <TouchableOpacity
                      style={styles.clickablePhone}
                      onPress={() => handleDialPhone(selectedLockedHome.contactNumber, selectedLockedHome.citizenName)}
                    >
                      <Text style={[styles.clickablePhoneText, { color: '#1D4ED8' }]}>{selectedLockedHome.contactNumber} 📞</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Residence Address:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedLockedHome.houseAddress}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Locality & Building:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      Door No: {selectedLockedHome.doorNo || '-'}, {selectedLockedHome.buildingName || ''} • {selectedLockedHome.locality || ''}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Landmark:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedLockedHome.landmark || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Police Jurisdiction:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedLockedHome.jurisdictionStation}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Registry Date:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedLockedHome.submissionDate}
                    </Text>
                  </View>
                </View>

                {/* Section 2: Outstation Travel Itinerary */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="airplane-outline" size={18} color="#1D4ED8" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>2. Outstation Travel Itinerary</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Destination:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedLockedHome.travelLocation}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Purpose of Travel:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedLockedHome.travelPurpose}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Departure Schedule:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedLockedHome.fromDate} at {selectedLockedHome.fromTime}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Expected Return Schedule:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedLockedHome.endDate} at {selectedLockedHome.endTime}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Return Confirmation:</Text>
                    <Text style={[styles.dossierVal, { color: selectedLockedHome.citizenReturned ? '#15803D' : '#D97706', fontWeight: '700' }]}>
                      {selectedLockedHome.citizenReturned ? `Returned on ${selectedLockedHome.returnedAt || 'Schedule'}` : 'Citizen currently out of town'}
                    </Text>
                  </View>
                </View>

                {/* Section 3: Premises Integrity & Emergency Keyholder */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="shield-outline" size={18} color="#1D4ED8" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>3. Premises Integrity & Keyholder</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>CCTV Surveillance:</Text>
                    <Text style={[styles.dossierVal, { color: selectedLockedHome.cctvActive ? '#047857' : '#DC2626', fontWeight: '600' }]}>
                      {selectedLockedHome.cctvActive ? `📹 Active: ${selectedLockedHome.cctvDetails}` : '❌ No active CCTV on premises'}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Exterior Doors & Locks:</Text>
                    <Text style={[styles.dossierVal, { color: selectedLockedHome.exteriorDoorsLocked ? '#047857' : '#D97706', fontWeight: '600' }]}>
                      {selectedLockedHome.exteriorDoorsLocked ? '🔒 Main gate and all external doors padlocked' : '⚠️ Lock confirmation pending'}
                    </Text>
                  </View>

                  {selectedLockedHome.keyHolderContact && (
                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Emergency Keyholder / Local Caretaker:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedLockedHome.keyHolderContact.name}
                      </Text>
                      <TouchableOpacity
                        style={styles.clickablePhone}
                        onPress={() => handleDialPhone(selectedLockedHome.keyHolderContact.phone, selectedLockedHome.keyHolderContact.name)}
                      >
                        <Text style={[styles.clickablePhoneText, { color: '#047857' }]}>{selectedLockedHome.keyHolderContact.phone} 📞</Text>
                      </TouchableOpacity>
                      {selectedLockedHome.keyHolderContact.address && (
                        <Text style={[styles.dossierVal, { color: colors.textMuted, fontSize: 11.5, marginTop: 2 }]}>
                          📍 {selectedLockedHome.keyHolderContact.address}
                        </Text>
                      )}
                    </View>
                  )}
                </View>

                {/* Section 4: Tactical Map Coordinates */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="location-outline" size={18} color="#1D4ED8" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>4. Tactical Geolocation & Route</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Beat Location:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedLockedHome.houseAddress}
                    </Text>
                  </View>

                  {selectedLockedHome.latitude && selectedLockedHome.longitude ? (
                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>GPS Coordinates:</Text>
                      <Text style={[styles.dossierVal, { color: '#10B981', fontWeight: '700' }]}>
                        {parseFloat(selectedLockedHome.latitude).toFixed(5)}° N, {parseFloat(selectedLockedHome.longitude).toFixed(5)}° E
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>GPS Telemetry:</Text>
                      <Text style={[styles.dossierVal, { color: '#F59E0B', fontStyle: 'italic' }]}>
                        Location coordinates unavailable
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[styles.mapActionButton, { backgroundColor: '#1D4ED8' }]}
                    onPress={() => {
                      setSelectedLockedHome(null);
                      handleViewOnMap(selectedLockedHome, 'locked');
                    }}
                  >
                    <Ionicons name="map" size={16} color="#FFFFFF" />
                    <Text style={styles.mapActionButtonText}>View Residence on Tactical Map</Text>
                  </TouchableOpacity>
                </View>


              </ScrollView>
            </SafeAreaView>
          )}
        </Modal>

        {/* ========================================================================= */}
        {/* MODAL 4: COMPLETE DOSSIER FOR SENIOR CITIZEN CARE & WELFARE               */}
        {/* ========================================================================= */}
        <Modal
          visible={!!selectedSeniorCitizen}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedSeniorCitizen(null)}
        >
          {selectedSeniorCitizen && (
            <SafeAreaView style={[styles.modalSafeArea, { backgroundColor: colors.cardBackground }]}>
              <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalHeaderTitle, { color: '#047857' }]}>
                    SENIOR CITIZEN WELFARE DOSSIER
                  </Text>
                  <Text style={[styles.modalHeaderSubtitle, { color: colors.textMuted }]}>
                    {selectedSeniorCitizen.regId} • Senior Resident Care & Protection
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                  onPress={() => setSelectedSeniorCitizen(null)}
                >
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Status & Living Status Banner */}
                {(() => {
                  const sStyle = getSeniorStatusColor(selectedSeniorCitizen.safetyStatus);
                  const isAlone = selectedSeniorCitizen.livingStatus === 'Alone';
                  return (
                    <View style={[styles.dossierStatusBanner, { backgroundColor: sStyle.bg, borderColor: sStyle.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierStatusLabel, { color: sStyle.text }]}>WELFARE STATUS</Text>
                        <Text style={[styles.dossierStatusValue, { color: sStyle.text }]}>
                          {selectedSeniorCitizen.safetyStatus}
                        </Text>
                      </View>
                      <View style={[styles.alonePillDossier, {
                        backgroundColor: isAlone ? '#FEE2E2' : '#EFF6FF',
                        borderColor: isAlone ? '#FECACA' : '#BFDBFE',
                      }]}>
                        <Ionicons
                          name={isAlone ? 'warning' : 'people'}
                          size={14}
                          color={isAlone ? '#DC2626' : '#2563EB'}
                        />
                        <Text style={[styles.alonePillDossierText, {
                          color: isAlone ? '#DC2626' : '#2563EB',
                        }]}>
                          {isAlone ? 'LIVING ALONE • HIGH WATCH' : 'WITH FAMILY / SPOUSE'}
                        </Text>
                      </View>
                    </View>
                  );
                })()}

                {/* Section 1: Senior Citizen Profile */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="person-circle-outline" size={18} color="#047857" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>1. Senior Citizen Profile</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Full Name:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700', fontSize: 15 }]}>
                      {selectedSeniorCitizen.name}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 16 }}>
                    <View style={[styles.dossierInfoRow, { flex: 1 }]}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Age / Gender:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                        {selectedSeniorCitizen.age} Years • {selectedSeniorCitizen.gender}
                      </Text>
                    </View>
                    <View style={[styles.dossierInfoRow, { flex: 1 }]}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Blood Group:</Text>
                      <Text style={[styles.dossierVal, { color: '#DC2626', fontWeight: '700' }]}>
                        {selectedSeniorCitizen.bloodGroup || 'N/A'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Contact Phone:</Text>
                    <TouchableOpacity
                      style={styles.clickablePhone}
                      onPress={() => handleDialPhone(selectedSeniorCitizen.contactNumber, selectedSeniorCitizen.name)}
                    >
                      <Text style={[styles.clickablePhoneText, { color: '#047857' }]}>{selectedSeniorCitizen.contactNumber} 📞</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Residential Address:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedSeniorCitizen.address}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Area & Landmark:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedSeniorCitizen.area} • {selectedSeniorCitizen.landmark}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Jurisdiction Police Station:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                      {selectedSeniorCitizen.assignedStation}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Registration Date:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedSeniorCitizen.registrationDate}
                    </Text>
                  </View>
                </View>

                {/* Section 2: Living Arrangement & Medical Profile */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="fitness-outline" size={18} color="#047857" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>2. Living Arrangement & Medical Profile</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Living Arrangement Details:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedSeniorCitizen.livingDetails || 'No details provided'}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Medical Telemetry & Health Conditions:</Text>
                    <Text style={[styles.dossierVal, { color: '#B91C1C', fontWeight: '600' }]}>
                      {selectedSeniorCitizen.medicalNotes || 'No chronic health issues recorded'}
                    </Text>
                  </View>
                </View>

                {/* Section 3: Domestic Help & Premises Security */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="shield-outline" size={18} color="#047857" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>3. Domestic Help & Security Audit</Text>
                  </View>

                  {selectedSeniorCitizen.houseWorkerDetails?.hasWorker ? (
                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>House Worker / Cook:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                        {selectedSeniorCitizen.houseWorkerDetails.workerName} ({selectedSeniorCitizen.houseWorkerDetails.workerRole})
                      </Text>
                      <TouchableOpacity
                        style={styles.clickablePhone}
                        onPress={() => handleDialPhone(selectedSeniorCitizen.houseWorkerDetails.workerPhone, selectedSeniorCitizen.houseWorkerDetails.workerName)}
                      >
                        <Text style={[styles.clickablePhoneText, { color: '#047857' }]}>
                          {selectedSeniorCitizen.houseWorkerDetails.workerPhone} 📞
                        </Text>
                      </TouchableOpacity>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
                        <View style={{
                          backgroundColor: selectedSeniorCitizen.houseWorkerDetails.policeVerified ? '#ECFDF5' : '#FEF3C7',
                          paddingHorizontal: 8,
                          paddingVertical: 2,
                          borderRadius: 4,
                        }}>
                          <Text style={{
                            fontSize: 11,
                            fontWeight: '700',
                            color: selectedSeniorCitizen.houseWorkerDetails.policeVerified ? '#047857' : '#B45309',
                          }}>
                            {selectedSeniorCitizen.houseWorkerDetails.policeVerified ? '✅ Police Verified' : '⚠️ Verification Pending'}
                          </Text>
                        </View>
                        {selectedSeniorCitizen.houseWorkerDetails.idProof && (
                          <Text style={{ fontSize: 11, color: colors.textMuted }}>
                            {selectedSeniorCitizen.houseWorkerDetails.idProof}
                          </Text>
                        )}
                      </View>
                    </View>
                  ) : (
                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>House Worker:</Text>
                      <Text style={[styles.dossierVal, { color: colors.textMuted }]}>No domestic worker or cook registered</Text>
                    </View>
                  )}

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>CCTV Camera Status:</Text>
                    <Text style={[styles.dossierVal, { color: selectedSeniorCitizen.cctvAvailability?.hasCCTV ? '#047857' : colors.textMuted }]}>
                      {selectedSeniorCitizen.cctvAvailability?.hasCCTV ? `📹 ${selectedSeniorCitizen.cctvAvailability.details}` : 'No CCTV installed at residence'}
                    </Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Security Guard:</Text>
                    <Text style={[styles.dossierVal, { color: selectedSeniorCitizen.securityAvailability?.hasSecurity ? '#047857' : colors.textMuted }]}>
                      {selectedSeniorCitizen.securityAvailability?.hasSecurity
                        ? `🛡️ ${selectedSeniorCitizen.securityAvailability.type} (${selectedSeniorCitizen.securityAvailability.securityAgency}) • Guard: ${selectedSeniorCitizen.securityAvailability.guardContact}`
                        : 'No private security guard'}
                    </Text>
                  </View>
                </View>

                {/* Section 4: Emergency Contacts & Relatives */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="call-outline" size={18} color="#047857" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>4. Emergency Contacts & Kin</Text>
                  </View>

                  {selectedSeniorCitizen.relativesEmergencyContacts?.map((contact) => (
                    <View key={contact.id} style={[styles.patrolLogItem, { borderBottomColor: colors.border }]}>
                      <View style={styles.patrolLogTop}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={[styles.patrolDate, { color: colors.textDark }]}>{contact.name}</Text>
                          {contact.isPrimary && (
                            <View style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 6, paddingVertical: 1.5, borderRadius: 4 }}>
                              <Text style={{ fontSize: 9.5, fontWeight: '800', color: '#15803D' }}>PRIMARY</Text>
                            </View>
                          )}
                        </View>
                        <Text style={[styles.remarkTime, { color: colors.textMuted }]}>{contact.relation}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.clickablePhone}
                        onPress={() => handleDialPhone(contact.phone, contact.name)}
                      >
                        <Text style={[styles.clickablePhoneText, { color: '#047857' }]}>{contact.phone} 📞</Text>
                      </TouchableOpacity>
                      {contact.address && (
                        <Text style={[styles.patrolNotes, { color: colors.textMuted, fontSize: 11 }]}>📍 {contact.address}</Text>
                      )}
                    </View>
                  ))}
                </View>

                {/* Section 5: Assigned Welfare Beat Officer */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="shield-checkmark-outline" size={18} color="#047857" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>5. Designated Welfare Officer</Text>
                  </View>

                  {selectedSeniorCitizen.assignedOfficer ? (
                    <>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Welfare Officer:</Text>
                        <Text style={[styles.dossierVal, { color: colors.textDark, fontWeight: '700' }]}>
                          {selectedSeniorCitizen.assignedOfficer.name} ({selectedSeniorCitizen.assignedOfficer.rank})
                        </Text>
                      </View>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Station & Beat Unit:</Text>
                        <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                          {selectedSeniorCitizen.assignedOfficer.station} • {selectedSeniorCitizen.assignedOfficer.beatUnit}
                        </Text>
                      </View>
                      <View style={styles.dossierInfoRow}>
                        <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Officer Phone:</Text>
                        <TouchableOpacity
                          style={styles.clickablePhone}
                          onPress={() => handleDialPhone(selectedSeniorCitizen.assignedOfficer.phone, selectedSeniorCitizen.assignedOfficer.name)}
                        >
                          <Text style={[styles.clickablePhoneText, { color: '#047857' }]}>{selectedSeniorCitizen.assignedOfficer.phone} 📞</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    <Text style={[styles.unassignedNotice, { color: '#D97706' }]}>
                      ⚠️ No welfare officer currently designated. Use button below to assign officer.
                    </Text>
                  )}

                  <TouchableOpacity
                    style={[styles.reassignBtn, { backgroundColor: colors.iconBoxBackground, borderColor: colors.border }]}
                    onPress={() => openNotifyModal('senior', selectedSeniorCitizen)}
                  >
                    <Ionicons name="notifications-outline" size={16} color="#047857" />
                    <Text style={[styles.reassignBtnText, { color: '#047857' }]}>
                      {selectedSeniorCitizen.assignedOfficer ? 'Re-assign / Change Welfare Officer' : 'Assign Beat Welfare Officer'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Section 6: Tactical Geolocation Map */}
                <View style={[styles.dossierCard, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC', borderColor: colors.border }]}>
                  <View style={styles.dossierCardTitleRow}>
                    <Ionicons name="location-outline" size={18} color="#047857" />
                    <Text style={[styles.dossierCardTitle, { color: colors.textPrimary }]}>6. Tactical Map & Residence</Text>
                  </View>

                  <View style={styles.dossierInfoRow}>
                    <Text style={[styles.dossierKey, { color: colors.textMuted }]}>Residence Location:</Text>
                    <Text style={[styles.dossierVal, { color: colors.textDark }]}>
                      {selectedSeniorCitizen.address}
                    </Text>
                  </View>

                  {selectedSeniorCitizen.latitude && selectedSeniorCitizen.longitude ? (
                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>GPS Coordinates:</Text>
                      <Text style={[styles.dossierVal, { color: '#047857', fontWeight: '700' }]}>
                        {parseFloat(selectedSeniorCitizen.latitude).toFixed(5)}° N, {parseFloat(selectedSeniorCitizen.longitude).toFixed(5)}° E
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.dossierInfoRow}>
                      <Text style={[styles.dossierKey, { color: colors.textMuted }]}>GPS Telemetry:</Text>
                      <Text style={[styles.dossierVal, { color: '#F59E0B', fontStyle: 'italic' }]}>
                        Location coordinates unavailable
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[styles.mapActionButton, { backgroundColor: '#047857' }]}
                    onPress={() => {
                      setSelectedSeniorCitizen(null);
                      handleViewOnMap(selectedSeniorCitizen, 'senior');
                    }}
                  >
                    <Ionicons name="map" size={16} color="#FFFFFF" />
                    <Text style={styles.mapActionButtonText}>View Senior Residence on Tactical Map</Text>
                  </TouchableOpacity>
                </View>

              </ScrollView>
            </SafeAreaView>
          )}
        </Modal>

        {/* ========================================================================= */}
        {/* REUSABLE MODAL: NOTIFY / ALLOCATE OFFICER & STATION                      */}
        {/* ========================================================================= */}
        <Modal
          visible={notifyModalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setNotifyModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalBox, { backgroundColor: colors.cardBackground }]}>
              <View style={styles.modalBoxHeader}>
                <Text style={[styles.modalBoxTitle, { color: colors.textPrimary }]}>
                  Notify Concerned Police Officer
                </Text>
                <TouchableOpacity onPress={() => setNotifyModalVisible(false)}>
                  <Ionicons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.modalInputLabel, { color: colors.textMuted }]}>Jurisdiction Police Station:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {policeStationsList.map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.stationChoicePill,
                      selectedStation === st && styles.activeStationChoicePill,
                    ]}
                    onPress={() => setSelectedStation(st)}
                  >
                    <Text
                      style={[
                        styles.stationChoiceText,
                        selectedStation === st && styles.activeStationChoiceText,
                      ]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={[styles.modalInputLabel, { color: colors.textMuted }]}>Officer Full Name:</Text>
              <TextInput
                style={[styles.modalTextInput, { backgroundColor: colors.inputBackground, color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. SI M. Karthikeyan"
                placeholderTextColor={colors.textMuted}
                value={officerNameInput}
                onChangeText={setOfficerNameInput}
              />

              <Text style={[styles.modalInputLabel, { color: colors.textMuted }]}>Officer Rank:</Text>
              <TextInput
                style={[styles.modalTextInput, { backgroundColor: colors.inputBackground, color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. Sub-Inspector / Head Constable"
                placeholderTextColor={colors.textMuted}
                value={officerRankInput}
                onChangeText={setOfficerRankInput}
              />

              <Text style={[styles.modalInputLabel, { color: colors.textMuted }]}>Officer Contact Phone:</Text>
              <TextInput
                style={[styles.modalTextInput, { backgroundColor: colors.inputBackground, color: colors.textDark, borderColor: colors.border }]}
                placeholder="e.g. +91 94441 23001"
                placeholderTextColor={colors.textMuted}
                value={officerPhoneInput}
                onChangeText={setOfficerPhoneInput}
                keyboardType="phone-pad"
              />

              <View style={styles.modalBoxButtonsRow}>
                <TouchableOpacity
                  style={[styles.modalCancelBtn, { borderColor: colors.border }]}
                  onPress={() => setNotifyModalVisible(false)}
                >
                  <Text style={[styles.modalCancelBtnText, { color: colors.textMuted }]}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalConfirmBtn, { backgroundColor: colors.primary }]}
                  onPress={handleConfirmNotification}
                >
                  <Text style={styles.modalConfirmBtnText}>Send Notification</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ========================================================================= */}
        {/* INTERACTIVE SAFETY SUPPORT INQUIRY MODAL                                  */}
        {/* "Are you asking safety while travelling?"                                 */}
        {/* ========================================================================= */}
        <Modal
          visible={safetyPromptModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSafetyPromptModalVisible(false)}
        >
          <View style={styles.promptModalOverlay}>
            <View style={[styles.promptModalCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              {/* Header with Emblem & Close */}
              <View style={styles.promptModalTop}>
                <View style={styles.promptIconBox}>
                  <SafetySupportLogo size={46} />
                </View>
                <TouchableOpacity
                  style={[styles.promptCloseBtn, { backgroundColor: colors.iconBoxBackground }]}
                  onPress={() => setSafetyPromptModalVisible(false)}
                >
                  <Ionicons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.promptModalTitle, { color: colors.textPrimary }]}>
                Safety Support Services
              </Text>
              <Text style={[styles.promptModalSubtitle, { color: colors.textMuted }]}>
                Coimbatore City Police • Public Safety Command
              </Text>

              <Text style={[styles.promptHintText, { color: colors.textMuted }]}>
                Select safety service category to open registry:
              </Text>

              {/* 2 Options: General Safety Service & Travelling Safety */}
              <View style={styles.promptButtonsCol}>
                {/* Option 1: General Safety Service (Category B) */}
                <TouchableOpacity
                  style={[styles.promptOptionBtn, { backgroundColor: '#DC2626' }]}
                  onPress={() => handleSelectSafetyCategory('THREAT')}
                  activeOpacity={0.85}
                >
                  <View style={styles.promptOptionIconBox}>
                    <Ionicons name="shield-outline" size={20} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.promptOptionPrimaryText}>GENERAL SAFETY SERVICE</Text>
                      <View style={[styles.promptTagPill, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                        <Text style={styles.promptTagPillText}>CAT B</Text>
                      </View>
                    </View>
                    <Text style={styles.promptOptionSubText}>
                      Harassment mitigation, anti-stalking & threat protection
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </TouchableOpacity>

                {/* Option 2: Travelling Safety (Category A) */}
                <TouchableOpacity
                  style={[styles.promptOptionBtn, { backgroundColor: '#4F46E5' }]}
                  onPress={() => handleSelectSafetyCategory('TRAVELLING')}
                  activeOpacity={0.85}
                >
                  <View style={styles.promptOptionIconBox}>
                    <Ionicons name="navigate" size={20} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.promptOptionPrimaryText}>TRAVELLING SAFETY</Text>
                      <View style={styles.promptTagPill}>
                        <Text style={styles.promptTagPillText}>CAT A</Text>
                      </View>
                    </View>
                    <Text style={styles.promptOptionSubText}>
                      Transit safety escort, vehicle tracking & lone commuter support
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.promptCancelBtn}
                onPress={() => setSafetyPromptModalVisible(false)}
              >
                <Text style={[styles.promptCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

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

          <TouchableOpacity style={styles.tabItem} activeOpacity={1}>
            <Ionicons name="layers" size={24} color={colors.textPrimary} />
            <Text style={[styles.tabLabel, { color: colors.textPrimary, fontWeight: '700' }]}>Services</Text>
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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  menuIcon: {
    padding: 6,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleContainer: {
    marginLeft: 10,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  headerActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsNavContainer: {
    borderBottomWidth: 1,
  },
  primaryTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  tier1TabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    gap: 4,
  },
  activeTier1Tab: {
    borderBottomWidth: 3,
  },
  tier1TabText: {
    fontSize: 11,
  },
  safetySupportBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  safetySupportMainTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    gap: 4,
  },
  safetySupportMainTabText: {
    fontSize: 11,
    fontWeight: '800',
  },
  safetySupportSubGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  safetyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    gap: 3,
  },
  safetyPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  safetyHeroBanner: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  safetyHeroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  safetyHeroLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  safetyHeroIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  safetyHeroBadge: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  safetyLivePill: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  safetyLivePillText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#4338CA',
  },
  safetyHeroTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    marginTop: 2,
  },
  safetyHeroSub: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  safetyHeroButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  safetyHeroBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 6,
  },
  safetyHeroBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  safetyHeroAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 10,
    borderTopWidth: 1,
  },
  safetyHeroAllText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  subCategoryRow: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    marginBottom: 12,
  },
  subCategoryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  activeSubCategoryBtn: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  subCategoryBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  safetyCategoryBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryBadgePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  threatBanner: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 95,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    width: (width - 42) / 2,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  metricNumber: {
    fontSize: 24,
    fontWeight: '900',
    marginVertical: 4,
  },
  metricSub: {
    fontSize: 10.5,
    color: colors.textMuted,
    fontWeight: '500',
  },
  hubHeaderBox: {
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  hubSectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  hubSectionSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  serviceModuleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  serviceModuleLogoBtn: {
    marginRight: 16,
  },
  serviceModuleContent: {
    flex: 1,
    justifyContent: 'center',
  },
  serviceModuleTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  backNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 14,
    gap: 6,
  },
  backNavText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  sectionSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  featureCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  featureCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  logoWrapper: {
    marginRight: 14,
    paddingTop: 2,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  featureBadgeCode: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  activeServicePill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeServicePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#B45309',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  featureSubtitle: {
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 4,
  },
  featureStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 14,
  },
  featureStatItem: {
    alignItems: 'center',
  },
  featureStatVal: {
    fontSize: 15,
    fontWeight: '800',
  },
  featureStatLbl: {
    fontSize: 10,
    marginTop: 2,
  },
  featureStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 14,
    borderTopWidth: 1,
  },
  actionRowText: {
    fontSize: 13,
    fontWeight: '700',
  },
  upcomingSection: {
    marginTop: 10,
  },
  upcomingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 6,
  },
  upcomingHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  upcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  upcomingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  upcomingIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  upcomingTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  upcomingSub: {
    fontSize: 10.5,
    marginTop: 2,
  },
  upcomingBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  upcomingBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  moduleHeaderBox: {
    marginBottom: 14,
  },
  moduleHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moduleTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  moduleSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
  },
  filterPillsRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  activeFilterPill: {},
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  activeFilterPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  cardItem: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  cardItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  tokenText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  submissionDateText: {
    fontSize: 10,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  citizenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  citizenName: {
    fontSize: 15,
    fontWeight: '800',
  },
  citizenAddress: {
    fontSize: 11.5,
    marginTop: 3,
    lineHeight: 16,
  },
  phoneQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  phoneQuickText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  travelBanner: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  travelBannerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dateSubText: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  cardButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  cardSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 6,
  },
  cardSecondaryBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    gap: 6,
  },
  cardPrimaryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  seniorProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ageBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    marginLeft: 8,
  },
  ageBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  aloneAlertTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
    alignSelf: 'flex-start',
    gap: 4,
  },
  aloneAlertTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#DC2626',
    letterSpacing: 0.3,
  },
  familyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
    alignSelf: 'flex-start',
    gap: 4,
  },
  familyTagText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#2563EB',
  },
  assignedOfficerText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bottomTabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    borderTopWidth: 1,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
  modalSafeArea: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalHeaderSubtitle: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScroll: {
    padding: 16,
  },
  dossierStatusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  dossierStatusLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  dossierStatusValue: {
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
  },
  alonePillDossier: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    gap: 5,
  },
  alonePillDossierText: {
    fontSize: 10,
    fontWeight: '800',
  },
  dossierCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  dossierCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  dossierCardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  dossierInfoRow: {
    marginBottom: 10,
  },
  dossierKey: {
    fontSize: 10.5,
    fontWeight: '600',
    marginBottom: 2,
  },
  dossierVal: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  clickablePhone: {
    paddingVertical: 2,
  },
  clickablePhoneText: {
    fontSize: 13,
    fontWeight: '700',
  },
  mapActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 10,
    gap: 8,
  },
  mapActionButtonText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  unassignedNotice: {
    fontSize: 12,
    fontWeight: '600',
    marginVertical: 6,
  },
  reassignBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 10,
    gap: 6,
  },
  reassignBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pipelineGuide: {
    fontSize: 11,
    marginBottom: 8,
  },
  pipelineButtonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pipelineStepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#EEF2F6',
  },
  pipelineStepBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  patrolLogItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  patrolLogTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  patrolDate: {
    fontSize: 12,
    fontWeight: '700',
  },
  patrolOfficer: {
    fontSize: 10.5,
    marginTop: 2,
  },
  patrolNotes: {
    fontSize: 11.5,
    marginTop: 3,
  },
  remarkItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  remarkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  remarkOfficer: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  remarkTime: {
    fontSize: 10,
  },
  remarkBody: {
    fontSize: 12,
    lineHeight: 16,
  },
  addRemarkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  addRemarkInput: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
  },
  addRemarkBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
    elevation: 5,
  },
  modalBoxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalBoxTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  modalInputLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  modalTextInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: 12,
  },
  stationChoicePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#EEF2F6',
    marginRight: 8,
  },
  activeStationChoicePill: {
    backgroundColor: colors.primary,
  },
  stationChoiceText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  activeStationChoiceText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  modalBoxButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  modalCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  modalConfirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalConfirmBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  primaryTabsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  promptModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  promptModalCard: {
    width: '100%',
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  promptModalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  promptIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  promptCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  promptModalTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  promptModalSubtitle: {
    fontSize: 11.5,
    marginTop: 2,
    marginBottom: 16,
  },
  promptQuestionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 12,
    gap: 10,
  },
  promptQuestionHeading: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 3,
  },
  promptQuestionText: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  promptHintText: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 14,
  },
  promptButtonsCol: {
    gap: 12,
  },
  promptOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    gap: 12,
  },
  promptOptionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  promptOptionPrimaryText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  promptOptionSubText: {
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    lineHeight: 14,
  },
  promptTagPill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  promptTagPillText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  promptCancelBtn: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 8,
  },
  promptCancelText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default ServicesScreen;
