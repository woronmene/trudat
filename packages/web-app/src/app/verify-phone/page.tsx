'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { isWhatsAppInstalled } from '@/lib/utils';

export default function VerifyPhonePage() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verificationMethod, setVerificationMethod] = useState<'whatsapp' | 'sms' | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = async () => {
      const response = await fetch('/api/auth/session');
      const session = await response.json();
      
      if (!session?.user) {
        router.push('/');
      }
    };
    
    checkAuth();
  }, [router]);

  const handleSendVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      // Determine verification method based on device capabilities
      const useWhatsApp = isWhatsAppInstalled();
      setVerificationMethod(useWhatsApp ? 'whatsapp' : 'sms');

      const response = await fetch(`/api/${verificationMethod}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });

      if (!response.ok) {
        throw new Error("Failed to send verification code");
      }

      setIsVerifying(true);
      setSuccess(`Verification code sent successfully via ${verificationMethod === 'whatsapp' ? 'WhatsApp' : 'SMS'}!`);
    } catch (err) {
      setError("Failed to send verification code. Please try again.");
    }
  };

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/${verificationMethod}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, code: verificationCode }),
      });

      if (!response.ok) {
        throw new Error("Invalid verification code");
      }

      // Update user's phone number in the database
      const updateResponse = await fetch("/api/user/update-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });

      if (!updateResponse.ok) {
        throw new Error("Failed to update phone number");
      }

      setSuccess("Phone number verified successfully!");
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#8FAADC] flex flex-col items-center justify-center p-4">
      <div className="text-6xl font-bold mb-12">
        <span className="text-white">tru</span>
        <span className="text-black">dat</span>
      </div>
      <div className="w-full max-w-md">
        <div className="bg-gray-800/70 backdrop-blur-lg rounded-lg shadow-xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Verify Your Phone Number
          </h2>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-2 rounded mb-4">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-2 rounded mb-4">
              {success}
            </div>
          )}

          {!isVerifying ? (
            <form onSubmit={handleSendVerification} className="space-y-4">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-300">
                  Phone Number (International Format)
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="mt-1 block w-full rounded-md bg-gray-800 border-gray-700 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  placeholder="+1234567890"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors"
              >
                Send Verification Code
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerification} className="space-y-4">
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-gray-300">
                  Verification Code
                </label>
                <input
                  type="text"
                  id="code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="mt-1 block w-full rounded-md bg-gray-800 border-gray-700 text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  placeholder="Enter 6-digit code"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors"
              >
                Verify Code
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
} 