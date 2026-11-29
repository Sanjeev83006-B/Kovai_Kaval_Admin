import React, { useState, useRef } from 'react';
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
import LogoSvg from '../../assets/Logo.svg';

const { width } = Dimensions.get('window');

const ResetPasswordScreen = ({ navigation, route }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);

  const handleOtpChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus next input
    if (text && index < 5) {
      otpInputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    // Auto-focus previous input on backspace if current is empty
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1].focus();
    }
  };

  const username = route?.params?.username || '';
  const [errorMsg, setErrorMsg] = useState('');

  const handleReset = () => {
    const fullOtp = otp.join('');
    if (fullOtp.length < 6) {
      setErrorMsg('Please enter the complete 6-digit OTP.');
      return;
    }
    setErrorMsg('');
    navigation.navigate('NewPassword', { username, otp: fullOtp });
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
            
            <View style={styles.headerCenter}>
              <LogoSvg width={50} height={50} style={{ marginBottom: 4 }} />
              <Text style={styles.headerTitle}>KOVAI KAVAL</Text>
            </View>
            <View style={styles.headerRight} />
          </View>

          {/* Main Card */}
          <View style={styles.card}>
            {/* Top Icon */}
            <View style={styles.iconContainer}>
              <Ionicons name="refresh-outline" size={28} color={colors.textDark} />
            </View>

            <Text style={styles.title}>Verify OTP</Text>
            <Text style={styles.subtitleText}>
              An OTP has been sent to your registered mobile number ending in <Text style={styles.boldText}>• • • • 5678</Text>.
            </Text>

            {/* OTP Section */}
            <Text style={styles.otpLabel}>Enter 6-Digit OTP</Text>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => otpInputs.current[index] = ref}
                  style={styles.otpInput}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                />
              ))}
            </View>

            {/* Verify Button */}
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.resetButtonText}>VERIFY OTP</Text>
              <Ionicons name="arrow-forward-outline" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
            
            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn't receive code? </Text>
              <TouchableOpacity>
                <Text style={styles.resendLink}>Resend OTP (00:44)</Text>
              </TouchableOpacity>
            </View>

            {/* Info Box */}
            <View style={styles.infoBox}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.textMuted} style={{ marginTop: 2, marginRight: 8 }} />
              <Text style={styles.infoText}>
                All reset attempts are logged and monitored for security. Do not share your OTP with anyone.
              </Text>
            </View>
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
    paddingTop: 40,
    paddingBottom: 100, // Leave room for footer
    alignItems: 'center',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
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
    paddingVertical: 35,
    paddingHorizontal: 25,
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
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E8F0FE',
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
    marginBottom: 25,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  boldText: {
    fontWeight: '700',
    color: colors.textDark,
  },
  otpLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 10,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 30,
  },
  otpInput: {
    width: 45,
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    color: colors.textDark,
    backgroundColor: colors.inputBackground,
  },
  resetButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    height: 54,
    borderRadius: 27, 
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  resendContainer: {
    flexDirection: 'row',
    marginTop: 20,
    marginBottom: 25,
  },
  resendText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  resendLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7090C5', // Light blue link color from design
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#F4F7FC',
    borderRadius: 8,
    padding: 15,
    width: '100%',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  bottomFooter: {
    position: 'absolute',
    bottom: 20,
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

export default ResetPasswordScreen;
