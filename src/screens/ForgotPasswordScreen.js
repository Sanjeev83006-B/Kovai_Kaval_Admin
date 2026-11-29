import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

import { requestPasswordReset } from '../services/authService';

const { width } = Dimensions.get('window');

const ForgotPasswordScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleContinue = async () => {
    if (!username.trim()) {
      setErrorMsg('Please enter your username.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      await requestPasswordReset(username.trim());
      navigation.navigate('ResetPassword', { username: username.trim() });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to initiate password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.textDark} />
            </TouchableOpacity>
            <View style={{ flex: 1 }} />
          </View>

          {/* Main Card */}
          <View style={styles.card}>
            {/* Top Icon */}
            <View style={styles.iconContainer}>
              <Ionicons name="refresh-outline" size={28} color={colors.textDark} />
            </View>

            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitleText}>
              Enter your administrator username to begin the recovery process.
            </Text>

            {/* Username Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Username</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter admin username"
                  placeholderTextColor={colors.textLight}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                />
              </View>
            </View>

            {errorMsg ? (
              <Text style={{ color: colors.danger || '#DC2626', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>
                {errorMsg}
              </Text>
            ) : null}

            {/* Continue Button */}
            <TouchableOpacity 
              style={[styles.continueButton, loading && { opacity: 0.7 }]} 
              onPress={handleContinue}
              disabled={loading}
            >
              <Text style={styles.continueButtonText}>{loading ? 'VERIFYING...' : 'CONTINUE'}</Text>
              <Ionicons name="arrow-forward-outline" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </View>

        </ScrollView>
      </TouchableWithoutFeedback>

      {/* Bottom Footer */}
      <View style={styles.bottomFooter}>
        <View style={styles.linksRow}>
          <Text style={styles.linkText}>Privacy Policy</Text>
          <Text style={styles.linkDot}> • </Text>
          <Text style={styles.linkText}>Terms of Service</Text>
        </View>
        <Text style={styles.copyright}>© 2026 Coimbatore City Police</Text>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 50, // SafeArea spacing
    paddingBottom: 100, // Leave room for footer
    alignItems: 'center',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 40, // More space before card
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginRight: 40,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textDark,
    letterSpacing: 0.5,
  },
  backButton: {
    padding: 8,
  },
  card: {
    backgroundColor: colors.cardBackground,
    width: width * 0.9,
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 25,
    borderRadius: 16,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    // Elevation for Android
    elevation: 3,
    borderColor: 'rgba(0,0,0,0.05)',
    borderWidth: 1,
    alignItems: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E8F0FE', // Light blue circle
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitleText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  inputWrapper: {
    width: '100%',
    marginBottom: 30,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    height: 52,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.textDark,
    height: '100%',
  },
  continueButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    height: 54,
    borderRadius: 27, // Fully rounded
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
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

export default ForgotPasswordScreen;
