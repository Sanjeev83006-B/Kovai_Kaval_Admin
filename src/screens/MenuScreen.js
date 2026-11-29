import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  TouchableWithoutFeedback,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import LogoSvg from '../../assets/Logo.svg';
import { subscribeToSOSUpdates } from '../services/sosService';

const { width, height } = Dimensions.get('window');

const MenuScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [activeSOSCount, setActiveSOSCount] = useState(0);
  const slideAnim = useRef(new Animated.Value(-width)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    const unsubscribe = subscribeToSOSUpdates((list) => {
      const active = list.filter(i => i.status === 'ACTIVE' || i.status === 'PATROL_DISPATCHED');
      setActiveSOSCount(active.length);
    });

    return () => unsubscribe();
  }, [slideAnim, fadeAnim]);

  const closeMenu = (navigateTo = null, params = null) => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -width,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.goBack();
      if (navigateTo) {
        setTimeout(() => navigation.navigate(navigateTo, params), 50);
      }
    });
  };

  const handleLogout = () => {
    closeMenu();
    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }, 300);
  };

  const menuItems = [
    { icon: 'grid-outline', title: 'Home', subtitle: 'Admin Dashboard', route: 'AdminDashboard' },
    { 
      icon: 'layers-outline', 
      title: 'Citizen Services', 
      subtitle: 'Locked Home • Senior Care • Women Safety • Incidents • Complaints • Events • Lost Property', 
      route: 'Services',
      params: { initialTab: 'hub' },
      badge: 'MONITORED',
      badgeColor: '#059669',
    },
    { 
      icon: 'alert-circle-outline', 
      title: 'Emergency SOS Hub', 
      subtitle: 'Distress Network & SLA Escalation', 
      route: 'EmergencySOS',
      badge: activeSOSCount > 0 ? `${activeSOSCount} ACTIVE` : null,
      badgeColor: '#DC2626',
    },
    { icon: 'map-outline', title: 'Tactical Map', subtitle: 'Live Geolocation & Cases', route: 'LocationMap' },
    { icon: 'newspaper-outline', title: 'News', subtitle: 'Public Advisories & News', route: 'NewsDashboard' },
    { icon: 'people-outline', title: 'Officers', subtitle: 'Police Directory & App Access', route: 'OfficersDashboard' },
    { icon: 'bar-chart-outline', title: 'Reports', subtitle: 'Departmental Reports & Export', route: 'ReportsDashboard' },
  ];

  return (
    <View style={styles.container}>
      {/* Dimmed Background */}
      <TouchableWithoutFeedback onPress={() => closeMenu()}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
      </TouchableWithoutFeedback>

      {/* Sliding Drawer */}
      <Animated.View style={[styles.drawer, { transform: [{ translateX: slideAnim }], backgroundColor: colors.cardBackground }]}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <LogoSvg width={45} height={45} />
            <View style={styles.headerTextContainer}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>KOVAI KAVAL</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
                ADMIN PORTAL •{'\n'}COIMBATORE CITY POLICE
              </Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => closeMenu()}>
            <Ionicons name="close" size={24} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Navigation List */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>MAIN NAVIGATION</Text>
        
        <View style={styles.menuList}>
          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index}
              style={[
                styles.menuItem, 
                item.isActive && [styles.activeMenuItem, isDarkMode && { backgroundColor: colors.headerBackground }]
              ]}
              onPress={() => item.route && closeMenu(item.route, item.params)}
            >
              <View style={[
                styles.iconBox, 
                { backgroundColor: isDarkMode ? colors.headerBackground : '#F4F7FC' },
                item.isActive && styles.activeIconBox
              ]}>
                <Ionicons 
                  name={item.icon} 
                  size={20} 
                  color={item.isActive ? '#FFFFFF' : colors.primary} 
                />
              </View>
              <View style={styles.menuTextContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={[
                    styles.menuItemTitle, 
                    { color: colors.textPrimary },
                    item.isActive && styles.activeMenuTitle
                  ]}>
                    {item.title}
                  </Text>
                  {item.badge && (
                    <View style={[styles.menuBadge, { backgroundColor: item.badgeColor || colors.primary }]}>
                      <Text style={styles.menuBadgeText}>{item.badge}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.menuItemSubtitle, { color: colors.textMuted }]}>{item.subtitle}</Text>
              </View>
              {item.isActive && <View style={styles.activeDot} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.spacer} />

        {/* Footer */}
        <View style={styles.footer}>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <TouchableOpacity 
            style={styles.adminInfoRow} 
            onPress={() => closeMenu('Profile')}
            activeOpacity={0.7}
          >
            <View style={styles.greenDot} />
            <Text style={[styles.adminIdText, { color: colors.textPrimary }]}>Admin ID: ADM-9402 • View Profile</Text>
          </TouchableOpacity>
          <Text style={[styles.sessionText, { color: colors.textMuted }]}>
            Secure Session •{'\n'}Coimbatore City Police
          </Text>
          
          <TouchableOpacity 
            style={[styles.logoutButton, { borderColor: colors.border, backgroundColor: isDarkMode ? colors.headerBackground : '#FFFFFF' }]} 
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={18} color="#D32F2F" />
            <Text style={styles.logoutText}>Secure Logout</Text>
          </TouchableOpacity>
        </View>

      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    width: width * 0.8,
    height: '100%',
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 0) + 10,
    shadowColor: '#000',
    shadowOffset: { width: 5, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTextContainer: {
    marginLeft: 10,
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
    marginTop: 2,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#EEF2F6',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 15,
    letterSpacing: 0.5,
  },
  menuList: {
    paddingHorizontal: 15,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 5,
  },
  activeMenuItem: {
    backgroundColor: '#E8EDF8', // Light blue background
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F4F7FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activeIconBox: {
    backgroundColor: colors.primary,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  activeMenuTitle: {
    color: colors.primary,
  },
  menuItemSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  menuBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 8,
  },
  menuBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  spacer: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  adminInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 5,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981', // Green status
    marginRight: 8,
  },
  adminIdText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  sessionText: {
    fontSize: 11,
    color: colors.textMuted,
    lineHeight: 16,
    marginBottom: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    borderRadius: 8,
    paddingVertical: 14,
  },
  logoutText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#D32F2F', // Red text
  }
});

export default MenuScreen;
