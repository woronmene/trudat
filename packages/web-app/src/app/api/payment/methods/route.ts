import { NextResponse } from 'next/server';
import { getAvailablePaymentMethods } from '@/lib/unified-payment';

export async function GET() {
  try {
    const paymentMethods = await getAvailablePaymentMethods();
    
    // Return only enabled payment methods with user-friendly names
    const availableMethods = Object.entries(paymentMethods)
      .filter(([_, config]) => config.enabled)
      .map(([key, config]) => ({
        id: key,
        name: getPaymentMethodName(key),
        description: getPaymentMethodDescription(key),
        icon: getPaymentMethodIcon(key),
        ...config
      }));

    return NextResponse.json({
      success: true,
      methods: availableMethods
    });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch payment methods' 
    }, { status: 500 });
  }
}

function getPaymentMethodName(method: string): string {
  const names: Record<string, string> = {
    stripe: 'Credit/Debit Card',
    paypal: 'PayPal',
    bank_transfer: 'Bank Transfer',
    crypto: 'Cryptocurrency',
    wallet: 'Digital Wallet'
  };
  return names[method] || method;
}

function getPaymentMethodDescription(method: string): string {
  const descriptions: Record<string, string> = {
    stripe: 'Pay securely with your credit or debit card',
    paypal: 'Pay with your PayPal account',
    bank_transfer: 'Transfer funds directly from your bank account',
    crypto: 'Pay with Bitcoin, Ethereum, or other cryptocurrencies',
    wallet: 'Pay with Apple Pay, Google Pay, or other digital wallets'
  };
  return descriptions[method] || 'Secure payment method';
}

function getPaymentMethodIcon(method: string): string {
  const icons: Record<string, string> = {
    stripe: '💳',
    paypal: '🅿️',
    bank_transfer: '🏦',
    crypto: '₿',
    wallet: '📱'
  };
  return icons[method] || '💳';
}
