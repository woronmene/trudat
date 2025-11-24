'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FiPhone, FiArrowLeft, FiAlertCircle } from 'react-icons/fi';
import Link from 'next/link';

interface ReVerificationHistory {
  id: string;
  changeType: string;
  oldValue: string;
  newValue: string;
  reason: string;
  status: string;
  requestedAt: string;
  completedAt?: string;
}

export default function PhoneReVerificationPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<'form' | 'verification'>('form');
  const [loading, setLoading] = useState(false);
  const [requestId, setRequestId] = useState<string>('');
  
  // Form data
  const [newPhone, setNewPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [reason, setReason] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  
  // History
  const [history, setHistory] = useState<ReVerificationHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!session?.user) {
      router.push('/login');
      return;
    }
    fetchHistory();
  }, [session, router]);

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/user/re-verification');
      if (response.ok) {
        const data = await response.json();
        setHistory(data.requests.filter((req: ReVerificationHistory) => req.changeType === 'phone'));
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/user/re-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          changeType: 'phone',
          newValue: newPhone,
          reason,
          currentPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setRequestId(data.requestId);
        setStep('verification');
        toast.success('Verification code sent to your new phone number');
      } else {
        toast.error(data.error || 'Failed to send verification code');
        if (data.daysRemaining) {
          toast.error(`You can change your phone number again in ${data.daysRemaining} days`);
        }
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/user/re-verification', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requestId,
          code: verificationCode
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Phone number updated successfully!');
        router.push('/profile');
      } else {
        toast.error(data.error || 'Failed to verify phone number');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getLastPhoneChange = () => {
    const completedRequests = history.filter(req => req.status === 'COMPLETED');
    return completedRequests.length > 0 ? completedRequests[0] : null;
  };

  const lastChange = getLastPhoneChange();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-md">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/profile"
            className="inline-flex items-center text-white/70 hover:text-white transition-colors mb-4"
          >
            <FiArrowLeft className="mr-2" />
            Back to Profile
          </Link>
          <h1 className="text-2xl font-bold text-white mb-2">Change Phone Number</h1>
          <p className="text-white/70">
            Update your phone number. You can only change your phone number once per year.
          </p>
        </div>

        {/* Frequency Warning */}
        {lastChange && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="text-yellow-500 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-yellow-500 font-medium mb-1">Last Phone Number Change</h3>
                <p className="text-white/70 text-sm">
                  You last changed your phone number on {new Date(lastChange.completedAt!).toLocaleDateString()}.
                  You can change it again once a year has passed.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* History Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            {showHistory ? 'Hide' : 'Show'} Phone Number Change History
          </button>
        </div>

        {/* History */}
        {showHistory && history.length > 0 && (
          <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-lg">
            <h3 className="text-white font-medium mb-3">Phone Number Change History</h3>
            <div className="space-y-3">
              {history.map((req) => (
                <div key={req.id} className="text-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-white/70">
                        {req.oldValue} → {req.newValue}
                      </p>
                      <p className="text-white/50 text-xs mt-1">{req.reason}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${
                      req.status === 'COMPLETED' ? 'bg-green-500/20 text-green-400' :
                      req.status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-white/40 text-xs mt-1">
                    {new Date(req.requestedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Form */}
        {step === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                New Phone Number
              </label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50" />
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter new phone number (e.g. +1234567890)"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Current Password
              </label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50" />
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter your current password"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Reason for Change
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Please explain why you need to change your phone number (minimum 10 characters)"
                rows={4}
                minLength={10}
                maxLength={500}
                required
              />
              <p className="text-white/50 text-xs mt-1">
                {reason.length}/500 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || reason.length < 10}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {loading ? 'Sending...' : 'Send Verification Code'}
            </button>
          </form>
        )}

        {/* Verification */}
        {step === 'verification' && (
          <form onSubmit={handleVerification} className="space-y-6">
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
              <p className="text-white text-sm">
                We've sent a verification code to <strong>{newPhone}</strong>. 
                Please check your SMS and enter the code below.
              </p>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Verification Code
              </label>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter 6-digit code"
                maxLength={6}
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="flex-1 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading || verificationCode.length !== 6}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
              >
                {loading ? 'Verifying...' : 'Verify & Update'}
              </button>
            </div>
          </form>
        )}

        {/* Support Contact */}
        <div className="mt-8 p-4 bg-white/5 border border-white/10 rounded-lg">
          <h3 className="text-white font-medium mb-2">Need Help?</h3>
          <p className="text-white/70 text-sm mb-3">
            If you need to change your phone number more frequently or have lost access to your account, 
            please contact our support team.
          </p>
          <button className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
} 