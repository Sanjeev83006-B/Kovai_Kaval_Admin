import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar,
  FlatList,
  TextInput,
  ActivityIndicator,
  Modal,
  ScrollView,
  Switch,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';
import { fetchOfficers, addOfficer, toggleAppAccess } from '../services/officerService';

const { width, height } = Dimensions.get('window');

const OfficersScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Add Modal State
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    policeId: '',
    contactNumber: '',
    rank: '',
    station: '',
    createAppAccess: false,
  });

  // Details Modal State
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    loadOfficers();
  }, []);

  const loadOfficers = async () => {
    setLoading(true);
    try {
      const data = await fetchOfficers();
      setOfficers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOfficer = async () => {
    if (!formData.fullName || !formData.policeId) return; // Simple validation
    setIsSubmitting(true);
    try {
      await addOfficer(formData);
      await loadOfficers();
      setAddModalVisible(false);
      setFormData({
        fullName: '',
        policeId: '',
        contactNumber: '',
        rank: '',
        station: '',
        createAppAccess: false,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleAccess = async (officer, newStatus) => {
    setIsUpdatingStatus(true);
    try {
      await toggleAppAccess(officer.id, newStatus);
      await loadOfficers();
      setSelectedOfficer({ ...officer, appAccess: newStatus });
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const filteredOfficers = officers.filter(o => 
    o.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.policeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.station.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch(status) {
      case 'ACTIVE': return styles.statusActive;
      case 'PENDING': return styles.statusPending;
      case 'DISABLED': return styles.statusDisabled;
      default: return styles.statusPending;
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'ACTIVE': return styles.statusTextActive;
      case 'PENDING': return styles.statusTextPending;
      case 'DISABLED': return styles.statusTextDisabled;
      default: return styles.statusTextPending;
    }
  };

  const renderOfficerItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.officerCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
      onPress={() => {
        setSelectedOfficer(item);
        setDetailsModalVisible(true);
      }}
    >
      <View style={styles.officerCardHeader}>
        <View style={[styles.officerIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
          <Ionicons name="person" size={20} color={colors.primary} />
        </View>
        <View style={styles.officerInfo}>
          <Text style={[styles.officerName, { color: colors.textPrimary }]}>{item.fullName}</Text>
          <Text style={[styles.officerId, { color: colors.textMuted }]}>ID: {item.policeId}</Text>
        </View>
        <View style={[styles.statusBadge, getStatusBadge(item.appAccess)]}>
          <Text style={[styles.statusText, getStatusText(item.appAccess)]}>{item.appAccess}</Text>
        </View>
      </View>
      <View style={[styles.officerCardFooter, { borderTopColor: colors.border }]}>
        <View style={styles.footerItem}>
          <Ionicons name="call-outline" size={12} color={colors.textMuted} />
          <Text style={[styles.footerText, { color: colors.textMuted }]}>{item.contactNumber}</Text>
        </View>
        <Text style={[styles.footerDot, { color: colors.textMuted }]}>•</Text>
        <View style={styles.footerItem}>
          <Ionicons name="shield-checkmark-outline" size={12} color={colors.textMuted} />
          <Text style={[styles.footerText, { color: colors.textMuted }]}>{item.rank}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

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
          
          <TouchableOpacity 
            style={[styles.profileIcon, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            <Ionicons name="person" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.mainContent}>
          {/* Page Title & Add Button */}
          <View style={styles.pageHeaderRow}>
            <View>
              <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Officers Directory</Text>
              <Text style={[styles.pageSubtitle, { color: colors.textMuted }]}>Manage registered personnel</Text>
            </View>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => setAddModalVisible(true)}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Officer</Text>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={[styles.searchContainer, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
            <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Search by name, ID or station..."
              placeholderTextColor={colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* List Content */}
          {loading ? (
            <View style={styles.centerContent}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Syncing Officers...</Text>
            </View>
          ) : filteredOfficers.length === 0 ? (
            <View style={styles.centerContent}>
              <Ionicons name="people-outline" size={48} color={colors.textLight} />
              <Text style={styles.emptyText}>No officers found.</Text>
            </View>
          ) : (
            <FlatList
              data={filteredOfficers}
              keyExtractor={(item) => item.id}
              renderItem={renderOfficerItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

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

        {/* Add Officer Modal */}
        <Modal
          visible={addModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setAddModalVisible(false)}
        >
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalOverlay}
          >
            <View style={[styles.modalContainer, { backgroundColor: colors.cardBackground }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add New Officer</Text>
                <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                  <Ionicons name="close" size={24} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Full Name</Text>
                  <TextInput
                    style={[styles.inputField, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC', borderColor: colors.border, color: colors.textPrimary }]}
                    placeholder="e.g. M. Karthikeyan"
                    placeholderTextColor={colors.textLight}
                    value={formData.fullName}
                    onChangeText={(t) => setFormData({...formData, fullName: t})}
                  />
                </View>

                <View style={styles.rowInputs}>
                  <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                    <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Police ID</Text>
                    <TextInput
                      style={[styles.inputField, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC', borderColor: colors.border, color: colors.textPrimary }]}
                      placeholder="e.g. CBE-PO-1042"
                      placeholderTextColor={colors.textLight}
                      value={formData.policeId}
                      onChangeText={(t) => setFormData({...formData, policeId: t})}
                    />
                  </View>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Contact</Text>
                    <TextInput
                      style={[styles.inputField, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC', borderColor: colors.border, color: colors.textPrimary }]}
                      placeholder="+91..."
                      placeholderTextColor={colors.textLight}
                      keyboardType="phone-pad"
                      value={formData.contactNumber}
                      onChangeText={(t) => setFormData({...formData, contactNumber: t})}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Rank</Text>
                  <TextInput
                    style={[styles.inputField, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC', borderColor: colors.border, color: colors.textPrimary }]}
                    placeholder="e.g. Inspector of Police"
                    placeholderTextColor={colors.textLight}
                    value={formData.rank}
                    onChangeText={(t) => setFormData({...formData, rank: t})}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Police Station</Text>
                  <TextInput
                    style={[styles.inputField, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC', borderColor: colors.border, color: colors.textPrimary }]}
                    placeholder="e.g. RS Puram B-1"
                    placeholderTextColor={colors.textLight}
                    value={formData.station}
                    onChangeText={(t) => setFormData({...formData, station: t})}
                  />
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                <View style={[styles.switchRow, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC' }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.switchTitle, { color: colors.textPrimary }]}>Enable Police App Access</Text>
                    <Text style={[styles.switchSub, { color: colors.textMuted }]}>Create secure login for this officer</Text>
                  </View>
                  <Switch
                    trackColor={{ false: "#E2E8F0", true: colors.primary }}
                    thumbColor={"#FFFFFF"}
                    onValueChange={(val) => setFormData({...formData, createAppAccess: val})}
                    value={formData.createAppAccess}
                  />
                </View>

                <TouchableOpacity 
                  style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]} 
                  onPress={handleAddOfficer}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.submitBtnText}>Create Officer Profile</Text>
                  )}
                </TouchableOpacity>
                <View style={{ height: 20 }}/>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Officer Details Modal */}
        <Modal
          visible={detailsModalVisible}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setDetailsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.detailsContainer, { backgroundColor: colors.cardBackground }]}>
              {selectedOfficer && (
                <>
                  <View style={styles.detailsHeader}>
                    <View style={[styles.largeIconBox, { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' }]}>
                      <Ionicons name="person" size={32} color={colors.primary} />
                    </View>
                    <TouchableOpacity 
                      style={styles.closeDetailsBtn} 
                      onPress={() => setDetailsModalVisible(false)}
                    >
                      <Ionicons name="close" size={24} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                  
                  <Text style={[styles.detailsName, { color: colors.textPrimary }]}>{selectedOfficer.fullName}</Text>
                  <Text style={[styles.detailsId, { color: colors.textMuted }]}>ID: {selectedOfficer.policeId}</Text>
                  
                  <View style={styles.detailsGrid}>
                    <View style={[styles.detailsGridItem, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC' }]}>
                      <Text style={[styles.detailsGridLabel, { color: colors.textMuted }]}>Rank</Text>
                      <Text style={[styles.detailsGridValue, { color: colors.textPrimary }]}>{selectedOfficer.rank}</Text>
                    </View>
                    <View style={[styles.detailsGridItem, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC' }]}>
                      <Text style={[styles.detailsGridLabel, { color: colors.textMuted }]}>Station</Text>
                      <Text style={[styles.detailsGridValue, { color: colors.textPrimary }]}>{selectedOfficer.station}</Text>
                    </View>
                    <View style={[styles.detailsGridItem, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC' }]}>
                      <Text style={[styles.detailsGridLabel, { color: colors.textMuted }]}>Contact</Text>
                      <Text style={[styles.detailsGridValue, { color: colors.textPrimary }]}>{selectedOfficer.contactNumber}</Text>
                    </View>
                    <View style={[styles.detailsGridItem, { backgroundColor: isDarkMode ? colors.background : '#F8FAFC' }]}>
                      <Text style={[styles.detailsGridLabel, { color: colors.textMuted }]}>App Status</Text>
                      <View style={[styles.statusBadge, getStatusBadge(selectedOfficer.appAccess)]}>
                        <Text style={[styles.statusText, getStatusText(selectedOfficer.appAccess)]}>{selectedOfficer.appAccess}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={[styles.divider, { backgroundColor: colors.border }]} />

                  <View style={styles.actionSection}>
                    <Text style={[styles.actionTitle, { color: colors.textMuted }]}>System Access Control</Text>
                    {isUpdatingStatus ? (
                       <ActivityIndicator color={colors.primary} size="small" style={{ marginVertical: 15 }} />
                    ) : (
                      <View style={styles.actionRow}>
                        {selectedOfficer.appAccess !== 'ACTIVE' && (
                          <TouchableOpacity 
                            style={styles.actionBtnEnable}
                            onPress={() => handleToggleAccess(selectedOfficer, 'ACTIVE')}
                          >
                            <Ionicons name="checkmark-circle-outline" size={18} color="#10B981" />
                            <Text style={styles.actionBtnEnableText}>Enable Access</Text>
                          </TouchableOpacity>
                        )}
                        
                        {selectedOfficer.appAccess === 'ACTIVE' && (
                          <TouchableOpacity 
                            style={styles.actionBtnDisable}
                            onPress={() => handleToggleAccess(selectedOfficer, 'DISABLED')}
                          >
                            <Ionicons name="ban-outline" size={18} color="#D32F2F" />
                            <Text style={styles.actionBtnDisableText}>Disable Access</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                  </View>
                </>
              )}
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
    fontSize: 16,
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
  mainContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  pageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  pageSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  addButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 48,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textDark,
  },
  listContent: {
    paddingBottom: 100,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textLight,
  },
  officerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  officerCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  officerIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F4F7FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  officerInfo: {
    flex: 1,
  },
  officerName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  officerId: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusActive: { backgroundColor: '#E6F0FF' },
  statusPending: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' },
  statusDisabled: { backgroundColor: '#FEF2F2' },
  
  statusText: { fontSize: 9, fontWeight: '700' },
  statusTextActive: { color: '#3B82F6' },
  statusTextPending: { color: colors.textMuted },
  statusTextDisabled: { color: '#EF4444' },

  officerCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F4F7FC',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: colors.textMuted,
    marginLeft: 4,
  },
  footerDot: {
    marginHorizontal: 8,
    color: colors.textLight,
    fontSize: 10,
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
  
  // Modal Overlays
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 25,
    paddingTop: 25,
    maxHeight: height * 0.85,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  inputGroup: {
    marginBottom: 16,
  },
  rowInputs: {
    flexDirection: 'row',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 6,
  },
  inputField: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    height: 48,
    paddingHorizontal: 15,
    fontSize: 14,
    color: colors.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEF2F6',
    marginVertical: 15,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderRadius: 12,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  switchSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  
  // Details Modal
  detailsContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 'auto',
  },
  detailsHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 15,
  },
  closeDetailsBtn: {
    position: 'absolute',
    right: -10,
    top: -10,
    padding: 10,
  },
  largeIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F4F7FC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 2,
  },
  detailsId: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 20,
  },
  detailsGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailsGridItem: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  detailsGridLabel: {
    fontSize: 10,
    color: colors.textLight,
    marginBottom: 4,
  },
  detailsGridValue: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  actionSection: {
    width: '100%',
    alignItems: 'center',
  },
  actionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 15,
    letterSpacing: 0.5,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  actionBtnEnable: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  actionBtnEnableText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  actionBtnDisable: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  actionBtnDisableText: {
    color: '#D32F2F',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
});

export default OfficersScreen;
