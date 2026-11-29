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
  TextInput,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';
import { getReports, exportReportsToCsv, getExportReportUrl } from '../services/reportsService';

const { width } = Dimensions.get('window');

const ReportsScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [activeCategory, setActiveCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const loadReports = async () => {
    try {
      const data = await getReports(searchQuery, activeCategory);
      setReports(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const url = getExportReportUrl(searchQuery, activeCategory);
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.document) {
        const csv = await exportReportsToCsv(searchQuery, activeCategory);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = window.document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', `Coimbatore_Police_Master_Audit_Report_${new Date().toISOString().slice(0, 10)}.csv`);
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
        Alert.alert('Export Complete', 'Audit report CSV downloaded successfully.');
      } else {
        const canOpen = await Linking.canOpenURL(url).catch(() => false);
        if (canOpen) {
          await Linking.openURL(url);
        } else {
          await exportReportsToCsv(searchQuery, activeCategory);
          Alert.alert('Report Generated', `Master report generated with ${reports.length} records.`);
        }
      }
    } catch (err) {
      console.error('[EXPORT ERROR]:', err);
      Alert.alert('Export Failed', err.message || 'Could not generate report.');
    } finally {
      setIsExporting(false);
    }
  };

  React.useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      loadReports();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, activeCategory]);

  const onRefresh = () => {
    setRefreshing(true);
    loadReports();
  };

  const totalCount = reports.length;
  const pendingCount = reports.filter(r => (r.status || '').includes('PEND') || (r.status || '').includes('SUBMIT') || (r.status || '').includes('RECEIV')).length;
  const newCount = reports.filter(r => (r.status || '').includes('NEW') || (r.status || '').includes('ACTIVE') || (r.status || '').includes('RECEIV')).length;
  const reviewCount = reports.filter(r => (r.status || '').includes('REVIEW') || (r.status || '').includes('ENQUIRY') || (r.status || '').includes('ASSIGN')).length;
  const progressCount = reports.filter(r => (r.status || '').includes('PROGRESS') || (r.status || '').includes('MONITOR') || (r.status || '').includes('SURVEILLANCE') || (r.status || '').includes('DISPATCH')).length;
  const closedCount = reports.filter(r => (r.status || '').includes('CLOSED') || (r.status || '').includes('RESOLV') || (r.status || '').includes('RETURN')).length;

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
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>ADMINISTRATION • REPORTS</Text>
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.profileIcon, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            <Ionicons name="person" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Scrollable Content */}
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
        >
          
          {/* Top Registry Card */}
          <View style={[styles.registryCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <View style={styles.registryHeader}>
              <View style={styles.registryHeaderLeft}>
                <View style={styles.darkDot} />
                <Text style={[styles.registryTitle, { color: colors.textPrimary }]}>ADMINISTRATIVE CASES{'\n'}REGISTRY</Text>
              </View>
              <Text style={[styles.registryCityText, { color: colors.textMuted }]}>Coimbatore City{'\n'}Police</Text>
            </View>
            
            <View style={styles.registryTotalRow}>
              <View style={styles.totalCasesCol}>
                <Text style={[styles.totalCasesNum, { color: colors.textPrimary }]}>{totalCount}</Text>
                <Text style={[styles.totalCasesLabel, { color: colors.textMuted }]}>Total Active Cases</Text>
              </View>
              <View style={styles.pendingBadge}>
                <Ionicons name="time-outline" size={12} color={colors.primary} />
                <Text style={styles.pendingBadgeText}>{pendingCount} Pending Review</Text>
              </View>
            </View>

            <View style={styles.statusGrid}>
              <View style={[styles.statusBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                <Text style={styles.statusBoxNum}>{newCount}</Text>
                <Text style={[styles.statusBoxLabel, { color: colors.textPrimary }]}>NEW</Text>
              </View>
              <View style={[styles.statusBox, styles.statusBoxReview, isDarkMode && { backgroundColor: '#2D1B69' }]}>
                <Text style={styles.statusBoxNum}>{reviewCount}</Text>
                <Text style={[styles.statusBoxLabel, { color: colors.textPrimary }]}>REVIEW</Text>
              </View>
              <View style={[styles.statusBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                <Text style={styles.statusBoxNum}>{progressCount}</Text>
                <Text style={[styles.statusBoxLabel, { color: colors.textPrimary }]}>PROGRESS</Text>
              </View>
              <View style={[styles.statusBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                <Text style={styles.statusBoxNum}>{closedCount}</Text>
                <Text style={[styles.statusBoxLabel, { color: colors.textPrimary }]}>CLOSED</Text>
              </View>
            </View>
          </View>

          {/* Search Bar */}
          <View style={[styles.searchContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Ionicons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Search by Case ID, Beat, or Type..."
              placeholderTextColor={colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Filter Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            {[
              'All Categories',
              'Incidents',
              'Complaints',
              'Emergency SOS',
              'Locked House',
              'Senior Citizen',
              'Women Safety',
              'Cyber Fraud',
              'Lost Property',
              'Event Permissions',
              'Safety Support',
              'Civic Sponsors',
            ].map((tab) => (
              <TouchableOpacity 
                key={tab} 
                style={[
                  styles.filterTab, 
                  { backgroundColor: activeCategory === tab ? colors.primary : colors.cardBackground, borderColor: activeCategory === tab ? colors.primary : colors.border }
                ]}
                onPress={() => setActiveCategory(tab)}
              >
                <Text style={[styles.filterTabText, { color: activeCategory === tab ? '#FFFFFF' : colors.textPrimary }]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Summary Report Export */}
          <View style={[styles.exportCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <View style={[styles.exportIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
              <Ionicons name="stats-chart" size={16} color={colors.primary} />
            </View>
            <View style={styles.exportTextCol}>
              <Text style={[styles.exportTitle, { color: colors.textPrimary }]}>Commissioner Office Master{'\n'}Audit Report</Text>
              <Text style={[styles.exportSub, { color: colors.textMuted }]}>{reports.length} Records • 10 Operational Modules</Text>
            </View>
            <TouchableOpacity 
              style={[styles.exportBtn, isExporting && { opacity: 0.7 }]}
              onPress={handleExport}
              disabled={isExporting}
              activeOpacity={0.8}
            >
              {isExporting ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <Ionicons name="download-outline" size={14} color="#FFF" />
                  <Text style={styles.exportBtnText}>Export CSV</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Selected Case Dossier */}
          <View style={[styles.dossierCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <View style={styles.dossierHeader}>
              <View style={styles.dossierHeaderLeft}>
                <Ionicons name="folder-open-outline" size={16} color={colors.primary} />
                <Text style={[styles.dossierTitle, { color: colors.textPrimary }]}>SELECTED CASE DOSSIER</Text>
              </View>
              <View style={styles.badgeReview}>
                <Text style={styles.badgeReviewText}>Under Review</Text>
              </View>
            </View>

            <View style={styles.dossierCaseInfo}>
              <View>
                <Text style={[styles.dossierCaseId, { color: colors.textPrimary }]}>#KK-2024-8841</Text>
                <Text style={[styles.dossierCaseName, { color: colors.textPrimary }]}>Locked House Vacation Surveillance</Text>
              </View>
              <View style={styles.badgePriority}>
                <Text style={styles.badgePriorityText}>Priority: Level 2</Text>
              </View>
            </View>

            <View style={[styles.dossierGrid, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
              <View style={styles.dossierCol}>
                <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>JURISDICTION & BEAT</Text>
                <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>B-1 RS Puram PS</Text>
              </View>
              <View style={styles.dossierCol}>
                <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>SUBMISSION DATE</Text>
                <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>24 Oct 2024, 08:30 AM</Text>
              </View>
            </View>
            <View style={[styles.dossierGrid, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
              <View style={styles.dossierCol}>
                <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>SURVEILLANCE SPAN</Text>
                <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>24 Oct - 04 Nov (12D)</Text>
              </View>
              <View style={styles.dossierCol}>
                <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>PREMISES CLASS</Text>
                <Text style={[styles.dossierValue, { color: colors.textPrimary }]}>Villa (CCTV Active)</Text>
              </View>
            </View>

            <View style={[styles.verificationRow, { backgroundColor: isDarkMode ? colors.headerBackground : '#F8FAFC' }]}>
              <Text style={[styles.dossierLabel, { color: colors.textMuted }]}>VERIFICATION RECORD</Text>
              <View style={styles.verificationInner}>
                <Ionicons name="checkmark-circle-outline" size={16} color={colors.primary} style={{ marginTop: 2 }} />
                <Text style={[styles.verificationText, { color: colors.textPrimary }]}>Beat Officer Routine Check Recorded (Log #842)</Text>
              </View>
            </View>

            <View style={styles.dossierActions}>
              <TouchableOpacity style={[styles.dossierBtn, { backgroundColor: isDarkMode ? colors.headerBackground : '#E8EDF8' }]}>
                <Ionicons name="print-outline" size={14} color={colors.primary} />
                <Text style={styles.dossierBtnText}>Print Summary</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.dossierBtn, { backgroundColor: isDarkMode ? colors.headerBackground : '#E8EDF8' }]}>
                <Ionicons name="document-text-outline" size={14} color={colors.primary} />
                <Text style={styles.dossierBtnText}>Export PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.dossierIconBtn, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                <Ionicons name="flag-outline" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Recent Registry Inflow Header */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Registry Inflow</Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>Latest citizen logs across Coimbatore sectors</Text>
            </View>
            <Text style={[styles.showingText, { color: colors.textMuted }]}>Showing 5 of 184</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
          ) : reports.length === 0 ? (
            <Text style={{ textAlign: 'center', marginTop: 20, color: colors.textMuted }}>No cases found.</Text>
          ) : (
            reports.map((item, idx) => (
              <View key={item.id} style={[styles.registryListItem, { backgroundColor: colors.cardBackground, borderColor: colors.border }, idx === 0 && styles.registryListSelected]}>
                {idx === 0 && <View style={styles.selectedBorder} />}
                <View style={{ flex: 1 }}>
                  <View style={styles.listHeaderRow}>
                    <Text style={[styles.listCaseId, { color: colors.primary }]}>{item.caseId}</Text>
                    <View style={[
                      styles.badgeReviewSmall, 
                      item.status === 'ACTIVE' ? styles.badgeProgress : item.status === 'RESOLVED' ? styles.badgeCompleted : null
                    ]}>
                      <Text style={[
                        styles.badgeReviewSmallText, 
                        item.status === 'ACTIVE' ? { color: colors.primary } : item.status === 'RESOLVED' ? { color: colors.textMuted } : null
                      ]}>
                        {item.status}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }} />
                    <Text style={[styles.listTime, { color: colors.textMuted }]}>{item.date}</Text>
                  </View>
                  <Text style={[styles.listTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                  <View style={styles.listLocationRow}>
                    <View style={styles.listLocationLeft}>
                      <Ionicons name="location-outline" size={12} color={colors.textMuted} />
                      <Text style={[styles.listLocationText, { color: colors.textMuted }]}>{item.type}</Text>
                    </View>
                    {idx === 0 ? (
                      <View style={styles.eyeIconBox}>
                        <Ionicons name="eye" size={14} color="#FFF" />
                      </View>
                    ) : (
                      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                    )}
                  </View>
                </View>
              </View>
            ))
          )}

          {/* Footer Note */}
          <View style={[styles.footerNote, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.footerNoteText, { color: colors.textMuted }]}>Kovai Kaval Administration • Read-Only Supervisory Portal</Text>
          </View>

        </ScrollView>

        {/* Bottom Tab Bar */}
        <View style={[styles.bottomTabBar, { backgroundColor: colors.bottomBarBackground, borderTopColor: colors.border }]}>
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('AdminDashboard')}>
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
  profileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  registryCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    marginBottom: 15,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  registryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  registryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  darkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 4,
    marginRight: 8,
  },
  registryTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.5,
    lineHeight: 16,
  },
  registryCityText: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'right',
  },
  registryTotalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  totalCasesCol: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  totalCasesNum: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
  },
  totalCasesLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 10,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EDF8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginLeft: 15,
    marginBottom: 4,
  },
  pendingBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    marginLeft: 4,
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusBox: {
    flex: 1,
    backgroundColor: '#F4F7FC',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statusBoxReview: {
    backgroundColor: '#EAE6FF',
  },
  statusBoxNum: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 4,
  },
  statusBoxLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textDark,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 48,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    marginBottom: 15,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.textDark,
  },
  filtersScroll: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    height: 36,
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textDark,
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  exportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  exportIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F4F7FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  exportTextCol: {
    flex: 1,
  },
  exportTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  exportSub: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  exportBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 6,
  },
  dossierCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  dossierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  dossierHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dossierTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    marginLeft: 8,
  },
  badgeReview: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeReviewText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  dossierCaseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  dossierCaseId: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
  },
  dossierCaseName: {
    fontSize: 12,
    color: colors.textDark,
    marginTop: 4,
    fontWeight: '500',
  },
  badgePriority: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgePriorityText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textDark,
  },
  dossierGrid: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderRadius: 8,
    marginBottom: 2,
  },
  dossierCol: {
    flex: 1,
  },
  dossierLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 4,
  },
  dossierValue: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textDark,
  },
  verificationRow: {
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    marginBottom: 20,
  },
  verificationInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  verificationText: {
    fontSize: 11,
    color: colors.textDark,
    marginLeft: 6,
    flex: 1,
    lineHeight: 16,
  },
  dossierActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dossierBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8EDF8',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 10,
  },
  dossierBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 6,
  },
  dossierIconBtn: {
    width: 40,
    height: 40,
    backgroundColor: '#F4F7FC',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  sectionSubtitle: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  showingText: {
    fontSize: 10,
    color: colors.textMuted,
  },
  registryListItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  registryListSelected: {
    borderColor: '#CBD5E1',
    flexDirection: 'row',
  },
  selectedBorder: {
    width: 4,
    backgroundColor: colors.primary,
    position: 'absolute',
    left: -1,
    top: -1,
    bottom: -1,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  listCaseId: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginRight: 8,
  },
  badgeReviewSmall: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeReviewSmallText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  badgeNew: { backgroundColor: '#E0F2FE', color: '#0284C7' },
  badgeProgress: { backgroundColor: '#E8EDF8', color: colors.primary },
  badgeCompleted: { backgroundColor: '#F1F5F9', color: colors.textMuted },
  listTime: {
    fontSize: 9,
    color: colors.textMuted,
  },
  listTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 8,
  },
  listLocationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listLocationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listLocationText: {
    fontSize: 10,
    color: colors.textMuted,
    marginLeft: 4,
  },
  eyeIconBox: {
    backgroundColor: colors.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F7FC',
    marginHorizontal: 20,
    marginTop: 10,
    padding: 12,
    borderRadius: 8,
  },
  footerNoteText: {
    fontSize: 10,
    color: colors.textMuted,
    marginLeft: 6,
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
    width: 80,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 4,
  }
});

export default ReportsScreen;
