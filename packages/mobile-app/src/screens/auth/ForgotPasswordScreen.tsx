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

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useTranslation();

  const handleSendResetEmail = async () => {
    if (!email) {
      Alert.alert(t('common.error'), t('forgotPassword.errors.emailRequired'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('forgotPassword.errors.failed'));
      }

      setEmailSent(true);
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : t('forgotPassword.errors.failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login' as never);
  };

  const handleResendEmail = () => {
    setEmailSent(false);
    setEmail('');
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={navigateToLogin}
              disabled={isLoading}
            >
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>

            <View style={[styles.logoContainer, { backgroundColor: colors.brand.primary }]}>
              <Ionicons name="key-outline" size={32} color={colors.text.inverse} />
            </View>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              {t('forgotPassword.title')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
              {emailSent ? t('forgotPassword.emailSentMessage') : t('forgotPassword.subtitle')}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {!emailSent ? (
              <>
                <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
                  <Ionicons name="mail-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text.primary }]}
                    placeholder={t('forgotPassword.email.placeholder')}
                    placeholderTextColor={colors.text.tertiary}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    editable={!isLoading}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.primaryButton, 
                    { backgroundColor: colors.brand.primary },
                    isLoading && styles.buttonDisabled
                  ]}
                  onPress={handleSendResetEmail}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={colors.text.inverse} />
                  ) : (
                    <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                      {t('forgotPassword.sendResetEmail')}
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <View style={[styles.successContainer, { backgroundColor: colors.background.secondary }]}>
                <Ionicons name="mail" size={64} color={colors.success} />
                <Text style={[styles.successTitle, { color: colors.text.primary }]}>
                  {t('forgotPassword.emailSentTitle')}
                </Text>
                <Text style={[styles.successMessage, { color: colors.text.secondary }]}>
                  {t('forgotPassword.emailSentDescription')}
                </Text>
                <Text style={[styles.emailText, { color: colors.text.primary }]}>
                  {email}
                </Text>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              {emailSent ? (
                <>
                  <TouchableOpacity
                    style={[styles.primaryButton, { backgroundColor: colors.brand.primary }]}
                    onPress={navigateToLogin}
                  >
                    <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                      {t('forgotPassword.backToLogin')}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={handleResendEmail}
                  >
                    <Text style={[styles.secondaryButtonText, { color: colors.text.tertiary }]}>
                      {t('forgotPassword.resendEmail')}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={navigateToLogin}
                  disabled={isLoading}
                >
                  <Text style={[styles.secondaryButtonText, { color: colors.text.tertiary }]}>
                    {t('forgotPassword.backToLogin')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.text.secondary }]}>
              {t('forgotPassword.rememberPassword')}
            </Text>
            <TouchableOpacity onPress={navigateToLogin} disabled={isLoading}>
              <Text style={[styles.footerLink, { color: colors.brand.primary }]}>
                {t('forgotPassword.signIn')}
              </Text>
            </TouchableOpacity>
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
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
    minHeight: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 16,
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 56,
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  successContainer: {
    alignItems: 'center',
    padding: 32,
    borderRadius: 16,
    marginBottom: 32,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionButtons: {
    marginTop: 24,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
});
