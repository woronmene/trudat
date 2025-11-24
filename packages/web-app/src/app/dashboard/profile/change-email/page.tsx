'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function ChangeEmailPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSendVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/user/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail }),
      });

      if (!response.ok) {
        throw new Error('Failed to send verification code');
      }

      setIsVerifying(true);
      setSuccess('Verification code sent to your new email address');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAndUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/user/verify-email', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: newEmail,
          code: verificationCode 
        }),
      });

      if (!response.ok) {
        throw new Error('Invalid verification code');
      }

      toast.success('Email updated successfully');
      router.push('/dashboard/profile');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center mb-8">
            <Link 
              href="/dashboard/profile" 
              className="text-[#9BB3BF] hover:text-white transition-colors flex items-center"
            >
              <FiArrowLeft className="mr-2" />
              Back to Profile
            </Link>
          </div>

          <div className="bg-[#2A2A2A] rounded-lg p-8 shadow-lg">
            <h1 className="text-2xl font-bold mb-6">Change Email Address</h1>
            
            <div className="mb-6 p-4 bg-[#1A1A1A] rounded-lg">
              <p className="text-gray-300">
                For security reasons, changing your email address requires verification.
                You will receive a verification code at your new email address.
              </p>
            </div>

            {!isVerifying ? (
              <form onSubmit={handleSendVerification} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">Current Email</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={session?.user?.email || ''}
                      disabled
                      className="w-full px-4 py-2 bg-[#1A1A1A] border border-gray-700 rounded-lg text-gray-400 cursor-not-allowed"
                    />
                    <FiMail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">New Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full px-4 py-2 bg-[#1A1A1A] border border-gray-700 rounded-lg text-white focus:border-[#9BB3BF] focus:ring-1 focus:ring-[#9BB3BF]"
                      placeholder="Enter your new email address"
                      required
                    />
                    <FiMail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full px-4 py-2 bg-[#9BB3BF] text-white rounded-lg hover:bg-[#8FAADC] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Sending...' : 'Send Verification Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndUpdate} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">Verification Code</label>
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="w-full px-4 py-2 bg-[#1A1A1A] border border-gray-700 rounded-lg text-white focus:border-[#9BB3BF] focus:ring-1 focus:ring-[#9BB3BF]"
                    placeholder="Enter verification code"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full px-4 py-2 bg-[#9BB3BF] text-white rounded-lg hover:bg-[#8FAADC] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Verifying...' : 'Verify and Update Email'}
                </button>
              </form>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-4 p-4 bg-green-900/50 border border-green-700 rounded-lg text-green-200">
                {success}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 