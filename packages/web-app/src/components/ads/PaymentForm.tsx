'use client';

import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { useTheme } from '@/contexts/ThemeContext';

// Safely initialize Stripe only when a publishable key is present to avoid
// IntegrationError: "Missing value for Stripe(): apiKey should be a string."
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
}

interface PaymentFormProps {
  adId: string;
  amount: number;
  currency: string;
  onPaymentSuccess: () => void;
  onPaymentError: (error: string) => void;
  onCancel: () => void;
}

function PaymentFormComponent({ 
  adId, 
  amount, 
  currency, 
  onPaymentSuccess, 
  onPaymentError, 
  onCancel 
}: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { colors } = useTheme();
  const [processing, setProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string>('stripe');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loadingMethods, setLoadingMethods] = useState(true);

  // Load available payment methods
  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        const response = await fetch('/api/payment/methods');
        const data = await response.json();
        if (data.success) {
          setPaymentMethods(data.methods);
          if (data.methods.length > 0) {
            setSelectedMethod(data.methods[0].id);
          }
        }
      } catch (error) {
        console.error('Error loading payment methods:', error);
      } finally {
        setLoadingMethods(false);
      }
    };

    loadPaymentMethods();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setProcessing(true);

    try {
      // Create payment intent with selected method
      const response = await fetch('/api/ads/payment/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          adId, 
          paymentMethod: selectedMethod 
        }),
      });

      const { clientSecret, error: apiError } = await response.json();

      if (apiError) {
        throw new Error(apiError);
      }

      // Handle different payment methods
      if (selectedMethod === 'stripe') {
        if (!stripe || !elements) {
          throw new Error('Stripe not loaded');
        }

        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement)!,
          }
        });

        if (error) {
          onPaymentError(error.message || 'Payment failed');
        } else if (paymentIntent.status === 'succeeded') {
          onPaymentSuccess();
        }
      } else {
        // For non-Stripe methods, show instructions or redirect
        handleNonStripePayment(selectedMethod, clientSecret);
      }
    } catch (error: any) {
      onPaymentError(error.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleNonStripePayment = (method: string, clientSecret: string) => {
    // For now, simulate success for non-Stripe methods
    // In production, this would redirect to the appropriate payment provider
    setTimeout(() => {
      onPaymentSuccess();
    }, 1000);
  };

  const getPaymentInstructions = (method: string, amount: number, currency: string): string => {
    switch (method) {
      case 'paypal':
        return `You will be redirected to PayPal to complete your payment of ${currency} ${amount.toFixed(2)}.`;
      case 'bank_transfer':
        return `Transfer ${currency} ${amount.toFixed(2)} to our bank account. Details will be provided after confirmation.`;
      case 'crypto':
        return `Send ${currency} ${amount.toFixed(2)} worth of cryptocurrency. Wallet address will be provided after confirmation.`;
      case 'wallet':
        return `Complete your payment of ${currency} ${amount.toFixed(2)} using your digital wallet.`;
      default:
        return `Complete your payment of ${currency} ${amount.toFixed(2)} using the selected method.`;
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: colors.text.primary,
        '::placeholder': {
          color: colors.text.secondary,
        },
        backgroundColor: colors.background.secondary,
      },
      invalid: {
        color: '#B00020',
      },
    },
  };

  if (loadingMethods) {
    return (
      <div className="rounded-lg p-4" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
        <div className="text-center" style={{ color: colors.text.secondary }}>
          Loading payment methods...
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg p-4" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
        <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>
          Payment Details
        </h3>
        <div className="mb-4">
          <div className="text-sm" style={{ color: colors.text.secondary }}>Amount</div>
          <div className="text-xl font-bold" style={{ color: colors.text.primary }}>
            {currency} {amount.toFixed(2)}
          </div>
        </div>
        
        {/* Payment Method Selection */}
        <div className="mb-4">
          <label className="block text-sm mb-2" style={{ color: colors.text.secondary }}>
            Payment Method
          </label>
          <div className="space-y-2">
            {paymentMethods.map((method) => (
              <label key={method.id} className="flex items-center p-3 rounded-md border cursor-pointer hover:bg-opacity-50" 
                     style={{ 
                       backgroundColor: selectedMethod === method.id ? colors.brand.primary + '20' : colors.background.primary,
                       borderColor: selectedMethod === method.id ? colors.brand.primary : colors.ui.border 
                     }}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={selectedMethod === method.id}
                  onChange={(e) => setSelectedMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="text-2xl mr-3">{method.icon}</span>
                <div>
                  <div className="font-medium" style={{ color: colors.text.primary }}>
                    {method.name}
                  </div>
                  <div className="text-sm" style={{ color: colors.text.secondary }}>
                    {method.description}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
        
        {/* Card Information - Only show for Stripe */}
        {selectedMethod === 'stripe' && (
          <div className="mb-4">
            <label className="block text-sm mb-2" style={{ color: colors.text.secondary }}>
              Card Information
            </label>
            <div className="p-3 rounded-md border" style={{ backgroundColor: colors.background.primary, borderColor: colors.ui.border }}>
              <CardElement options={cardElementOptions} />
            </div>
          </div>
        )}
        
        {/* Payment Instructions for other methods */}
        {selectedMethod !== 'stripe' && (
          <div className="mb-4 p-3 rounded-md" style={{ backgroundColor: colors.brand.primary + '10', border: `1px solid ${colors.brand.primary}30` }}>
            <div className="text-sm" style={{ color: colors.text.primary }}>
              <strong>Payment Instructions:</strong>
            </div>
            <div className="text-sm mt-1" style={{ color: colors.text.secondary }}>
              {getPaymentInstructions(selectedMethod, amount, currency)}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-md font-semibold border"
          style={{ 
            backgroundColor: colors.background.secondary, 
            color: colors.text.primary, 
            borderColor: colors.ui.border 
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!stripe || processing}
          className="px-4 py-2 rounded-md font-semibold"
          style={{ 
            backgroundColor: processing ? colors.ui.border : colors.brand.primary, 
            color: colors.text.inverse 
          }}
        >
          {processing ? 'Processing...' : `Pay ${currency} ${amount.toFixed(2)}`}
        </button>
      </div>
    </form>
  );
}

export default function PaymentForm(props: PaymentFormProps) {
  // If Stripe isn't configured, render a graceful fallback instead of crashing
  if (!stripePromise) {
    return (
      <div className="rounded-lg p-4 border" style={{ borderColor: '#4444', backgroundColor: 'transparent' }}>
        <div className="text-sm">
          Stripe is not configured for this environment. Please set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to enable card payments.
        </div>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <PaymentFormComponent {...props} />
    </Elements>
  );
}
