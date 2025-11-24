'use client';

import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Save, CreditCard, Settings } from 'lucide-react';

interface PaymentMethods {
  stripe: boolean;
  paystack: boolean;
  flutterwave: boolean;
}

export default function MarketplacePaymentMethodsPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'FinanceAdmin';
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethods>({
    stripe: true,
    paystack: true,
    flutterwave: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!admin || !isAllowed) {
      setLoading(false);
      return;
    }
    fetchPaymentMethods();
  }, [authLoading, admin, isAllowed]);

  const fetchPaymentMethods = async () => {
    try {
      const response = await fetch('/api/marketplace/payment-methods', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setPaymentMethods(data.paymentMethods);
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/marketplace/payment-methods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ paymentMethods }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: data.message || 'Payment methods updated successfully' });
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update payment methods' });
      }
    } catch (error) {
      console.error('Error saving payment methods:', error);
      setMessage({ type: 'error', text: 'Failed to save payment methods' });
    } finally {
      setSaving(false);
    }
  };

  const handleMethodToggle = (method: keyof PaymentMethods) => {
    setPaymentMethods(prev => ({
      ...prev,
      [method]: !prev[method]
    }));
  };

  if (authLoading || loading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Marketplace Payment Methods</h1>
        <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Forbidden</h1>
        <p style={{ color: '#9ca3af' }}>Only OwnerAdmin, SuperAdmin, or FinanceAdmin can access this page.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'white' }}>
            Marketplace Payment Methods
          </h1>
          <p style={{ color: '#9ca3af' }}>
            Configure which payment methods are available for marketplace transactions
          </p>
        </div>

        <Card style={{ backgroundColor: '#374151', borderColor: '#4b5563' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: 'white' }}>
              <span style={{ fontSize: '1.25rem' }}>💳</span>
              Payment Gateway Configuration
            </CardTitle>
            <CardDescription style={{ color: '#9ca3af' }}>
              Enable or disable payment methods for marketplace purchases and bid payments
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Stripe */}
            <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: '#4b5563' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#635bff' }}>
                  <span style={{ color: 'white', fontSize: '1.25rem' }}>💳</span>
                </div>
                <div>
                  <h3 style={{ color: 'white' }} className="font-semibold">Stripe</h3>
                  <p style={{ color: '#9ca3af' }} className="text-sm">
                    Credit cards, digital wallets, and bank transfers
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="stripe-toggle" style={{ color: 'white' }}>
                  {paymentMethods.stripe ? 'Enabled' : 'Disabled'}
                </label>
                <input
                  type="checkbox"
                  id="stripe-toggle"
                  checked={paymentMethods.stripe}
                  onChange={() => handleMethodToggle('stripe')}
                  style={{ width: '20px', height: '20px' }}
                />
              </div>
            </div>

            {/* Paystack */}
            <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: '#4b5563' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#00d4aa' }}>
                  <span style={{ color: 'white', fontSize: '1.25rem' }}>💳</span>
                </div>
                <div>
                  <h3 style={{ color: 'white' }} className="font-semibold">Paystack</h3>
                  <p style={{ color: '#9ca3af' }} className="text-sm">
                    African payment gateway with local payment methods
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="paystack-toggle" style={{ color: 'white' }}>
                  {paymentMethods.paystack ? 'Enabled' : 'Disabled'}
                </label>
                <input
                  type="checkbox"
                  id="paystack-toggle"
                  checked={paymentMethods.paystack}
                  onChange={() => handleMethodToggle('paystack')}
                  style={{ width: '20px', height: '20px' }}
                />
              </div>
            </div>

            {/* Flutterwave */}
            <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: '#4b5563' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#f5a623' }}>
                  <span style={{ color: 'white', fontSize: '1.25rem' }}>💳</span>
                </div>
                <div>
                  <h3 style={{ color: 'white' }} className="font-semibold">Flutterwave</h3>
                  <p style={{ color: '#9ca3af' }} className="text-sm">
                    Pan-African payment gateway with mobile money support
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="flutterwave-toggle" style={{ color: 'white' }}>
                  {paymentMethods.flutterwave ? 'Enabled' : 'Disabled'}
                </label>
                <input
                  type="checkbox"
                  id="flutterwave-toggle"
                  checked={paymentMethods.flutterwave}
                  onChange={() => handleMethodToggle('flutterwave')}
                  style={{ width: '20px', height: '20px' }}
                />
              </div>
            </div>

            {/* Message */}
            {message && (
              <div 
                className="p-3 rounded-lg"
                style={{ 
                  backgroundColor: message.type === 'success' ? '#10b981' : '#ef4444',
                  color: 'white'
                }}
              >
                {message.text}
              </div>
            )}

            {/* Save Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2"
                style={{ backgroundColor: '#10b981', color: 'white' }}
              >
                <span style={{ fontSize: '1rem' }}>💾</span>
                {saving ? 'Saving...' : 'Save Configuration'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Information Card */}
        <Card className="mt-6" style={{ backgroundColor: '#374151', borderColor: '#4b5563' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: 'white' }}>
              <span style={{ fontSize: '1.25rem' }}>⚙️</span>
              Configuration Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm" style={{ color: '#9ca3af' }}>
              <p>• At least one payment method must be enabled for marketplace transactions</p>
              <p>• Changes take effect immediately for new transactions</p>
              <p>• Disabled payment methods will not appear in the payment selection UI</p>
              <p>• Users will see only the enabled payment methods when making purchases</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
