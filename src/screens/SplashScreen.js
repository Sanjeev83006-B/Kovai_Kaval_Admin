import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, StatusBar } from 'react-native';
import { colors } from '../theme/colors';
import LogoSvg from '../../assets/Logo.svg';

const { width } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
  // Wait for a few seconds then navigate to Login
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 2500); // 2.5 seconds splash
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* Decorative subtle circles in background could go here if needed, but keeping it clean for now */}
      
      {/* Center Card */}
      <View style={styles.card}>
        <View style={styles.logoContainer}>
           {/* If LogoSvg doesn't work out of the box, we can replace this with an Image component */}
           <LogoSvg width={115} height={115} />
        </View>

        <Text style={styles.title}>KOVAI KAVAL</Text>
        <Text style={styles.subtitle}>ADMIN PORTAL</Text>
        
        <View style={styles.footerRow}>
          <Text style={styles.footerItem}>SECURE</Text>
          <View style={styles.dot} />
          <Text style={styles.footerItem}>TRUSTED</Text>
          <View style={styles.dot} />
          <Text style={styles.footerItem}>VERIFIED</Text>
        </View>
      </View>

      {/* Bottom Footer */}
      <View style={styles.bottomFooter}>
        <View style={styles.divider} />
        <Text style={styles.copyright}>© 2026 Coimbatore City Police</Text>
        <View style={styles.linksRow}>
          <Text style={styles.linkText}>Privacy Policy</Text>
          <Text style={styles.linkDot}> • </Text>
          <Text style={styles.linkText}>Terms of Service</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  card: {
    backgroundColor: colors.cardBackground,
    width: width * 0.85,
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    // Elevation for Android
    elevation: 3,
    // Slight border for clarity
    borderColor: 'rgba(0,0,0,0.05)',
    borderWidth: 1,
  },
  logoContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 40,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerItem: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textLight,
    marginHorizontal: 10,
  },
  bottomFooter: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginBottom: 20,
  },
  copyright: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 6,
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  linkDot: {
    fontSize: 12,
    color: colors.textLight,
    marginHorizontal: 4,
  }
});

export default SplashScreen;
