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

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { signIn, signInWithGoogle, signInWithApple } = useAuth();

  const handleLogin = async () => {
    if (!email) {
      Alert.alert(t('common.error'), t('login.email.invalid'));
      return;
    }
    if (!password || password.length < 8) {
      Alert.alert(t('common.error'), t('login.password.tooShort'));
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn(email, password);
      
      if (result.success) {
        // Navigation will be handled by the AppNavigator based on auth state
      } else {
        Alert.alert(t('common.error'), result.error || t('login.failed'));
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('login.unexpectedError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithGoogle();
      
      if (result.success) {
        // Check if user needs phone verification or demographics
        if (result.user?.needsPhoneVerification) {
          // Navigate to phone verification screen
          navigation.navigate('PhoneVerification' as never);
        } else if (result.user?.needsDemographics) {
          // Navigate to demographics screen
          navigation.navigate('Demographics' as never);
        }
        // Otherwise, navigation will be handled by AppNavigator
      } else {
        Alert.alert(t('common.error'), result.error || t('login.googleFailed'));
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('login.googleFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithApple();
      
      if (result.success) {
        // Check if user needs phone verification or demographics
        if (result.user?.needsPhoneVerification) {
          // Navigate to phone verification screen
          navigation.navigate('PhoneVerification' as never);
        } else if (result.user?.needsDemographics) {
          // Navigate to demographics screen
          navigation.navigate('Demographics' as never);
        }
        // Otherwise, navigation will be handled by AppNavigator
      } else {
        Alert.alert(t('common.error'), result.error || t('login.appleFailed'));
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('login.appleFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate('Register' as never);
  };

  const navigateToForgotPassword = () => {
    navigation.navigate('ForgotPassword' as never);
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
            <View style={[styles.logoContainer, { backgroundColor: colors.brand.primary }]}>
              <Ionicons name="checkmark-circle" size={48} color={colors.text.inverse} />
            </View>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              {t('login.welcome')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
              {t('login.subtitle')}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Email Input */}
            <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
              <Ionicons name="mail-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text.primary }]}
                placeholder={t('login.email.placeholder')}
                placeholderTextColor={colors.text.tertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!isLoading}
              />
            </View>

            {/* Password Input */}
            <View style={[styles.inputContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.text.tertiary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text.primary }]}
                placeholder={t('login.password.placeholder')}
                placeholderTextColor={colors.text.tertiary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete="password"
                editable={!isLoading}
              />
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

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={navigateToForgotPassword}
              disabled={isLoading}
            >
              <Text style={[styles.forgotPasswordText, { color: colors.brand.primary }]}>
                {t('login.forgotPassword')}
              </Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton, 
                { backgroundColor: colors.brand.primary },
                isLoading && styles.buttonDisabled
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.loginButtonText, { color: colors.text.inverse }]}>
                  {t('login.signIn')}
                </Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={[styles.divider, { backgroundColor: colors.ui.border }]} />
              <Text style={[styles.dividerText, { color: colors.text.tertiary }]}>
                {t('login.orContinueWith')}
              </Text>
              <View style={[styles.divider, { backgroundColor: colors.ui.border }]} />
            </View>

            {/* Social Login Buttons */}
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}
              disabled={isLoading}
              onPress={handleGoogleSignIn}
            >
              <Ionicons name="logo-google" size={20} color={colors.text.primary} />
              <Text style={[styles.socialButtonText, { color: colors.text.primary }]}>
                {t('login.continueWithGoogle')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}
              disabled={isLoading}
              onPress={handleAppleSignIn}
            >
              <Ionicons name="logo-apple" size={20} color={colors.text.primary} />
              <Text style={[styles.socialButtonText, { color: colors.text.primary }]}>
                {t('login.continueWithApple')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.text.secondary }]}>
              {t('login.noAccount')}
            </Text>
            <TouchableOpacity onPress={navigateToRegister} disabled={isLoading}>
              <Text style={[styles.footerLink, { color: colors.brand.primary }]}>
                {t('login.registerNow')}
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
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '500',
  },
  loginButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
    minHeight: 56,
    justifyContent: 'center',
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 14,
    marginHorizontal: 16,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 12,
    minHeight: 56,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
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
