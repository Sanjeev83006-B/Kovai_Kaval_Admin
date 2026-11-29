import React, { useState } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';

import { apiPatch } from '../services/apiClient';

const { width } = Dimensions.get('window');

const CaseDetailScreen = ({ route, navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const caseItem = route?.params?.caseItem || {};

  const [currentStatus, setCurrentStatus] = useState(caseItem.status || 'Active');
  const [updating, setUpdating] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return { bg: '#E8F5E9', text: '#2E7D32', icon: 'checkmark-circle', border: '#C8E6C9' };
      case 'Under Review': return { bg: '#FEF3C7', text: '#B45309', icon: 'hourglass-outline', border: '#FDE68A' };
      case 'Pending': return { bg: '#FEE2E2', text: '#DC2626', icon: 'alert-circle', border: '#FECACA' };
      default: return { bg: '#EFF6FF', text: '#2563EB', icon: 'information-circle', border: '#BFDBFE' };
    }
  };

  const statusStyle = getStatusColor(currentStatus);

  const handleCallOfficer = () => {
    Alert.alert(
      'Call Assigned Officer',
      `Connecting to ${caseItem.officerName || 'Officer'}\nPhone: ${caseItem.officerPhone || '+91 94441 23001'}\nStation: ${caseItem.officerStation || 'Coimbatore Police'}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Place Call', onPress: () => Alert.alert('Dialing', `Calling ${caseItem.officerPhone}...`) },
      ]
    );
  };

  const handleRadioDispatch = () => {
    Alert.alert(
      'Radio Dispatch',
      `Transmitting dispatch order to ${caseItem.officerUnit || 'Patrol Unit'} on Encrypted Channel 4...`,
      [{ text: 'OK' }]
    );
  };

  const handleUpdateStatus = async (newStatus) => {
    const rawId = caseItem.originalId || String(caseItem.id || '').replace(/^[a-z]+-/, '');
    const itemType = caseItem.itemType || (String(caseItem.caseNo || '').startsWith('PET') ? 'COMPLAINT' : 'INCIDENT');
    setUpdating(true);

    try {
      if (itemType === 'COMPLAINT') {
        await apiPatch(`/complaints/${rawId}/status`, {
          status: newStatus.toUpperCase().replace(/\s+/g, '_'),
          remarks: `Status transitioned to ${newStatus} from Admin Case Dossier.`,
        });
      } else if (itemType === 'LOCKED_HOME') {
        await apiPatch(`/locked-homes/${rawId}/status`, {
          status: newStatus.toUpperCase().replace(/\s+/g, '_'),
          remarks: `Status transitioned to ${newStatus} from Admin Case Dossier.`,
        });
      } else if (itemType === 'SENIOR_CITIZEN') {
        await apiPatch(`/senior-citizens/${rawId}/status`, {
          status: newStatus.toUpperCase().replace(/\s+/g, '_'),
          remarks: `Status transitioned to ${newStatus} from Admin Case Dossier.`,
        });
      } else if (itemType === 'SOS') {
        await apiPatch(`/sos/${rawId}/status`, {
          status: newStatus.toUpperCase().replace(/\s+/g, '_'),
          remarks: `Status transitioned to ${newStatus} from Admin Case Dossier.`,
        });
      } else {
        await apiPatch(`/incidents/${rawId}/status`, {
          status: newStatus.toUpperCase().replace(/\s+/g, '_'),
          remarks: `Status transitioned to ${newStatus} from Admin Case Dossier.`,
        });
      }
      setCurrentStatus(newStatus);
      Alert.alert('Status Updated', `Case ${caseItem.caseNo || rawId} status changed to ${newStatus} in PostgreSQL.`);
    } catch (err) {
      console.error('[STATUS UPDATE ERROR]:', err);
      Alert.alert('Update Failed', err.message || 'Could not update status on central database.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.headerBackground }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>

        {/* Top Header */}
        <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={[styles.backButton, { backgroundColor: colors.iconBoxBackground }]}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <LogoSvg width={30} height={30} />
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>CASE DOSSIER</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>{caseItem.caseNo || 'CASE DETAILS'}</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: colors.iconBoxBackground }]}
            onPress={() => Alert.alert('Share Dossier', 'Encrypted PDF generated and ready for departmental transmission.')}
            activeOpacity={0.7}
          >
            <Ionicons name="share-outline" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
        >
          {/* Main Case Title & Status Card */}
          <View style={[styles.mainCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <View style={styles.caseTopRow}>
              <View style={[styles.categoryBadge, { backgroundColor: colors.iconBoxBackground }]}>
                <Text style={[styles.categoryBadgeText, { color: colors.textPrimary }]}>
                  {caseItem.badge || 'Police Report'}
                </Text>
              </View>

              {/* Big Status Badge */}
              <View style={[styles.bigStatusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
                <Ionicons name={statusStyle.icon} size={16} color={statusStyle.text} />
                <Text style={[styles.bigStatusText, { color: statusStyle.text }]}>
                  {currentStatus.toUpperCase()}
                </Text>
              </View>
            </View>

            <Text style={[styles.caseTitle, { color: colors.textDark }]}>
              {caseItem.title || 'Police Incident'}
            </Text>

            <View style={styles.priorityRow}>
              <View style={styles.priorityTag}>
                <Ionicons name="alert" size={12} color="#DC2626" />
                <Text style={styles.priorityText}>Priority: {caseItem.priority || 'HIGH'}</Text>
              </View>
              <View style={styles.timeTag}>
                <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                <Text style={[styles.timeText, { color: colors.textMuted }]}>{caseItem.time || 'Today'}</Text>
              </View>
            </View>
          </View>

          {/* Assigned Police Officer Card */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionHeaderTitle, { color: colors.textMuted }]}>ASSIGNED POLICE PERSONNEL</Text>

            <View style={[styles.officerCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <View style={styles.officerProfileRow}>
                <View style={[styles.officerAvatar, { backgroundColor: colors.primary, borderColor: colors.border }]}>
                  <Ionicons name="shield" size={32} color="#FFFFFF" />
                  <View style={styles.officerStar}>
                    <Ionicons name="star" size={10} color="#FFFFFF" />
                  </View>
                </View>

                <View style={styles.officerDetails}>
                  <Text style={[styles.officerNameText, { color: colors.textDark }]}>
                    {caseItem.officerName || 'Inspector K. Arumugam'}
                  </Text>
                  <Text style={[styles.officerRankText, { color: colors.textPrimary }]}>
                    {caseItem.officerRank || 'Sub-Inspector of Police'}
                  </Text>
                  <Text style={[styles.officerStationText, { color: colors.textMuted }]}>
                    {caseItem.officerStation || 'B-1 RS Puram Police Station'}
                  </Text>
                  <View style={styles.badgeChipsRow}>
                    <View style={[styles.miniChip, { backgroundColor: colors.iconBoxBackground }]}>
                      <Text style={[styles.miniChipText, { color: colors.textPrimary }]}>
                        Badge: {caseItem.officerBadge || 'POL-4820'}
                      </Text>
                    </View>
                    <View style={[styles.miniChip, { backgroundColor: '#EDE9FE' }]}>
                      <Text style={[styles.miniChipText, { color: '#6D28D9' }]}>
                        {caseItem.officerUnit || 'Patrol Unit P-4'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Direct Communication Buttons */}
              <View style={styles.officerActionButtons}>
                <TouchableOpacity 
                  style={[styles.callOfficerBtn, { backgroundColor: colors.primary }]}
                  onPress={handleCallOfficer}
                  activeOpacity={0.8}
                >
                  <Ionicons name="call" size={16} color="#FFFFFF" />
                  <Text style={styles.callOfficerBtnText}>
                    Call {caseItem.officerPhone ? caseItem.officerPhone : 'Officer'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.radioBtn, { backgroundColor: colors.iconBoxBackground, borderColor: colors.border }]}
                  onPress={handleRadioDispatch}
                  activeOpacity={0.8}
                >
                  <Ionicons name="radio" size={18} color={colors.textPrimary} />
                  <Text style={[styles.radioBtnText, { color: colors.textPrimary }]}>Radio Dispatch</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Incident Location Card */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionHeaderTitle, { color: colors.textMuted }]}>INCIDENT LOCATION & JURISDICTION</Text>

            <View style={[styles.infoCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="location" size={20} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Coimbatore Address</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {caseItem.address || caseItem.loc || 'RS Puram, Coimbatore'}
                  </Text>
                </View>
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

              <TouchableOpacity 
                style={[styles.mapShortcutBtn, { backgroundColor: colors.iconBoxBackground }]}
                onPress={() => navigation.navigate('LocationMap')}
                activeOpacity={0.7}
              >
                <Ionicons name="map-outline" size={16} color={colors.textPrimary} />
                <Text style={[styles.mapShortcutText, { color: colors.textPrimary }]}>
                  Open in Interactive Coimbatore Map
                </Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Citizen / Complainant Details */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionHeaderTitle, { color: colors.textMuted }]}>CITIZEN / COMPLAINANT INFORMATION</Text>

            <View style={[styles.infoCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="person" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Registered Citizen</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {caseItem.citizenName || 'S. Natarajan (Citizen)'}
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.citizenCallBtn}
                  onPress={() => Alert.alert('Dialing Citizen', `Calling ${caseItem.citizenPhone || '+91 98422 11090'}...`)}
                >
                  <Ionicons name="call" size={16} color="#2E7D32" />
                </TouchableOpacity>
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="call-outline" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Contact Phone</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {caseItem.citizenPhone || '+91 98422 11090'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Case Description & Investigation Log */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionHeaderTitle, { color: colors.textMuted }]}>CASE NOTES & PATROL TIMELINE</Text>

            <View style={[styles.infoCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <Text style={[styles.descriptionText, { color: colors.textDark }]}>
                {caseItem.description || 'Patrol officer dispatched for routine verification and safety assurance.'}
              </Text>

              {caseItem.actionsTaken && caseItem.actionsTaken.length > 0 && (
                <>
                  <View style={[styles.cardDivider, { backgroundColor: colors.divider, marginVertical: 12 }]} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted, marginBottom: 8 }]}>ACTIVITY LOG</Text>
                  
                  {caseItem.actionsTaken.map((log, index) => (
                    <View key={index} style={styles.logRow}>
                      <View style={styles.logDot} />
                      <Text style={[styles.logTime, { color: colors.textPrimary }]}>{log.time}</Text>
                      <Text style={[styles.logText, { color: colors.textMuted }]}>{log.text}</Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          </View>

          {/* Status Update Quick Controls */}
          <View style={styles.sectionWrapper}>
            <Text style={[styles.sectionHeaderTitle, { color: colors.textMuted }]}>UPDATE CASE STATUS</Text>

            <View style={styles.statusButtonsRow}>
              <TouchableOpacity 
                style={[
                  styles.statusSelectBtn, 
                  currentStatus === 'Completed' && styles.statusBtnActiveCompleted
                ]}
                onPress={() => handleUpdateStatus('Completed')}
              >
                <Ionicons name="checkmark-circle" size={16} color={currentStatus === 'Completed' ? '#FFFFFF' : '#2E7D32'} />
                <Text style={[styles.statusSelectBtnText, currentStatus === 'Completed' && { color: '#FFFFFF' }]}>
                  Completed
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.statusSelectBtn, 
                  currentStatus === 'Under Review' && styles.statusBtnActiveReview
                ]}
                onPress={() => handleUpdateStatus('Under Review')}
              >
                <Ionicons name="hourglass" size={16} color={currentStatus === 'Under Review' ? '#FFFFFF' : '#B45309'} />
                <Text style={[styles.statusSelectBtnText, currentStatus === 'Under Review' && { color: '#FFFFFF' }]}>
                  Under Review
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.statusSelectBtn, 
                  currentStatus === 'Pending' && styles.statusBtnActivePending
                ]}
                onPress={() => handleUpdateStatus('Pending')}
              >
                <Ionicons name="alert-circle" size={16} color={currentStatus === 'Pending' ? '#FFFFFF' : '#DC2626'} />
                <Text style={[styles.statusSelectBtnText, currentStatus === 'Pending' && { color: '#FFFFFF' }]}>
                  Pending
                </Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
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
  backButton: {
    padding: 8,
    borderRadius: 8,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleContainer: {
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  mainCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  caseTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  bigStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    gap: 5,
  },
  bigStatusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  caseTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
    marginBottom: 12,
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  priorityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DC2626',
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionWrapper: {
    marginBottom: 16,
  },
  sectionHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  officerCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  officerProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  officerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    marginRight: 14,
    position: 'relative',
  },
  officerStar: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#D97706',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  officerDetails: {
    flex: 1,
  },
  officerNameText: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  officerRankText: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  officerStationText: {
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 6,
  },
  badgeChipsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  miniChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  miniChipText: {
    fontSize: 10,
    fontWeight: '700',
  },
  officerActionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  callOfficerBtn: {
    flex: 1.2,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  callOfficerBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  radioBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  radioBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  infoCard: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  cardDivider: {
    height: 1,
    marginVertical: 6,
  },
  citizenCallBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapShortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  mapShortcutText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
    marginLeft: 8,
  },
  descriptionText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  logDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
    marginTop: 6,
    marginRight: 8,
  },
  logTime: {
    fontSize: 11,
    fontWeight: '700',
    width: 65,
  },
  logText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  statusButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statusSelectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    gap: 4,
  },
  statusSelectBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  statusBtnActiveCompleted: {
    backgroundColor: '#2E7D32',
  },
  statusBtnActiveReview: {
    backgroundColor: '#B45309',
  },
  statusBtnActivePending: {
    backgroundColor: '#DC2626',
  },
});

export default CaseDetailScreen;
