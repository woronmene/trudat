import Stripe from 'stripe';
import { transferPollOwnership } from '@/lib/marketplace/transfer';
import prisma from './prisma';

// Initialize Stripe with proper error handling
let stripe: Stripe | null = null;

try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    });
  } else {
    console.warn('STRIPE_SECRET_KEY not found in environment variables. Stripe payments will be disabled.');
  }
} catch (error) {
  console.error('Failed to initialize Stripe:', error);
}

export interface PaymentRequest {
  userId: string;
  amount: number;
  currency: string;
  type: 'subscription' | 'banner_ad' | 'marketplace_purchase';
  paymentMethod: 'stripe' | 'paypal' | 'bank_transfer' | 'crypto' | 'wallet';
  metadata: {
    subscriptionTier?: string;
    adId?: string;
    listingId?: string;
    sellerId?: string;
    platformFee?: number;
    sellerPayout?: number;
    [key: string]: any;
  };
}

export interface PaymentMethodConfig {
  enabled: boolean;
  credentials: Record<string, any>;
  settings: Record<string, any>;
}

export interface PaymentResponse {
  success: boolean;
  clientSecret?: string;
  paymentIntentId?: string;
  error?: string;
}

/**
 * Get available payment methods from system settings
 */
export async function getAvailablePaymentMethods(): Promise<Record<string, PaymentMethodConfig>> {
  try {
    const gateways = await prisma.systemSettings.findUnique({ 
      where: { key: 'payments_gateways' } 
    });
    
    if (!gateways?.value) {
      // Default payment methods if none configured
      return {
        stripe: { enabled: true, credentials: {}, settings: {} },
        paypal: { enabled: false, credentials: {}, settings: {} },
        bank_transfer: { enabled: true, credentials: {}, settings: {} },
        crypto: { enabled: false, credentials: {}, settings: {} },
        wallet: { enabled: false, credentials: {}, settings: {} }
      };
    }
    
    return JSON.parse(gateways.value);
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return {
      stripe: { enabled: true, credentials: {}, settings: {} }
    };
  }
}

/**
 * Unified payment service for both subscriptions and ads
 */
export async function createPaymentIntent(request: PaymentRequest): Promise<PaymentResponse> {
  try {
    const paymentMethods = await getAvailablePaymentMethods();
    const selectedMethod = paymentMethods[request.paymentMethod];
    
    if (!selectedMethod?.enabled) {
      return {
        success: false,
        error: `Payment method ${request.paymentMethod} is not available`
      };
    }

    // Handle different payment methods
    switch (request.paymentMethod) {
      case 'stripe':
        return await createStripePayment(request);
      
      case 'paypal':
        return await createPayPalPayment(request);
      
      case 'bank_transfer':
        return await createBankTransferPayment(request);
      
      case 'crypto':
        return await createCryptoPayment(request);
      
      case 'wallet':
        return await createWalletPayment(request);
      
      default:
        return {
          success: false,
          error: `Unsupported payment method: ${request.paymentMethod}`
        };
    }
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Payment creation failed'
    };
  }
}

/**
 * Create Stripe payment intent
 */
async function createStripePayment(request: PaymentRequest): Promise<PaymentResponse> {
  if (!stripe) {
    return {
      success: false,
      error: 'Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable.'
    };
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(request.amount * 100), // Convert to cents
      currency: request.currency.toLowerCase(),
      metadata: {
        userId: request.userId,
        type: request.type,
        paymentMethod: request.paymentMethod,
        ...request.metadata
      },
    });

    const paymentIntentRecord = await prisma.paymentIntent.create({
      data: {
        stripePaymentIntentId: paymentIntent.id,
        status: 'pending',
        amount: request.amount,
        currency: request.currency,
        metadata: {
          userId: request.userId,
          type: request.type,
          paymentMethod: request.paymentMethod,
          ...request.metadata
        }
      }
    });

    return {
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntentRecord.id
    };
  } catch (error) {
    console.error('Stripe payment creation failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Payment creation failed'
    };
  }
}

/**
 * Create PayPal payment
 */
async function createPayPalPayment(request: PaymentRequest): Promise<PaymentResponse> {
  // For now, create a pending payment record
  // In production, integrate with PayPal SDK
  const paymentIntentRecord = await prisma.paymentIntent.create({
    data: {
      stripePaymentIntentId: `paypal_${Date.now()}`, // Temporary ID
      status: 'pending',
      amount: request.amount,
      currency: request.currency,
      metadata: {
        userId: request.userId,
        type: request.type,
        paymentMethod: request.paymentMethod,
        ...request.metadata
      }
    }
  });

  return {
    success: true,
    clientSecret: `paypal_${paymentIntentRecord.id}`, // PayPal-specific identifier
    paymentIntentId: paymentIntentRecord.id
  };
}

/**
 * Create bank transfer payment
 */
async function createBankTransferPayment(request: PaymentRequest): Promise<PaymentResponse> {
  const paymentIntentRecord = await prisma.paymentIntent.create({
    data: {
      stripePaymentIntentId: `bank_${Date.now()}`,
      status: 'pending',
      amount: request.amount,
      currency: request.currency,
      metadata: {
        userId: request.userId,
        type: request.type,
        paymentMethod: request.paymentMethod,
        ...request.metadata
      }
    }
  });

  return {
    success: true,
    clientSecret: `bank_${paymentIntentRecord.id}`,
    paymentIntentId: paymentIntentRecord.id
  };
}

/**
 * Create crypto payment
 */
async function createCryptoPayment(request: PaymentRequest): Promise<PaymentResponse> {
  const paymentIntentRecord = await prisma.paymentIntent.create({
    data: {
      stripePaymentIntentId: `crypto_${Date.now()}`,
      status: 'pending',
      amount: request.amount,
      currency: request.currency,
      metadata: {
        userId: request.userId,
        type: request.type,
        paymentMethod: request.paymentMethod,
        ...request.metadata
      }
    }
  });

  return {
    success: true,
    clientSecret: `crypto_${paymentIntentRecord.id}`,
    paymentIntentId: paymentIntentRecord.id
  };
}

/**
 * Create wallet payment
 */
async function createWalletPayment(request: PaymentRequest): Promise<PaymentResponse> {
  const paymentIntentRecord = await prisma.paymentIntent.create({
    data: {
      stripePaymentIntentId: `wallet_${Date.now()}`,
      status: 'pending',
      amount: request.amount,
      currency: request.currency,
      metadata: {
        userId: request.userId,
        type: request.type,
        paymentMethod: request.paymentMethod,
        ...request.metadata
      }
    }
  });

  return {
    success: true,
    clientSecret: `wallet_${paymentIntentRecord.id}`,
    paymentIntentId: paymentIntentRecord.id
  };
}

/**
 * Handle successful payment webhook
 */
export async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  const { userId, type, subscriptionTier, adId } = paymentIntent.metadata;

  // Update payment intent status
  await prisma.paymentIntent.update({
    where: { stripePaymentIntentId: paymentIntent.id },
    data: { status: 'completed' }
  });

  // Handle different payment types
  switch (type) {
    case 'subscription':
      if (subscriptionTier) {
        await handleSubscriptionPayment(userId, subscriptionTier);
      }
      break;
    
    case 'banner_ad':
      if (adId) {
        await handleBannerAdPayment(adId);
      }
      break;
    
    case 'marketplace_purchase':
      await handleMarketplacePaymentSuccess(paymentIntent);
      break;
  }
}

/**
 * Handle failed payment webhook
 */
export async function handlePaymentFailure(paymentIntent: Stripe.PaymentIntent) {
  const { userId, type, adId, listingId } = paymentIntent.metadata;

  // Update payment intent status
  await prisma.paymentIntent.update({
    where: { stripePaymentIntentId: paymentIntent.id },
    data: { status: 'failed' }
  });

  // Handle different payment types
  switch (type) {
    case 'banner_ad':
      if (adId) {
        await prisma.bannerAd.update({
          where: { id: adId },
          data: { paymentStatus: 'failed' }
        });
      }
      break;
    
    case 'marketplace_purchase':
      if (listingId) {
        await prisma.marketplaceTransaction.updateMany({
          where: {
            listingId,
            buyerId: userId,
            status: 'pending'
          },
          data: { status: 'failed' }
        });
      }
      break;
  }
}

/**
 * Handle subscription payment success
 */
async function handleSubscriptionPayment(userId: string, tierName: string) {
  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + 1); // 1 month duration

  // Create or update subscription
  await prisma.userSubscription.upsert({
    where: { 
      userId_tierName: { 
        userId, 
        tierName: tierName.toLowerCase() 
      } 
    },
    update: {
      isActive: true,
      startDate,
      endDate,
      amount: getSubscriptionPrice(tierName),
      currency: 'USD'
    },
    create: {
      userId,
      tierName: tierName.toLowerCase(),
      isActive: true,
      startDate,
      endDate,
      autoRenew: true,
      amount: getSubscriptionPrice(tierName),
      currency: 'USD'
    }
  });

  // Update user level
  await prisma.user.update({
    where: { id: userId },
    data: { userLevel: tierName.toLowerCase() }
  });
}

/**
 * Handle banner ad payment success
 */
async function handleBannerAdPayment(adId: string) {
  await prisma.bannerAd.update({
    where: { id: adId },
    data: {
      paymentStatus: 'paid',
      status: 'pending' // Submit for admin review
    }
  });
}

/**
 * Handle Marketplace payment success
 */
async function handleMarketplacePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  const { listingId, sellerId, platformFee, sellerPayout } = paymentIntent.metadata;
  
  if (!listingId || !sellerId) {
    console.error('Missing required metadata for marketplace payment:', paymentIntent.metadata);
    return;
  }

  // Update MarketplaceTransaction status
  await prisma.marketplaceTransaction.updateMany({
    where: {
      listingId,
      buyerId: paymentIntent.metadata.userId,
      status: 'pending'
    },
    data: {
      status: 'completed',
      paymentMethod: paymentIntent.metadata.paymentMethod || 'stripe',
      paymentReference: paymentIntent.id,
      transactionDate: new Date(),
      platformFee: parseFloat(platformFee || '0'),
      sellerPayout: parseFloat(sellerPayout || '0')
    }
  });

  // Update PollListing status to sold
  await prisma.pollListing.update({
    where: { id: listingId },
    data: { 
      status: 'sold',
      soldAt: new Date()
    }
  });

  // Transfer poll ownership to buyer
  try {
    const tx = await prisma.marketplaceTransaction.findFirst({
      where: { listingId, buyerId: paymentIntent.metadata.userId },
      orderBy: { createdAt: 'desc' }
    });
    const listing = await prisma.pollListing.findUnique({ where: { id: listingId } });
    if (tx && listing?.pollId) {
      await transferPollOwnership(String(listing.pollId), sellerId, paymentIntent.metadata.userId, listingId);
    }
  } catch (e) {
    console.error('Ownership transfer failed after payment success', e);
  }

  // Create payout record for seller
  await prisma.sellerPayout.create({
    data: {
      sellerId,
      transactionId: listingId, // Reference to the transaction
      amount: parseFloat(sellerPayout || '0'),
      status: 'pending',
      currency: 'USD',
      paymentMethod: 'platform_wallet', // Default to platform wallet
      scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    }
  });
}

/**
 * Get subscription price by tier
 */
function getSubscriptionPrice(tierName: string): number {
  const prices: Record<string, number> = {
    bronze: 0,
    silver: 9.99,
    gold: 19.99,
    platinum: 29.99
  };
  return prices[tierName.toLowerCase()] || 0;
}
