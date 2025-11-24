'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Session } from 'next-auth';
import { SharedHeader } from '@/components/SharedHeader';
import { useSession } from 'next-auth/react';

interface VerifyClientProps {
  session: Session;
}

export default function VerifyClient({ session }: VerifyClientProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { update: updateSession } = useSession();

  useEffect(() => {
    // Only redirect if both email and phone are verified
    if (session.user?.emailVerified && session.user?.phoneVerified) {
      router.replace('/welcome');
    }
  }, [session, router]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/user/send-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          phoneNumber,
          method: 'whatsapp' // or 'sms' based on user preference
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send verification code');
      }

      setStep('code');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/user/verify-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber, code: verificationCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid verification code');
      }

      // Update the session with the new user data
      await updateSession({
        ...session,
        user: {
          ...session.user,
          ...data.user,
          emailVerified: data.user.emailVerified,
          phoneVerified: data.user.phoneVerified,
          emailVerifiedAt: data.user.emailVerifiedAt,
          phoneVerifiedAt: data.user.phoneVerifiedAt,
          canVote: !!(data.user.emailVerified && data.user.phoneVerified)
        }
      });
      
      // Reset the form
      setPhoneNumber('');
      setVerificationCode('');
      setStep('phone');

      // Show success message
      setError('Phone number verified successfully! Please verify your email if not already done.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  // Show different content based on verification status
  const renderVerificationStatus = () => {
    if (session.user?.emailVerified && session.user?.phoneVerified !== true) {
      return (
        <div className="mb-4 p-4 bg-green-900/20 border border-green-500 text-green-200 rounded-md">
          <p>✓ Email verified</p>
          <p className="mt-2">Please verify your phone number to access the dashboard.</p>
        </div>
      );
    }
    if (!session.user?.emailVerified && session.user?.phoneVerified) {
      return (
        <div className="mb-4 p-4 bg-green-900/20 border border-green-500 text-green-200 rounded-md">
          <p>✓ Phone verified</p>
          <p className="mt-2">Please verify your email to access the dashboard.</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-[#1A1C23] text-white">
      <SharedHeader />
      <div className="pt-16">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-8 mt-8">
            <div>
              <h2 className="text-2xl font-bold text-center">
                {step === 'phone' ? 'Enter your phone number' : 'Enter verification code'}
              </h2>
              <p className="mt-2 text-center text-sm text-[#999999]">
                {step === 'phone' ? (
                  <>
                    We'll send you a verification code via WhatsApp or SMS
                    <br />
                    <Link href="/dashboard" className="text-[#4A90E2] hover:text-[#357ABD]">
                      Back to dashboard
                    </Link>
                  </>
                ) : (
                  <>
                    Enter the code sent to {phoneNumber}
                    <br />
                    <button
                      onClick={() => setStep('phone')}
                      className="text-[#4A90E2] hover:text-[#357ABD]"
                    >
                      Change number
                    </button>
                  </>
                )}
              </p>
            </div>

            {renderVerificationStatus()}

            {error && (
              <div className="mt-4 p-4 bg-red-900/20 border border-red-500 text-red-200 rounded-md">
                {error}
              </div>
            )}

            <form onSubmit={step === 'phone' ? handleSendCode : handleVerifyCode} className="mt-6">
              {step === 'phone' ? (
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-[#999999]">
                    Phone Number
                  </label>
                  <div className="mt-1">
                    <input
                      type="tel"
                      name="phone"
                      id="phone"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="block w-full rounded-md border-[#333333] bg-[#0F0F0F] text-white shadow-sm focus:border-[#4A90E2] focus:ring-[#4A90E2] sm:text-sm"
                      placeholder="+1234567890"
                      required
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="code" className="block text-sm font-medium text-[#999999]">
                    Verification Code
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="code"
                      id="code"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="block w-full rounded-md border-[#333333] bg-[#0F0F0F] text-white shadow-sm focus:border-[#4A90E2] focus:ring-[#4A90E2] sm:text-sm"
                      placeholder="Enter 6-digit code"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#4A90E2] hover:bg-[#357ABD] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4A90E2] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  ) : step === 'phone' ? (
                    'Send Code'
                  ) : (
                    'Verify Code'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
} 