// src/screens/DonationSponsorView.js
// Module 11: Sponsors & Civic Donations Management View
//
// Admin Portal for reviewing and managing organizations/individuals offering donations or support to the police.
// Features:
// - Organization Profile (NGO/Corporate/Trust credentials, Registration/80G, Verification toggle & badges)
// - Donation Proposal Details (Goods, Vehicles, Surveillance, Medical, IT, Infrastructure, Value, Purpose)
// - Admin Actions: Verify Org, Review Proposal, Direct Call/Email triggers, Accept/Reject,
//   Assign to Police Department/Unit, Add Remarks, Update Status, Chronological Audit History.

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
  subscribeToSponsorDonationUpdates,
  getSponsorDonationStats,
  verifyOrganization,
  updateDonationStatus,
  assignDonationToUnit,
  addDonationRemark,
  DONATION_STATUSES,
  DONATION_TYPES,
  POLICE_UNITS_DEPARTMENTS,
} from '../services/donationSponsorService';

const { width, height } = Dimensions.get('window');

// Custom Official Emblem for Sponsors & Donations
export const DonationSponsorLogo = ({ size = 48 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    {/* Shield of Benevolence */}
    <Path
      d="M32 4L54 13.5V31C54 44.5 44.5 56.5 32 60C19.5 56.5 10 44.5 10 31V13.5L32 4Z"
      fill="#0F172A"
      stroke="#10B981"
      strokeWidth="2.5"
    />
    {/* Hands of Partnership / Civic Support */}
    <Path
      d="M19 36C22 34 26 34 29 36L32 38L35 36C38 34 42 34 45 36"
      stroke="#34D399"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Heart / Crest of Service */}
    <Path
      d="M32 28C30 24 24 24 24 28C24 33 32 37 32 37C32 37 40 33 40 28C40 24 34 24 32 28Z"
      fill="#10B981"
    />
    {/* Golden Laurel Star */}
    <Circle cx="32" cy="18" r="3.5" fill="#F59E0B" />
    <Path
      d="M32 14V16M32 20V22M28 18H30M34 18H36"
      stroke="#FDE68A"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </Svg>
);

const DonationSponsorView = ({ onBackToHub, navigation }) => {
  const { colors, isDarkMode } = useTheme();

  // Data & Real-time State
  const [donationsList, setDonationsList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    underReview: 0,
    accepted: 0,
    assigned: 0,
    completed: 0,
    rejected: 0,
    verifiedOrgs: 0,
  });

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('ALL');

  // Selected Dossier State
  const [selectedProposal, setSelectedProposal] = useState(null);
  const selectedProposalIdRef = useRef(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'org', 'donation', 'history'

  // Verification Sub-Modal
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [verificationBadgeName, setVerificationBadgeName] = useState('Verified Civic Partner');
  const [verificationNotes, setVerificationNotes] = useState('');

  // Status Change Sub-Modal
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [targetStatus, setTargetStatus] = useState('');
  const [statusChangeNotes, setStatusChangeNotes] = useState('');

  // Department Assignment Sub-Modal
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [targetDepartment, setTargetDepartment] = useState(POLICE_UNITS_DEPARTMENTS[0]);
  const [inChargeOfficer, setInChargeOfficer] = useState('');
  const [handoverLocation, setHandoverLocation] = useState('');
  const [assignNotes, setAssignNotes] = useState('');

  // New Remark Input
  const [newRemarkText, setNewRemarkText] = useState('');

  useEffect(() => {
    let isMounted = true;
    const unsub = subscribeToSponsorDonationUpdates((list) => {
      if (!isMounted) return;
      setDonationsList(list);
      setStats(getSponsorDonationStats());
      if (selectedProposalIdRef.current) {
        const updated = list.find((d) => String(d.id) === String(selectedProposalIdRef.current));
        if (updated) setSelectedProposal(updated);
      }
    });
    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // Filtering Logic
  const filteredList = donationsList.filter((item) => {
    const matchesStatus =
      selectedStatusFilter === 'ALL' || item.status === selectedStatusFilter;
    const matchesType =
      selectedTypeFilter === 'ALL' || item.donation.type === selectedTypeFilter;

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.token.toLowerCase().includes(q) ||
      item.organization.name.toLowerCase().includes(q) ||
      item.organization.contactPerson.toLowerCase().includes(q) ||
      item.organization.contactNumber.includes(q) ||
      item.donation.description.toLowerCase().includes(q) ||
      item.donation.purpose.toLowerCase().includes(q) ||
      item.donation.preferredStationUnit.toLowerCase().includes(q);

    return matchesStatus && matchesType && matchesSearch;
  });

  // Call / Email / Web Triggers
  const handleCall = (phone) => {
    if (!phone) return;
    const cleanNumber = phone.replace(/[^0-9+]/g, '');
    Linking.openURL(`tel:${cleanNumber}`).catch(() => {
      Alert.alert('Phone Call', `Dial number: ${phone}`);
    });
  };

  const handleEmail = (email) => {
    if (!email) return;
    Linking.openURL(`mailto:${email}`).catch(() => {
      Alert.alert('Send Email', `Email address: ${email}`);
    });
  };

  const handleOpenWebsite = (url) => {
    if (!url) return;
    let target = url;
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      target = `https://${target}`;
    }
    Linking.openURL(target).catch(() => {
      Alert.alert('Visit Website', `Cannot open URL: ${url}`);
    });
  };

  // Organization Verification Handler
  const handleToggleVerification = () => {
    if (!selectedProposal) return;
    if (selectedProposal.organization.isVerified) {
      Alert.alert(
        'Revoke Verification',
        `Are you sure you want to revoke the verified status for ${selectedProposal.organization.name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Revoke',
            style: 'destructive',
            onPress: () => {
              verifyOrganization(selectedProposal.id, false, '', 'Verification revoked by Admin');
              Alert.alert('Verification Revoked', 'Organization status marked as unverified.');
            },
          },
        ]
      );
    } else {
      setVerificationBadgeName('Verified Civic Partner');
      setVerificationNotes('');
      setVerifyModalVisible(true);
    }
  };

  const handleConfirmVerification = () => {
    if (!selectedProposal) return;
    verifyOrganization(
      selectedProposal.id,
      true,
      verificationBadgeName.trim() || 'Verified Civic Partner',
      verificationNotes.trim()
    );
    setVerifyModalVisible(false);
    Alert.alert('Organization Verified', `${selectedProposal.organization.name} is now verified with badge: "${verificationBadgeName}".`);
  };

  const showFeedback = (title, message) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.alert) {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const openProposalDossier = (proposal) => {
    selectedProposalIdRef.current = proposal?.id ?? null;
    setSelectedProposal(proposal);
    setActiveTab('overview');
  };

  const closeProposalDossier = () => {
    selectedProposalIdRef.current = null;
    setVerifyModalVisible(false);
    setStatusModalVisible(false);
    setAssignModalVisible(false);
    setSelectedProposal(null);
  };

  // Accept Proposal Trigger
  const handleQuickAccept = (proposal) => {
    const runAccept = () => {
      updateDonationStatus(proposal.id, 'Accepted / Approved', 'Proposal formally accepted by City Police Administration.');
      showFeedback('Proposal Accepted', 'Status updated to Accepted / Approved. You can now assign this donation to a police department/unit.');
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.confirm) {
      if (window.confirm(`Approve this support proposal from ${proposal.organization.name} for ${proposal.donation.type}?`)) {
        runAccept();
      }
      return;
    }
    Alert.alert(
      'Accept Proposal',
      `Approve this support proposal from ${proposal.organization.name} for ${proposal.donation.type}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Accept & Approve', onPress: runAccept },
      ]
    );
  };

  // Reject Proposal Trigger
  const handleQuickReject = (proposal) => {
    const runReject = () => {
      updateDonationStatus(proposal.id, 'Rejected', 'Proposal reviewed and declined with department gratitude.');
      showFeedback('Proposal Declined', 'Status marked as Rejected.');
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.confirm) {
      if (window.confirm(`Are you sure you want to reject this proposal from ${proposal.organization.name}?`)) {
        runReject();
      }
      return;
    }
    Alert.alert(
      'Reject Proposal',
      `Are you sure you want to reject this proposal from ${proposal.organization.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reject Proposal', style: 'destructive', onPress: runReject },
      ]
    );
  };

  // Open Status Sub-Modal
  const openStatusModal = (proposal) => {
    selectedProposalIdRef.current = proposal?.id ?? null;
    setSelectedProposal(proposal);
    setTargetStatus(proposal.status);
    setStatusChangeNotes('');
    setStatusModalVisible(true);
  };

  const handleSaveStatusChange = async () => {
    if (!targetStatus || !selectedProposal) return;
    await updateDonationStatus(selectedProposal.id, targetStatus, statusChangeNotes.trim());
    setStatusModalVisible(false);
    showFeedback('Status Updated', `Donation status updated to "${targetStatus}".`);
  };

  // Open Assignment Sub-Modal
  const openAssignmentModal = (proposal) => {
    selectedProposalIdRef.current = proposal?.id ?? null;
    setSelectedProposal(proposal);
    setTargetDepartment(proposal.donation?.preferredStationUnit || POLICE_UNITS_DEPARTMENTS[0]);
    setInChargeOfficer('');
    setHandoverLocation('District Police Headquarters');
    setAssignNotes('');
    setAssignModalVisible(true);
  };

  const handleSaveAssignment = async () => {
    if (!selectedProposal || !targetDepartment) return;
    await assignDonationToUnit(
      selectedProposal.id,
      targetDepartment,
      inChargeOfficer.trim(),
      handoverLocation.trim(),
      assignNotes.trim()
    );
    setAssignModalVisible(false);
    showFeedback('Donation Assigned', `Successfully assigned to ${targetDepartment}.`);
  };

  // Add Admin Remark
  const handleAddRemark = () => {
    if (!newRemarkText.trim() || !selectedProposal) return;
    addDonationRemark(selectedProposal.id, newRemarkText.trim(), 'Admin Central');
    setNewRemarkText('');
  };

  // Status Styling Helper
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Submitted / Pending Review':
        return { bg: isDarkMode ? '#1E293B' : '#F1F5F9', text: '#475569', border: '#CBD5E1' };
      case 'Under Review':
        return { bg: isDarkMode ? '#78350F' : '#FEF3C7', text: '#B45309', border: '#FCD34D' };
      case 'Accepted / Approved':
        return { bg: isDarkMode ? '#064E3B' : '#D1FAE5', text: '#065F46', border: '#6EE7B7' };
      case 'Assigned to Unit':
        return { bg: isDarkMode ? '#1E3A8A' : '#DBEAFE', text: '#1E40AF', border: '#93C5FD' };
      case 'Handed Over / Completed':
        return { bg: isDarkMode ? '#065F46' : '#DCFCE7', text: '#166534', border: '#86EFAC' };
      case 'Rejected':
        return { bg: isDarkMode ? '#450A0A' : '#FEE2E2', text: '#991B1B', border: '#FCA5A5' };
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
          <DonationSponsorLogo size={42} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>
                Sponsors & Donations Portal
              </Text>
              <View style={[styles.govBadge, { backgroundColor: '#059669' }]}>
                <Text style={styles.govBadgeText}>MOD 11</Text>
              </View>
            </View>
            <Text style={[styles.moduleSubtitle, { color: colors.textMuted }]}>
              Civilian & Corporate Support Management
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Module Mission Card */}
        <View style={[styles.missionCard, { backgroundColor: isDarkMode ? '#064E3B' : '#ECFDF5', borderColor: isDarkMode ? '#059669' : '#A7F3D0' }]}>
          <Ionicons name="gift" size={22} color="#059669" style={{ marginTop: 2 }} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.missionTitle, { color: isDarkMode ? '#A7F3D0' : '#065F46' }]}>
              Civic Partnership & Donor Transparency
            </Text>
            <Text style={[styles.missionText, { color: isDarkMode ? '#D1FAE5' : '#047857' }]}>
              Review equipment, technology, vehicles, and welfare donations offered by NGOs, CSR wings, and citizens. Verify donor credentials, approve proposals, and allocate supplies directly to designated police units.
            </Text>
          </View>
        </View>

        {/* Statistical Metrics Strip */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{stats.total}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Proposals</Text>
            <View style={[styles.statDot, { backgroundColor: colors.primary }]} />
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: '#D97706' }]}>{stats.underReview + stats.pending}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Pending</Text>
            <View style={[styles.statDot, { backgroundColor: '#D97706' }]} />
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: '#059669' }]}>{stats.accepted + stats.assigned}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Approved</Text>
            <View style={[styles.statDot, { backgroundColor: '#059669' }]} />
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: '#2563EB' }]}>{stats.verifiedOrgs}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Verified</Text>
            <View style={[styles.statDot, { backgroundColor: '#2563EB' }]} />
          </View>
        </View>

        {/* Search Input Bar */}
        <View style={[styles.searchBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
          <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search by NGO, contact person, donation type, station..."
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
          <Text style={[styles.filterHeading, { color: colors.textMuted }]}>PROPOSAL STATUS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsRow}>
            {DONATION_STATUSES.map((status) => {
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

        {/* Donation Type Filter Chips */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterHeading, { color: colors.textMuted }]}>DONATION TYPE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsRow}>
            {DONATION_TYPES.map((type) => {
              const active = selectedTypeFilter === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? '#059669'
                        : isDarkMode
                        ? colors.cardBackground
                        : '#FFFFFF',
                      borderColor: active ? '#059669' : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedTypeFilter(type)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#FFFFFF' : colors.textPrimary },
                      active && { fontWeight: '700' },
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Proposals List Header */}
        <View style={styles.listHeaderRow}>
          <Text style={[styles.listHeaderTitle, { color: colors.textPrimary }]}>
            DONATION PROPOSALS ({filteredList.length})
          </Text>
          <Text style={[styles.listHeaderSubtitle, { color: colors.textMuted }]}>
            Click a proposal to view full profile & manage allocation
          </Text>
        </View>

        {filteredList.length === 0 ? (
          <View style={[styles.emptyContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Ionicons name="gift-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Proposals Found</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Try adjusting your search criteria or status filter.
            </Text>
          </View>
        ) : (
          filteredList.map((item) => {
            const statusStyle = getStatusStyle(item.status);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.proposalCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
                onPress={() => openProposalDossier(item)}
                activeOpacity={0.85}
              >
                {/* Organization Header & Verified Badge */}
                <View style={[styles.proposalCardHeader, { borderBottomColor: colors.border }]}>
                  <View style={styles.orgHeaderLeft}>
                    <Text style={[styles.orgName, { color: colors.textPrimary }]} numberOfLines={1}>
                      {item.organization.name}
                    </Text>
                    <View style={styles.orgTypeRow}>
                      <Text style={[styles.orgTypeBadge, { color: colors.textMuted }]}>{item.organization.type}</Text>
                      {item.organization.isVerified && (
                        <View style={styles.verifiedBadge}>
                          <Ionicons name="checkmark-circle" size={13} color="#059669" />
                          <Text style={styles.verifiedBadgeText}>Verified</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                    <Text style={[styles.statusBadgeText, { color: statusStyle.text }]}>{item.status}</Text>
                  </View>
                </View>

                {/* Proposal Body */}
                <View style={styles.proposalBody}>
                  {/* Donation Type & Value Pills */}
                  <View style={styles.donationTagRow}>
                    <View style={[styles.donationTypePill, { backgroundColor: isDarkMode ? '#1E3A8A' : '#EFF6FF' }]}>
                      <Ionicons name="cube-outline" size={13} color="#2563EB" />
                      <Text style={[styles.donationTypePillText, { color: '#2563EB' }]}>
                        {item.donation.type}
                      </Text>
                    </View>

                    <View style={[styles.valuePill, { backgroundColor: isDarkMode ? '#064E3B' : '#ECFDF5' }]}>
                      <Text style={styles.valuePillText}>Value: {item.donation.estimatedValue}</Text>
                    </View>
                  </View>

                  {/* Summary / Description */}
                  <Text style={[styles.donationDescription, { color: colors.textPrimary }]} numberOfLines={2}>
                    {item.donation.description}
                  </Text>

                  {/* Preferred Station / Unit */}
                  <View style={styles.infoRow}>
                    <Ionicons name="business-outline" size={14} color="#D97706" />
                    <Text style={[styles.infoText, { color: colors.textMuted }]} numberOfLines={1}>
                      Preferred Unit: <Text style={{ fontWeight: '600', color: colors.textPrimary }}>{item.donation.preferredStationUnit}</Text>
                    </Text>
                  </View>

                  {/* Contact Person */}
                  <View style={styles.infoRow}>
                    <Ionicons name="person-outline" size={14} color="#6366F1" />
                    <Text style={[styles.infoText, { color: colors.textMuted }]} numberOfLines={1}>
                      Contact: {item.organization.contactPerson} ({item.organization.contactNumber})
                    </Text>
                  </View>

                  {/* Allocated Unit (if assigned) */}
                  {item.assignedUnit && (
                    <View style={[styles.assignedBanner, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}>
                      <Ionicons name="git-branch-outline" size={14} color="#2563EB" />
                      <Text style={[styles.assignedBannerText, { color: '#2563EB' }]} numberOfLines={1}>
                        Allocated: {item.assignedUnit.unitName}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Footer Quick Actions */}
                <View style={[styles.proposalFooter, { borderTopColor: colors.border }]}>
                  <Text style={[styles.dateText, { color: colors.textLight }]}>
                    Submitted: {item.submissionDate}
                  </Text>

                  <View style={styles.footerButtons}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: '#059669' }]}
                      onPress={() => handleCall(item.organization.contactNumber)}
                    >
                      <Ionicons name="call" size={13} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: '#4F46E5' }]}
                      onPress={() => handleEmail(item.organization.email)}
                    >
                      <Ionicons name="mail" size={13} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Email</Text>
                    </TouchableOpacity>

                    {item.status === 'Submitted / Pending Review' && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#2563EB' }]}
                        onPress={() => handleQuickAccept(item)}
                      >
                        <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                        <Text style={styles.actionBtnText}>Accept</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* FULL SPONSOR & DONATION PROPOSAL DOSSIER MODAL                            */}
      {/* ========================================================================= */}
      {selectedProposal && (
        <Modal
          visible={!!selectedProposal}
          animationType="slide"
          transparent={false}
          onRequestClose={closeProposalDossier}
        >
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            {/* Modal Header Bar */}
            <View style={[styles.modalHeader, { backgroundColor: colors.cardBackground, borderBottomColor: colors.border }]}>
              <View style={styles.modalHeaderLeft}>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}
                  onPress={closeProposalDossier}
                >
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[styles.modalHeaderTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                    {selectedProposal.organization.name}
                  </Text>
                  <Text style={[styles.modalHeaderSubtitle, { color: colors.textMuted }]}>
                    Token: {selectedProposal.token}
                  </Text>
                </View>
              </View>

              <View style={[styles.statusBadgeLarge, getStatusStyle(selectedProposal.status)]}>
                <Text style={[styles.statusBadgeLargeText, { color: getStatusStyle(selectedProposal.status).text }]}>
                  {selectedProposal.status}
                </Text>
              </View>
            </View>

            {/* Segmented Tabs: Overview, Org Profile, Donation Details, History */}
            <View style={[styles.tabBar, { backgroundColor: colors.cardBackground, borderBottomColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.tabItem, activeTab === 'overview' && styles.tabItemActive]}
                onPress={() => setActiveTab('overview')}
              >
                <Text style={[styles.tabItemText, { color: activeTab === 'overview' ? colors.primary : colors.textMuted }, activeTab === 'overview' && { fontWeight: '700' }]}>
                  Overview
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabItem, activeTab === 'org' && styles.tabItemActive]}
                onPress={() => setActiveTab('org')}
              >
                <Text style={[styles.tabItemText, { color: activeTab === 'org' ? colors.primary : colors.textMuted }, activeTab === 'org' && { fontWeight: '700' }]}>
                  Organization
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabItem, activeTab === 'donation' && styles.tabItemActive]}
                onPress={() => setActiveTab('donation')}
              >
                <Text style={[styles.tabItemText, { color: activeTab === 'donation' ? colors.primary : colors.textMuted }, activeTab === 'donation' && { fontWeight: '700' }]}>
                  Donation Specs
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabItem, activeTab === 'history' && styles.tabItemActive]}
                onPress={() => setActiveTab('history')}
              >
                <Text style={[styles.tabItemText, { color: activeTab === 'history' ? colors.primary : colors.textMuted }, activeTab === 'history' && { fontWeight: '700' }]}>
                  Audit Log
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalScrollContent} showsVerticalScrollIndicator={false}>
              {/* TAB 1: OVERVIEW & QUICK ACTIONS */}
              {activeTab === 'overview' && (
                <>
                  {/* Hero Summary Card */}
                  <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                    <View style={styles.heroRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Offered Donation / Support</Text>
                        <Text style={[styles.dossierHeroTitle, { color: colors.textPrimary }]}>
                          {selectedProposal.donation.willingToDonate}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.metricsTripleRow}>
                      <View style={[styles.metricTile, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Estimated Value</Text>
                        <Text style={[styles.metricValueBold, { color: '#059669' }]}>
                          {selectedProposal.donation.estimatedValue}
                        </Text>
                      </View>

                      <View style={[styles.metricTile, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Category</Text>
                        <Text style={[styles.metricValue, { color: colors.textPrimary }]} numberOfLines={1}>
                          {selectedProposal.donation.type}
                        </Text>
                      </View>

                      <View style={[styles.metricTile, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Quantity</Text>
                        <Text style={[styles.metricValue, { color: colors.textPrimary }]} numberOfLines={1}>
                          {selectedProposal.donation.quantity}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Organization Verification Control Box */}
                  <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: selectedProposal.organization.isVerified ? '#059669' : '#D97706', borderWidth: 1.5 }]}>
                    <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                      <View style={styles.sectionHeaderLeft}>
                        <Ionicons
                          name={selectedProposal.organization.isVerified ? 'shield-checkmark' : 'shield-outline'}
                          size={20}
                          color={selectedProposal.organization.isVerified ? '#059669' : '#D97706'}
                        />
                        <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                          ORGANIZATION VERIFICATION
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={[
                          styles.verifyToggleBtn,
                          {
                            backgroundColor: selectedProposal.organization.isVerified ? '#FEF2F2' : '#ECFDF5',
                            borderColor: selectedProposal.organization.isVerified ? '#FCA5A5' : '#6EE7B7',
                          },
                        ]}
                        onPress={handleToggleVerification}
                      >
                        <Text
                          style={[
                            styles.verifyToggleBtnText,
                            { color: selectedProposal.organization.isVerified ? '#DC2626' : '#059669' },
                          ]}
                        >
                          {selectedProposal.organization.isVerified ? 'Revoke Verification' : 'Verify Organization'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.verificationStatusRow}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Current Credential Status:</Text>
                      {selectedProposal.organization.isVerified ? (
                        <View style={styles.verifiedPill}>
                          <Ionicons name="checkmark-done" size={14} color="#059669" />
                          <Text style={styles.verifiedPillText}>
                            {selectedProposal.organization.verificationBadge || 'Verified Partner'}
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.unverifiedPill}>
                          <Ionicons name="alert-circle" size={14} color="#D97706" />
                          <Text style={styles.unverifiedPillText}>Pending Document Verification</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Primary Admin Actions Bar */}
                  <View style={styles.overviewActionButtons}>
                    <TouchableOpacity
                      style={[styles.primaryActionBtn, { backgroundColor: '#2563EB' }]}
                      onPress={() => openAssignmentModal(selectedProposal)}
                    >
                      <Ionicons name="git-branch" size={18} color="#FFFFFF" />
                      <Text style={styles.primaryActionBtnText}>Assign to Police Unit / Station</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.secondaryActionBtn, { borderColor: colors.border, backgroundColor: colors.cardBackground }]}
                      onPress={() => openStatusModal(selectedProposal)}
                    >
                      <Ionicons name="create-outline" size={18} color={colors.textPrimary} />
                      <Text style={[styles.secondaryActionBtnText, { color: colors.textPrimary }]}>Update Donation Status</Text>
                    </TouchableOpacity>

                    <View style={styles.acceptRejectRow}>
                      <TouchableOpacity
                        style={[styles.halfActionBtn, { backgroundColor: '#059669' }]}
                        onPress={() => handleQuickAccept(selectedProposal)}
                      >
                        <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                        <Text style={styles.halfActionBtnText}>Accept Proposal</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.halfActionBtn, { backgroundColor: '#DC2626' }]}
                        onPress={() => handleQuickReject(selectedProposal)}
                      >
                        <Ionicons name="close-circle" size={16} color="#FFFFFF" />
                        <Text style={styles.halfActionBtnText}>Decline Proposal</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Direct Contact Triggers */}
                  <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                    <Text style={[styles.sectionHeading, { color: colors.textPrimary, marginBottom: 12 }]}>
                      CONTACT DONOR DIRECTLY
                    </Text>
                    <View style={styles.contactRowGroup}>
                      <TouchableOpacity
                        style={[styles.contactTileBtn, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}
                        onPress={() => handleCall(selectedProposal.organization.contactNumber)}
                      >
                        <Ionicons name="call" size={20} color="#059669" />
                        <View style={{ marginLeft: 10 }}>
                          <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Phone Call</Text>
                          <Text style={[styles.contactValue, { color: colors.textPrimary }]}>
                            {selectedProposal.organization.contactNumber}
                          </Text>
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.contactTileBtn, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}
                        onPress={() => handleEmail(selectedProposal.organization.email)}
                      >
                        <Ionicons name="mail" size={20} color="#4F46E5" />
                        <View style={{ marginLeft: 10 }}>
                          <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Email Compose</Text>
                          <Text style={[styles.contactValue, { color: colors.textPrimary }]}>
                            {selectedProposal.organization.email}
                          </Text>
                        </View>
                      </TouchableOpacity>

                      {selectedProposal.organization.website ? (
                        <TouchableOpacity
                          style={[styles.contactTileBtn, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}
                          onPress={() => handleOpenWebsite(selectedProposal.organization.website)}
                        >
                          <Ionicons name="globe-outline" size={20} color="#2563EB" />
                          <View style={{ marginLeft: 10 }}>
                            <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Official Website</Text>
                            <Text style={[styles.contactValue, { color: '#2563EB' }]} numberOfLines={1}>
                              {selectedProposal.organization.website}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </>
              )}

              {/* TAB 2: ORGANIZATION DETAILS */}
              {activeTab === 'org' && (
                <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                  <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                    <View style={styles.sectionHeaderLeft}>
                      <Ionicons name="business" size={18} color="#2563EB" />
                      <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>ORGANIZATION DOSSIER</Text>
                    </View>
                  </View>

                  <View style={styles.specGrid}>
                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Organization / NGO Name</Text>
                        <Text style={[styles.dossierValueBold, { color: colors.textPrimary }]}>
                          {selectedProposal.organization.name}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Organization Type</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProposal.organization.type}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Verification Status</Text>
                        <Text style={[styles.dossierValueBold, { color: selectedProposal.organization.isVerified ? '#059669' : '#D97706' }]}>
                          {selectedProposal.organization.isVerified ? 'Verified Organization' : 'Pending Verification'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Contact Person & Role</Text>
                        <Text style={[styles.dossierValueBold, { color: colors.textPrimary }]}>
                          {selectedProposal.organization.contactPerson}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Official Contact Phone</Text>
                        <Text style={[styles.dossierValueBold, { color: '#059669' }]}>
                          {selectedProposal.organization.contactNumber}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Official Email</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProposal.organization.email}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Registered Office Address</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProposal.organization.address}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Registration / Tax Identifications</Text>
                        <View style={[styles.codeBox, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}>
                          <Text style={[styles.codeText, { color: colors.textPrimary }]}>
                            {selectedProposal.organization.registrationDetails}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {selectedProposal.organization.website ? (
                      <View style={styles.specRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Website Link</Text>
                          <TouchableOpacity onPress={() => handleOpenWebsite(selectedProposal.organization.website)}>
                            <Text style={[styles.linkText, { color: '#2563EB' }]}>
                              {selectedProposal.organization.website}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : null}
                  </View>
                </View>
              )}

              {/* TAB 3: DONATION DETAILS & PROPOSAL */}
              {activeTab === 'donation' && (
                <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                  <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                    <View style={styles.sectionHeaderLeft}>
                      <Ionicons name="cube" size={18} color="#059669" />
                      <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>DONATION SPECIFICATIONS</Text>
                    </View>
                  </View>

                  <View style={styles.specGrid}>
                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Willing to Donate / Support Offer</Text>
                        <Text style={[styles.dossierValueBold, { color: colors.textPrimary }]}>
                          {selectedProposal.donation.willingToDonate}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Type of Donation</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProposal.donation.type}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Estimated Financial Value</Text>
                        <Text style={[styles.dossierValueBold, { color: '#059669' }]}>
                          {selectedProposal.donation.estimatedValue}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Quantity / Fleet Count</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProposal.donation.quantity}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Proposed Handover Date</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProposal.donation.proposedDate}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Intended Purpose & Civic Objective</Text>
                        <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                          {selectedProposal.donation.purpose}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Preferred Police Station / Unit</Text>
                        <Text style={[styles.dossierValueBold, { color: colors.primary }]}>
                          {selectedProposal.donation.preferredStationUnit}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Detailed Description & Specs</Text>
                        <Text style={[styles.dossierDescription, { color: colors.textPrimary }]}>
                          {selectedProposal.donation.description}
                        </Text>
                      </View>
                    </View>

                    {selectedProposal.donation.additionalRemarks ? (
                      <View style={styles.specRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Additional Donor Remarks</Text>
                          <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>
                            {selectedProposal.donation.additionalRemarks}
                          </Text>
                        </View>
                      </View>
                    ) : null}

                    {/* Proposal Attachments */}
                    {selectedProposal.donation.attachments && selectedProposal.donation.attachments.length > 0 && (
                      <View style={styles.specRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>Submitted Proposal Documents</Text>
                          {selectedProposal.donation.attachments.map((doc, idx) => (
                            <View key={idx} style={[styles.docRow, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC' }]}>
                              <Ionicons name="document-text" size={16} color="#DC2626" />
                              <Text style={[styles.docName, { color: colors.textPrimary }]} numberOfLines={1}>
                                {doc.name}
                              </Text>
                              <Text style={[styles.docSize, { color: colors.textMuted }]}>{doc.size}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* TAB 4: AUDIT HISTORY & REMARKS */}
              {activeTab === 'history' && (
                <View style={[styles.sectionBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                  <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.border }]}>
                    <View style={styles.sectionHeaderLeft}>
                      <Ionicons name="time" size={18} color={colors.primary} />
                      <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>CHRONOLOGICAL AUDIT LOG</Text>
                    </View>
                  </View>

                  {/* Add Remark Box */}
                  <View style={styles.addRemarkRow}>
                    <TextInput
                      style={[styles.remarkInput, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', color: colors.textPrimary, borderColor: colors.border }]}
                      placeholder="Add administrative review note..."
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

                  {/* Audit Timeline */}
                  <View style={styles.timelineContainer}>
                    {selectedProposal.history &&
                      selectedProposal.history.map((step, idx) => (
                        <View key={idx} style={styles.timelineItem}>
                          <View style={styles.timelineIconColumn}>
                            <View style={[styles.timelineDot, { backgroundColor: colors.primary }]} />
                            {idx < selectedProposal.history.length - 1 && <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />}
                          </View>
                          <View style={styles.timelineContent}>
                            <View style={styles.timelineTitleRow}>
                              <Text style={[styles.timelineStepTitle, { color: colors.textPrimary }]}>{step.step}</Text>
                              <Text style={[styles.timelineDate, { color: colors.textMuted }]}>{step.date}</Text>
                            </View>
                            <Text style={[styles.timelineNotes, { color: colors.textMuted }]}>{step.notes}</Text>
                          </View>
                        </View>
                      ))}
                  </View>

                  {/* Remarks List */}
                  {selectedProposal.adminRemarks && selectedProposal.adminRemarks.length > 0 && (
                    <View style={{ marginTop: 16 }}>
                      <Text style={[styles.dossierLabel, { color: colors.textMuted, marginBottom: 8 }]}>Internal Admin Notes</Text>
                      {selectedProposal.adminRemarks.map((rem) => (
                        <View key={rem.id} style={[styles.remarkBubble, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}>
                          <View style={styles.remarkMetaRow}>
                            <Text style={[styles.remarkAuthor, { color: colors.primary }]}>{rem.author}</Text>
                            <Text style={[styles.remarkDate, { color: colors.textMuted }]}>{rem.date}</Text>
                          </View>
                          <Text style={[styles.remarkText, { color: colors.textPrimary }]}>{rem.text}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </ScrollView>
          </View>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* VERIFY ORGANIZATION SUB-MODAL                                             */}
      {/* ========================================================================= */}
      {verifyModalVisible && (
        <Modal visible={verifyModalVisible} animationType="fade" transparent onRequestClose={() => setVerifyModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>VERIFY ORGANIZATION</Text>
              <TouchableOpacity onPress={() => setVerifyModalVisible(false)}>
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Verification Badge Title</Text>
            <TextInput
              style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="e.g. Verified Corporate CSR Partner"
              placeholderTextColor={colors.textLight}
              value={verificationBadgeName}
              onChangeText={setVerificationBadgeName}
            />

            <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Verification Notes / Clearance Reference</Text>
            <TextInput
              style={[styles.dialogTextArea, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="Enter MCA registry check, 80G verification, or officer note..."
              placeholderTextColor={colors.textLight}
              multiline
              numberOfLines={3}
              value={verificationNotes}
              onChangeText={setVerificationNotes}
            />

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setVerifyModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: '#059669' }]}
                onPress={handleConfirmVerification}
              >
                <Text style={styles.dialogConfirmText}>Confirm Verification</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      )}

      {/* ========================================================================= */}
      {/* UPDATE STATUS SUB-MODAL                                                   */}
      {/* ========================================================================= */}
      {statusModalVisible && (
        <Modal visible={statusModalVisible} animationType="fade" transparent onRequestClose={() => setStatusModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>UPDATE PROPOSAL STATUS</Text>
              <TouchableOpacity onPress={() => setStatusModalVisible(false)}>
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: height * 0.6 }}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Select New Status</Text>
              <View style={styles.statusOptionsContainer}>
                {DONATION_STATUSES.filter((s) => s !== 'ALL').map((st) => {
                  const isSelected = targetStatus === st;
                  return (
                    <TouchableOpacity
                      key={st}
                      style={[
                        styles.statusOptionBtn,
                        {
                          backgroundColor: isSelected ? '#2563EB' : isDarkMode ? '#1E293B' : '#F8FAFC',
                          borderColor: isSelected ? '#2563EB' : colors.border,
                        },
                      ]}
                      onPress={() => setTargetStatus(st)}
                    >
                      <Ionicons
                        name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                        size={16}
                        color={isSelected ? '#FFFFFF' : colors.textMuted}
                      />
                      <Text style={[styles.statusOptionText, { color: isSelected ? '#FFFFFF' : colors.textPrimary }]}>
                        {st}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 10 }]}>Status Change Notes</Text>
              <TextInput
                style={[styles.dialogTextArea, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', color: colors.textPrimary, borderColor: colors.border }]}
                placeholder="Reason or justification for status change..."
                placeholderTextColor={colors.textLight}
                multiline
                numberOfLines={3}
                value={statusChangeNotes}
                onChangeText={setStatusChangeNotes}
              />
            </ScrollView>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setStatusModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: '#2563EB' }]}
                onPress={handleSaveStatusChange}
              >
                <Text style={styles.dialogConfirmText}>Save Status</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      )}

      {/* ========================================================================= */}
      {/* ASSIGN TO DEPARTMENT / UNIT SUB-MODAL                                    */}
      {/* ========================================================================= */}
      {assignModalVisible && (
        <Modal visible={assignModalVisible} animationType="fade" transparent onRequestClose={() => setAssignModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.dialogBox, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.dialogHeader}>
              <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>ASSIGN TO POLICE DEPARTMENT</Text>
              <TouchableOpacity onPress={() => setAssignModalVisible(false)}>
                <Ionicons name="close" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: height * 0.65 }}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Select Receiving Police Wing / Unit *</Text>
              {POLICE_UNITS_DEPARTMENTS.map((unit) => {
                const isSelected = targetDepartment === unit;
                return (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      styles.stationSelectRow,
                      {
                        backgroundColor: isSelected ? (isDarkMode ? '#1E3A8A' : '#EFF6FF') : isDarkMode ? '#1E293B' : '#F8FAFC',
                        borderColor: isSelected ? '#2563EB' : colors.border,
                      },
                    ]}
                    onPress={() => setTargetDepartment(unit)}
                  >
                    <Ionicons name="git-branch" size={16} color={isSelected ? '#2563EB' : colors.textMuted} />
                    <Text
                      style={[
                        styles.stationSelectText,
                        { color: isSelected ? '#2563EB' : colors.textPrimary, fontWeight: isSelected ? '700' : '500' },
                      ]}
                    >
                      {unit}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 12 }]}>In-Charge Officer / Custodian</Text>
              <TextInput
                style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                placeholder="e.g. ACP Traffic Planning / Station House Officer"
                placeholderTextColor={colors.textLight}
                value={inChargeOfficer}
                onChangeText={setInChargeOfficer}
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 8 }]}>Handover / Delivery Location</Text>
              <TextInput
                style={[styles.dialogInput, { backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', color: colors.textPrimary, borderColor: colors.border }]}
                placeholder="e.g. Police Commissioner Office / Armed Reserve Yard"
                placeholderTextColor={colors.textLight}
                value={handoverLocation}
                onChangeText={setHandoverLocation}
              />

              <Text style={[styles.inputLabel, { color: colors.textMuted, marginTop: 8 }]}>Allocation Instructions</Text>
              <TextInput
                style={[styles.dialogTextArea, { backgroundColor: isDarkMode ? '#1E293B' : '#F8FAFC', color: colors.textPrimary, borderColor: colors.border }]}
                placeholder="Special instructions for unit deployment, maintenance log..."
                placeholderTextColor={colors.textLight}
                multiline
                numberOfLines={2}
                value={assignNotes}
                onChangeText={setAssignNotes}
              />
            </ScrollView>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { borderColor: colors.border }]}
                onPress={() => setAssignModalVisible(false)}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dialogConfirmBtn, { backgroundColor: '#2563EB' }]}
                onPress={handleSaveAssignment}
              >
                <Text style={styles.dialogConfirmText}>Confirm Allocation</Text>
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
    backgroundColor: '#059669',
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
  proposalCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
  },
  proposalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  orgHeaderLeft: {
    flex: 1,
    marginRight: 8,
  },
  orgName: {
    fontSize: 14,
    fontWeight: '800',
  },
  orgTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  orgTypeBadge: {
    fontSize: 11,
    fontWeight: '500',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    marginLeft: 3,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  proposalBody: {
    padding: 14,
  },
  donationTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  donationTypePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  donationTypePillText: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  valuePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  valuePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  donationDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  infoText: {
    fontSize: 12,
    marginLeft: 6,
    flex: 1,
  },
  assignedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  assignedBannerText: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  proposalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  dateText: {
    fontSize: 10,
  },
  footerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 3,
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
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: '#2563EB',
  },
  tabItemText: {
    fontSize: 12,
  },
  modalScrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  heroRow: {
    marginBottom: 12,
  },
  dossierHeroTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
    lineHeight: 22,
  },
  metricsTripleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricTile: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
  },
  metricValueBold: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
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
  verifyToggleBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  verifyToggleBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  verificationStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  verifiedPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
    marginLeft: 4,
  },
  unverifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  unverifiedPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
    marginLeft: 4,
  },
  overviewActionButtons: {
    gap: 10,
    marginBottom: 14,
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
  acceptRejectRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfActionBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  halfActionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  contactRowGroup: {
    gap: 8,
  },
  contactTileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  contactValue: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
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
  dossierDescription: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 2,
  },
  codeBox: {
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  codeText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
    marginTop: 2,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  docName: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  docSize: {
    fontSize: 11,
  },
  addRemarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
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
  timelineContainer: {
    marginTop: 6,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  timelineIconColumn: {
    alignItems: 'center',
    width: 20,
    marginRight: 10,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 3,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineStepTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  timelineDate: {
    fontSize: 10,
  },
  timelineNotes: {
    fontSize: 11,
    marginTop: 2,
    lineHeight: 16,
  },
  remarkBubble: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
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

  // Dialog Modals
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
  dialogInput: {
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 12,
    marginBottom: 10,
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

export default DonationSponsorView;
