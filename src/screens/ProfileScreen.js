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
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';

import { apiGet, apiPatch } from '../services/apiClient';

const { width } = Dimensions.get('window');

const ProfileScreen = ({ navigation }) => {
  const { isDarkMode, colors, toggleTheme } = useTheme();
  const [profile, setProfile] = useState(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const res = await apiGet('/auth/me');
      if (res && res.data) {
        const u = res.data;
        setProfile(u);
        setBiometricEnabled(!!u.biometric_enabled);
        setNotificationsEnabled(u.notifications_enabled !== false);
      }
    } catch (err) {
      console.warn('[PROFILE FETCH ERROR]:', err.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchProfile();
  }, []);

  const handleToggleBiometric = async (val) => {
    setBiometricEnabled(val);
    try {
      await apiPatch('/auth/preferences', {
        biometricEnabled: val,
        notificationsEnabled,
      });
    } catch (err) {
      console.warn('[UPDATE PREFERENCES ERROR]:', err.message);
    }
  };

  const handleToggleNotifications = async (val) => {
    setNotificationsEnabled(val);
    try {
      await apiPatch('/auth/preferences', {
        biometricEnabled,
        notificationsEnabled: val,
      });
    } catch (err) {
      console.warn('[UPDATE PREFERENCES ERROR]:', err.message);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Secure Logout',
      'Are you sure you want to terminate your current administrative session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
        },
      ]
    );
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
            <LogoSvg width={32} height={32} />
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>OFFICER PROFILE</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>COIMBATORE CITY POLICE</Text>
            </View>
          </View>

          <View style={styles.badgeActiveSession}>
            <View style={styles.greenPulseDot} />
            <Text style={styles.activeSessionText}>LIVE</Text>
          </View>
        </View>

        {/* Scrollable Content */}
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
        >
          {/* Officer Hero Card */}
          <View style={[styles.heroCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <View style={styles.avatarWrapper}>
              <View style={[styles.avatarCircle, { backgroundColor: colors.primary, borderColor: colors.border }]}>
                <Ionicons name="shield" size={44} color="#FFFFFF" />
              </View>
              <View style={styles.rankBadge}>
                <Ionicons name="star" size={12} color="#FFFFFF" />
              </View>
            </View>

            <Text style={[styles.officerName, { color: colors.textDark }]}>
              {profile?.name || profile?.full_name || 'K. Sanjeev Balraj'}
            </Text>
            <Text style={[styles.officerDesignation, { color: colors.textMuted }]}>
              {profile?.rank || 'Superintendent of Police'} / {profile?.role === 'ADMIN' ? 'System Administrator' : profile?.role || 'Administrator'}
            </Text>

            <View style={styles.badgeRow}>
              <View style={[styles.idBadge, { backgroundColor: colors.iconBoxBackground }]}>
                <Ionicons name="id-card-outline" size={13} color={colors.textPrimary} />
                <Text style={[styles.idBadgeText, { color: colors.textPrimary }]}>
                  {profile?.police_id || 'ADM-9402'}
                </Text>
              </View>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={13} color="#2E7D32" />
                <Text style={styles.verifiedBadgeText}>Verified Officer</Text>
              </View>
              <View style={[styles.accessBadge, isDarkMode && { backgroundColor: '#312E81' }]}>
                <Text style={[styles.accessBadgeText, isDarkMode && { color: '#A5B4FC' }]}>Level 1 Clearance</Text>
              </View>
            </View>
          </View>

          {/* Portal Display & Theme Preferences */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>PORTAL DISPLAY & THEME</Text>

            <View style={[styles.infoCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons 
                    name={isDarkMode ? 'moon' : 'sunny'} 
                    size={20} 
                    color={isDarkMode ? '#60A5FA' : '#EAB308'} 
                  />
                </View>
                <View style={styles.infoContent}>
                  <View style={styles.themeTitleRow}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                      {isDarkMode ? 'NIGHT PATROL MODE' : 'DAYTIME TACTICAL MODE'}
                    </Text>
                    <View style={[styles.themePillBadge, { backgroundColor: isDarkMode ? '#1E3A8A' : '#FEF3C7' }]}>
                      <Text style={[styles.themePillText, { color: isDarkMode ? '#93C5FD' : '#B45309' }]}>
                        {isDarkMode ? 'DARK' : 'LIGHT'}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {isDarkMode ? 'High-Contrast Dark Theme' : 'Standard Daytime Light Theme'}
                  </Text>
                  <Text style={[styles.infoSubtext, { color: colors.textMuted, marginTop: 2 }]}>
                    {isDarkMode 
                      ? 'OLED dark palette optimized for night dispatch and low eye strain' 
                      : 'High-visibility daytime display for field and station operations'}
                  </Text>
                </View>
                <Switch
                  value={isDarkMode}
                  onValueChange={toggleTheme}
                  trackColor={{ false: '#CBD5E1', true: colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>

          {/* Posting & Department Details */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>DEPARTMENT & POSTING</Text>

            <View style={[styles.infoCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="business" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Jurisdiction / Command</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>Coimbatore City Police Commissionerate</Text>
                </View>
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="location" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Station / Office</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {profile?.station_name || 'City Central Headquarters, Police Control Hub'}
                  </Text>
                </View>
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="mail" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Official Email</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {profile?.email || 'admin.cbe@tnpolice.gov.in'}
                  </Text>
                </View>
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="call" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Emergency Line / Mobile</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {profile?.phone || '+91 94440 12345 (Intercom #204)'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* System Security & Access */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>SECURITY & ACCESS CONTROL</Text>

            <View style={[styles.infoCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="lock-closed" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>System Permissions</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>Full Master Administrative Access (Root)</Text>
                </View>
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="finger-print" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Biometric 2FA Authentication</Text>
                  <Text style={[styles.infoSubtext, { color: colors.textMuted }]}>Require biometric verification for sensitive tasks</Text>
                </View>
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleToggleBiometric}
                  trackColor={{ false: '#CBD5E1', true: colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

              <View style={styles.infoRow}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="notifications" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Critical SOS & Emergency Alerts</Text>
                  <Text style={[styles.infoSubtext, { color: colors.textMuted }]}>High priority notifications from patrol teams</Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={handleToggleNotifications}
                  trackColor={{ false: '#CBD5E1', true: colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>

          {/* Account & Security Actions */}
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>ADMINISTRATIVE CONTROLS</Text>

            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
              onPress={() => navigation.navigate('ResetPassword')}
              activeOpacity={0.7}
            >
              <View style={styles.actionLeft}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="key-outline" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>Update Password & PIN</Text>
                  <Text style={[styles.actionSubtitle, { color: colors.textMuted }]}>Change portal login credentials & OTP settings</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
              onPress={() => Alert.alert('Audit Log', 'Security audit log requested. Encrypted log will be dispatched to your registered email.')}
              activeOpacity={0.7}
            >
              <View style={styles.actionLeft}>
                <View style={[styles.infoIconBox, { backgroundColor: colors.iconBoxBackground }]}>
                  <Ionicons name="document-text-outline" size={18} color={colors.textPrimary} />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>Download Security Audit Log</Text>
                  <Text style={[styles.actionSubtitle, { color: colors.textMuted }]}>View timestamped dispatch & login sessions</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
            </TouchableOpacity>

            {/* Logout Button */}
            <TouchableOpacity 
              style={[styles.logoutCard, isDarkMode && { backgroundColor: '#450A0A', borderColor: '#7F1D1D' }]} 
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <Ionicons name="log-out-outline" size={20} color={isDarkMode ? '#FCA5A5' : '#D32F2F'} />
              <Text style={[styles.logoutCardText, isDarkMode && { color: '#FCA5A5' }]}>Secure System Logout</Text>
            </TouchableOpacity>

            <View style={styles.sessionFooter}>
              <Text style={[styles.sessionFooterText, { color: colors.textLight }]}>
                Terminal ID: CBE-HQ-KAVAL-01 • TLS 1.3 256-bit Encrypted
              </Text>
            </View>
          </View>

        </ScrollView>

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
            onPress={() => navigation.navigate('LocationMap')}
            activeOpacity={0.7}
          >
            <Ionicons name="location-outline" size={24} color={colors.textMuted} />
            <Text style={[styles.tabLabel, { color: colors.textMuted }]}>Location</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.tabItem}
            activeOpacity={1}
          >
            <Ionicons name="person" size={24} color={colors.textPrimary} />
            <Text style={[styles.tabLabel, { color: colors.textPrimary, fontWeight: '700' }]}>Profile</Text>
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 6,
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
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  badgeActiveSession: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  greenPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2E7D32',
    marginRight: 4,
  },
  activeSessionText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#2E7D32',
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
  },
  heroCard: {
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 14,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
  },
  rankBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#D97706',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  officerName: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  officerDesignation: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 14,
    paddingHorizontal: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  idBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  idBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2E7D32',
  },
  accessBadge: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  accessBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6D28D9',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 4,
  },
  infoCard: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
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
    paddingVertical: 12,
  },
  themeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  themePillBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  themePillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  infoIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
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
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  infoSubtext: {
    fontSize: 11,
    lineHeight: 15,
  },
  cardDivider: {
    height: 1,
  },
  actionCard: {
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 11,
  },
  logoutCard: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 8,
  },
  logoutCardText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#D32F2F',
    letterSpacing: 0.5,
  },
  sessionFooter: {
    marginTop: 16,
    alignItems: 'center',
  },
  sessionFooterText: {
    fontSize: 10,
    fontWeight: '600',
  },
  bottomTabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 75,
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
});

export default ProfileScreen;
