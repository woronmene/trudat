'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FiMail, FiLock, FiUser, FiArrowLeft } from 'react-icons/fi';
import { useOptimizedTranslation } from '@/lib/i18n/optimizedTranslationsV2';

type RegistrationStep = 'email' | 'username' | 'demographics' | 'password' | 'verify';

export default function RegisterPage() {
  const { t } = useOptimizedTranslation();
  const [step, setStep] = useState<RegistrationStep>('email');
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const router = useRouter();

  const isSequential = (str: string) => {
    // Detect sequences of 3+ ascending letters or digits
    const s = str.toLowerCase();
    for (let i = 0; i < s.length - 2; i++) {
      const a = s.charCodeAt(i);
      const b = s.charCodeAt(i + 1);
      const c = s.charCodeAt(i + 2);
      // letters a-z
      const isLetterSeq = a >= 97 && a <= 122 && b === a + 1 && c === b + 1;
      // digits 0-9
      const isDigitSeq = a >= 48 && a <= 57 && b === a + 1 && c === b + 1;
      if (isLetterSeq || isDigitSeq) {
        return true;
      }
    }
    return false;
  };

  const isStrongPassword = (password: string) => {
    if (!password || password.length < 8) return false;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    if (!(hasUpper && hasLower && hasSpecial)) return false;
    if (isSequential(password)) return false;
    return true;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('register.errors.emailVerificationFailed'));
      }

      setCodeSent(true);
      setStep('verify');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('register.errors.emailVerificationFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'PUT',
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
    } catch (err) {
      setError(err instanceof Error ? err.message : t('register.errors.emailVerificationFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/check-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: formData.username }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('register.errors.usernameCheckFailed'));
      }

      setStep('password');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('register.errors.usernameCheckFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isStrongPassword(formData.password)) {
      setError(t('register.errors.passwordTooWeak'));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(t('register.errors.passwordsDoNotMatch'));
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('register.errors.registrationFailed'));
      }

      // Sign in the user after successful registration
      const result = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        callbackUrl: "/welcome",
        redirect: false,
        provider: "credentials",
      });

      if (result?.error) {
        setError(t('register.errors.registrationSuccessLoginFailed'));
      } else {
        router.push("/welcome?showPhoneVerification=true");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('register.errors.registrationFailedTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'email':
        return (
          <form className="space-y-6" onSubmit={handleEmailSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                {t('register.email.label')}
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-[#3A3A3A] rounded-lg bg-[#3A3A3A] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#9BB3BF] focus:border-transparent"
                  placeholder={t('register.email.placeholder')}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#9BB3BF] hover:bg-[#8FAADC] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#9BB3BF] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('register.email.sending') : t('register.common.continue')}
            </button>
          </form>
        );

      case 'verify':
        return (
          <form className="space-y-6" onSubmit={handleVerifyEmail}>
            <div>
              <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-300">
                {t('register.verify.codeLabel')}
              </label>
              <div className="mt-1">
                <input
                  id="verificationCode"
                  type="text"
                  required
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-[#3A3A3A] rounded-lg bg-[#3A3A3A] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#9BB3BF] focus:border-transparent"
                  placeholder={t('register.verify.codePlaceholder')}
                />
              </div>
              <p className="mt-2 text-sm text-gray-400">{t('register.verify.checkEmail')}</p>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#9BB3BF] hover:bg-[#8FAADC] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#9BB3BF] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('register.verify.verifying') : t('register.verify.verifyEmail')}
            </button>
          </form>
        );

      case 'username':
        return (
          <form className="space-y-6" onSubmit={handleUsernameSubmit}>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300">
                {t('register.username.label')}
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiUser className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-[#3A3A3A] rounded-lg bg-[#3A3A3A] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#9BB3BF] focus:border-transparent"
                  placeholder={t('register.username.placeholder')}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#9BB3BF] hover:bg-[#8FAADC] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#9BB3BF] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('register.username.checking') : t('register.common.continue')}
            </button>
          </form>
        );

      case 'password':
        return (
          <form className="space-y-6" onSubmit={handleRegister}>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                {t('register.password.label')}
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-[#3A3A3A] rounded-lg bg-[#3A3A3A] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#9BB3BF] focus:border-transparent"
                  placeholder={t('register.password.placeholder')}
                />
              </div>
              <p className="mt-2 text-xs text-gray-400">{t('register.password.requirements')}</p>
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">
                {t('register.passwordConfirm.label')}
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="appearance-none block w-full pl-10 pr-3 py-2 border border-[#3A3A3A] rounded-lg bg-[#3A3A3A] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#9BB3BF] focus:border-transparent"
                  placeholder={t('register.passwordConfirm.placeholder')}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#9BB3BF] hover:bg-[#8FAADC] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#9BB3BF] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('register.create.creating') : t('register.create.createAccount')}
            </button>
          </form>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="flex items-center mb-8">
            <Link 
              href="/login" 
              className="text-[#9BB3BF] hover:text-white transition-colors flex items-center"
            >
              <FiArrowLeft className="mr-2" />
              {t('register.backToLogin')}
            </Link>
          </div>

          <div className="bg-[#2A2A2A] rounded-lg p-8 shadow-lg">
            <h1 className="text-2xl font-bold mb-6">{t('register.title')}</h1>
            
            {error && (
              <div className="mb-4 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
                {error}
              </div>
            )}

            {renderStep()}

            <div className="mt-6 text-center text-sm text-gray-400">
              {t('register.alreadyHaveAccount')}{' '}
              <Link href="/login" className="text-[#9BB3BF] hover:text-white">
                {t('register.signInCta')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 