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
import { useAuth } from '@/hooks/useAuth';

type RegistrationStep = 'email' | 'verify' | 'username' | 'password' | 'complete';

export default function RegisterScreen() {
  const [step, setStep] = useState<RegistrationStep>('email');
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { register } = useAuth();

  const handleEmailSubmit = async () => {
    if (!formData.email) {
      Alert.alert(t('common.error'), t('register.errors.emailRequired'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('register.errors.emailVerificationFailed'));
      }

      setStep('verify');
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : t('register.errors.emailVerificationFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!verificationCode) {
      Alert.alert(t('common.error'), t('register.errors.verificationCodeRequired'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/verify-email-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: formData.email, 
          code: verificationCode 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('register.errors.emailVerificationFailed'));
      }

      setStep('username');
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : t('register.errors.emailVerificationFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsernameSubmit = async () => {
    if (!formData.username) {
      Alert.alert(t('common.error'), t('register.errors.usernameRequired'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/check-username`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: formData.username }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('register.errors.usernameCheckFailed'));
      }

      if (data.available) {
        setStep('password');
      } else {
        Alert.alert(t('common.error'), t('register.errors.usernameTaken'));
      }
    } catch (error) {
      Alert.alert(t('common.error'), error instanceof Error ? error.message : t('register.errors.usernameCheckFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    const isSequential = (str: string) => {
      const s = str.toLowerCase();
      for (let i = 0; i < s.length - 2; i++) {
        const a = s.charCodeAt(i);
        const b = s.charCodeAt(i + 1);
        const c = s.charCodeAt(i + 2);
        const isLetterSeq = a >= 97 && a <= 122 && b === a + 1 && c === b + 1;
        const isDigitSeq = a >= 48 && a <= 57 && b === a + 1 && c === b + 1;
        if (isLetterSeq || isDigitSeq) return true;
      }
      return false;
    };

    const isStrongPassword = (pwd: string) => {
      if (!pwd || pwd.length < 8) return false;
      const hasUpper = /[A-Z]/.test(pwd);
      const hasLower = /[a-z]/.test(pwd);
      const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
      if (!(hasUpper && hasLower && hasSpecial)) return false;
      if (isSequential(pwd)) return false;
      return true;
    };

    if (!formData.password || !formData.confirmPassword) {
      Alert.alert(t('common.error'), t('register.errors.passwordRequired'));
      return;
    }

    if (!isStrongPassword(formData.password)) {
      Alert.alert(t('common.error'), t('register.errors.passwordTooWeak'));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert(t('common.error'), t('register.errors.passwordsDoNotMatch'));
      return;
    }

    setIsLoading(true);
    try {
      const result = await register(formData.email, formData.username, formData.password);
      
      if (result.success) {
        setStep('complete');
      } else {
        Alert.alert(t('common.error'), result.error || t('register.errors.registrationFailed'));
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('register.errors.registrationFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login' as never);
  };

  const renderStep = () => {
    switch (step) {
      case 'email':
        return (
          <View style={styles.form}>
            <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
              <Ionicons name="mail-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text.primary }]}
                placeholder={t('register.email.placeholder')}
                placeholderTextColor={colors.text.tertiary}
                value={formData.email}
                onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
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
              onPress={handleEmailSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                  {t('register.email.sending')}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        );

      case 'verify':
        return (
          <View style={styles.form}>
            <Text style={[styles.instructionText, { color: colors.text.secondary }]}>
              {t('register.verify.checkEmail')}
            </Text>

            <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
              <Ionicons name="key-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text.primary }]}
                placeholder={t('register.verify.codePlaceholder')}
                placeholderTextColor={colors.text.tertiary}
                value={verificationCode}
                onChangeText={setVerificationCode}
                keyboardType="number-pad"
                maxLength={6}
                editable={!isLoading}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton, 
                { backgroundColor: colors.brand.primary },
                isLoading && styles.buttonDisabled
              ]}
              onPress={handleVerifyEmail}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                  {t('register.verify.verifyEmail')}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setStep('email')}
              disabled={isLoading}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.text.tertiary }]}>
                {t('register.verify.changeEmail')}
              </Text>
            </TouchableOpacity>
          </View>
        );

      case 'username':
        return (
          <View style={styles.form}>
            <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
              <Ionicons name="person-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text.primary }]}
                placeholder={t('register.username.placeholder')}
                placeholderTextColor={colors.text.tertiary}
                value={formData.username}
                onChangeText={(text) => setFormData(prev => ({ ...prev, username: text }))}
                autoCapitalize="none"
                autoComplete="username"
                editable={!isLoading}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton, 
                { backgroundColor: colors.brand.primary },
                isLoading && styles.buttonDisabled
              ]}
              onPress={handleUsernameSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                  {t('register.username.checking')}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        );

      case 'password':
        return (
          <View style={styles.form}>
            <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text.primary }]}
                placeholder={t('register.password.placeholder')}
                placeholderTextColor={colors.text.tertiary}
                value={formData.password}
                onChangeText={(text) => setFormData(prev => ({ ...prev, password: text }))}
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                editable={!isLoading}
              />
            <Text style={{ marginTop: 6, fontSize: 12, color: colors.text.tertiary }}>
              {t('register.password.requirements')}
            </Text>
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                <Ionicons 
                  name={showPassword ? "eye-off-outline" : "eye-outline"} 
                  size={20} 
                  color={colors.text.tertiary} 
                />
              </TouchableOpacity>
            </View>

            <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text.primary }]}
                placeholder={t('register.passwordConfirm.placeholder')}
                placeholderTextColor={colors.text.tertiary}
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData(prev => ({ ...prev, confirmPassword: text }))}
                secureTextEntry={!showConfirmPassword}
                autoComplete="new-password"
                editable={!isLoading}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}
              >
                <Ionicons 
                  name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} 
                  size={20} 
                  color={colors.text.tertiary} 
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton, 
                { backgroundColor: colors.brand.primary },
                isLoading && styles.buttonDisabled
              ]}
              onPress={handleRegister}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                  {t('register.create.createAccount')}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        );

      case 'complete':
        return (
          <View style={styles.form}>
            <View style={[styles.successContainer, { backgroundColor: colors.background.secondary }]}>
              <Ionicons name="checkmark-circle" size={64} color={colors.success} />
              <Text style={[styles.successTitle, { color: colors.text.primary }]}>
                {t('register.complete.title')}
              </Text>
              <Text style={[styles.successMessage, { color: colors.text.secondary }]}>
                {t('register.complete.message')}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: colors.brand.primary }]}
              onPress={navigateToLogin}
            >
              <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                {t('register.complete.continueToLogin')}
              </Text>
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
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
              onPress={() => {
                if (step === 'email') {
                  navigateToLogin();
                } else {
                  // Go back to previous step
                  const steps: RegistrationStep[] = ['email', 'verify', 'username', 'password', 'complete'];
                  const currentIndex = steps.indexOf(step);
                  if (currentIndex > 0) {
                    setStep(steps[currentIndex - 1]);
                  }
                }
              }}
              disabled={isLoading}
            >
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>

            <View style={[styles.logoContainer, { backgroundColor: colors.brand.primary }]}>
              <Ionicons name="person-add" size={32} color={colors.text.inverse} />
            </View>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              {t('register.title')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
              {t('register.subtitle')}
            </Text>
          </View>

          {/* Step Content */}
          {renderStep()}

          {/* Footer */}
          {step !== 'complete' && (
            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.text.secondary }]}>
                {t('register.alreadyHaveAccount')}
              </Text>
              <TouchableOpacity onPress={navigateToLogin} disabled={isLoading}>
                <Text style={[styles.footerLink, { color: colors.brand.primary }]}>
                  {t('register.signInCta')}
                </Text>
              </TouchableOpacity>
            </View>
          )}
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
    marginBottom: 16,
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
  passwordToggle: {
    padding: 4,
  },
  instructionText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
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
