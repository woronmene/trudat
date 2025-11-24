import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';

export default function PhoneVerificationScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<'sms' | 'whatsapp'>('sms');
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useTranslation();

  const handleSendCode = async () => {
    if (!phoneNumber) {
      Alert.alert(t('common.error'), 'Phone number is required');
      return;
    }

    // Validate phone number format
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
      Alert.alert(t('common.error'), 'Please enter a valid phone number with country code (e.g., +1234567890)');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/user/send-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber,
          method: verificationMethod,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setCodeSent(true);
        Alert.alert('Success', `Verification code sent via ${verificationMethod.toUpperCase()}`);
      } else {
        Alert.alert(t('common.error'), data.error || 'Failed to send verification code');
      }
    } catch (error) {
      Alert.alert(t('common.error'), 'Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode) {
      Alert.alert(t('common.error'), 'Verification code is required');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/user/verify-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber,
          code: verificationCode,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Phone number verified successfully!', [
          {
            text: 'Continue',
            onPress: () => {
              // Navigate to demographics screen or main app
              navigation.navigate('Demographics' as never);
            },
          },
        ]);
      } else {
        Alert.alert(t('common.error'), data.error || 'Invalid verification code');
      }
    } catch (error) {
      Alert.alert(t('common.error'), 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = () => {
    setCodeSent(false);
    setVerificationCode('');
    handleSendCode();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              Verify Phone Number
            </Text>
            <View style={styles.placeholder} />
          </View>

          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            To vote on polls, you need to verify your phone number. This helps us ensure the integrity of our voting system.
          </Text>

          {!codeSent ? (
            <>
              {/* Phone Number Input */}
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.text.primary }]}>
                  Phone Number
                </Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background.secondary, 
                    borderColor: colors.ui.border,
                    color: colors.text.primary 
                  }]}
                  placeholder="+1234567890"
                  placeholderTextColor={colors.text.tertiary}
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Text style={[styles.inputHint, { color: colors.text.tertiary }]}>
                  Include country code (e.g., +1 for US, +44 for UK)
                </Text>
              </View>

              {/* Verification Method Selection */}
              <View style={styles.methodContainer}>
                <Text style={[styles.methodLabel, { color: colors.text.primary }]}>
                  Verification Method
                </Text>
                <View style={styles.methodButtons}>
                  <TouchableOpacity
                    style={[
                      styles.methodButton,
                      { 
                        backgroundColor: verificationMethod === 'sms' ? colors.brand.primary : colors.background.secondary,
                        borderColor: colors.ui.border 
                      }
                    ]}
                    onPress={() => setVerificationMethod('sms')}
                  >
                    <Ionicons 
                      name="chatbubble" 
                      size={20} 
                      color={verificationMethod === 'sms' ? colors.text.inverse : colors.text.primary} 
                    />
                    <Text style={[
                      styles.methodButtonText,
                      { color: verificationMethod === 'sms' ? colors.text.inverse : colors.text.primary }
                    ]}>
                      SMS
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.methodButton,
                      { 
                        backgroundColor: verificationMethod === 'whatsapp' ? colors.brand.primary : colors.background.secondary,
                        borderColor: colors.ui.border 
                      }
                    ]}
                    onPress={() => setVerificationMethod('whatsapp')}
                  >
                    <Ionicons 
                      name="logo-whatsapp" 
                      size={20} 
                      color={verificationMethod === 'whatsapp' ? colors.text.inverse : colors.text.primary} 
                    />
                    <Text style={[
                      styles.methodButtonText,
                      { color: verificationMethod === 'whatsapp' ? colors.text.inverse : colors.text.primary }
                    ]}>
                      WhatsApp
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Send Code Button */}
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: colors.brand.primary }]}
                onPress={handleSendCode}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.text.inverse} />
                ) : (
                  <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                    Send Verification Code
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              {/* Verification Code Input */}
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.text.primary }]}>
                  Verification Code
                </Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background.secondary, 
                    borderColor: colors.ui.border,
                    color: colors.text.primary 
                  }]}
                  placeholder="Enter 6-digit code"
                  placeholderTextColor={colors.text.tertiary}
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <Text style={[styles.inputHint, { color: colors.text.tertiary }]}>
                  Check your {verificationMethod.toUpperCase()} for the verification code
                </Text>
              </View>

              {/* Verify Code Button */}
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: colors.brand.primary }]}
                onPress={handleVerifyCode}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.text.inverse} />
                ) : (
                  <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                    Verify Code
                  </Text>
                )}
              </TouchableOpacity>

              {/* Resend Code */}
              <TouchableOpacity
                style={styles.resendButton}
                onPress={handleResendCode}
                disabled={isLoading}
              >
                <Text style={[styles.resendButtonText, { color: colors.brand.primary }]}>
                  Resend Code
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* Info */}
          <View style={styles.infoContainer}>
            <Ionicons name="information-circle" size={20} color={colors.text.tertiary} />
            <Text style={[styles.infoText, { color: colors.text.tertiary }]}>
              Phone verification is required to vote on polls. Your phone number is used for vote validation and is not shared publicly.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  inputHint: {
    fontSize: 14,
    marginTop: 8,
    lineHeight: 18,
  },
  methodContainer: {
    marginBottom: 30,
  },
  methodLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  methodButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  methodButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  resendButton: {
    alignItems: 'center',
    padding: 12,
  },
  resendButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
