import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import LogoSvg from '../../assets/Logo.svg';

const { width } = Dimensions.get('window');

const PasswordResetSuccessScreen = ({ navigation }) => {
  const handleBackToLogin = () => {
    // Navigate back to Login and reset the stack
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textDark} />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <LogoSvg width={50} height={50} style={{ marginBottom: 4 }} />
          <Text style={styles.headerTitle}>KOVAI KAVAL</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.content}>
        {/* Main Card */}
        <View style={styles.card}>
          {/* Top Icon */}
          <View style={styles.iconContainer}>
            <Ionicons name="checkmark-sharp" size={32} color="#FFFFFF" />
          </View>

          <Text style={styles.title}>Password{'\n'}Changed!</Text>
          <Text style={styles.subtitleText}>
            Your administrator password has been updated successfully. You can now use your new credentials to sign in.
          </Text>

          {/* Back to Login Button */}
          <TouchableOpacity style={styles.loginButton} onPress={handleBackToLogin}>
            <Text style={styles.loginButtonText}>BACK TO LOGIN</Text>
            <Ionicons name="arrow-forward-outline" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
          
          <View style={styles.secureContainer}>
            <Ionicons name="lock-closed" size={14} color={colors.textLight} />
            <Text style={styles.secureText}>Secure Institutional Gateway</Text>
          </View>
        </View>
      </View>

      {/* Bottom Footer */}
      <View style={styles.bottomFooter}>
        <View style={styles.linksRow}>
          <Text style={styles.linkText}>Privacy Policy</Text>
          <Text style={styles.linkDot}> • </Text>
          <Text style={styles.linkText}>Terms of Service</Text>
        </View>
        <Text style={styles.copyright}>© 2026 Coimbatore City Police</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 40,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 50, // SafeArea spacing equivalent
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textDark,
    letterSpacing: 0.5,
  },
  headerRight: {
    width: 40,
  },
  card: {
    backgroundColor: colors.cardBackground,
    width: width * 0.9,
    paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: 30,
    borderRadius: 16,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    borderColor: 'rgba(0,0,0,0.05)',
    borderWidth: 1,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 15,
    textAlign: 'center',
    lineHeight: 34,
  },
  subtitleText: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  loginButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    height: 54,
    borderRadius: 27, 
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 25,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  secureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  secureText: {
    fontSize: 13,
    color: colors.textLight,
    fontWeight: '500',
    marginLeft: 6,
  },
  bottomFooter: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
  },
  linkDot: {
    fontSize: 12,
    color: colors.textLight,
    marginHorizontal: 15,
  },
  copyright: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textLight,
  }
});

export default PasswordResetSuccessScreen;
