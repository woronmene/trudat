import { FEATURE_FLAGS } from '@trudat/shared';

// Check if Marketplace feature is enabled
export function isMarketplaceEnabled(): boolean {
  // In a real implementation, this would check against a database or environment variable
  // For now, we'll use a simple environment variable check
  return process.env.MARKETPLACE_ENABLED === 'true';
}


// Check if Marketplace is admin-only
export function isMarketplaceAdminOnly(): boolean {
  return process.env.MARKETPLACE_ADMIN_ONLY === 'true';
}

// Get marketplace feature status
export function getMarketplaceStatus() {
  return {
    enabled: isMarketplaceEnabled(),
    adminOnly: isMarketplaceAdminOnly()
  };
}

// Validate marketplace access for a user
export function canAccessMarketplace(userLevel?: string, isAdmin?: boolean): boolean {
  const status = getMarketplaceStatus();
  
  if (!status.enabled) {
    return false;
  }
  
  if (status.adminOnly && !isAdmin) {
    return false;
  }
  
  
  return true;
}

// Calculate platform fees with 50% platform sharing rule as default
export function calculatePlatformFees(amount: number, customSplit?: { platformFee: number; sellerPayout: number }): {
  platformFee: number;
  sellerPayout: number;
} {
  if (customSplit) {
    return {
      platformFee: Math.round(customSplit.platformFee * 100) / 100,
      sellerPayout: Math.round(customSplit.sellerPayout * 100) / 100
    };
  }
  
  // Default 50% platform sharing rule
  const platformFee = amount * 0.5; // 50% platform fee
  const sellerPayout = amount - platformFee;
  
  return {
    platformFee: Math.round(platformFee * 100) / 100, // Round to 2 decimal places
    sellerPayout: Math.round(sellerPayout * 100) / 100
  };
}

// Generate unique transaction reference
export function generateTransactionReference(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `TXN_${timestamp}_${random}`;
}

// Validate bid amount
export function validateBidAmount(
  bidAmount: number,
  minimumBid: number,
  currentHighestBid?: number
): { valid: boolean; error?: string } {
  if (bidAmount < minimumBid) {
    return {
      valid: false,
      error: `Bid must be at least $${minimumBid}`
    };
  }
  
  if (currentHighestBid && bidAmount <= currentHighestBid) {
    return {
      valid: false,
      error: `Bid must be higher than current highest bid of $${currentHighestBid}`
    };
  }
  
  return { valid: true };
}

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// Calculate time remaining for a listing
export function calculateTimeRemaining(endDate: Date): {
  days: number;
  hours: number;
  minutes: number;
  expired: boolean;
} {
  const now = new Date();
  const diff = endDate.getTime() - now.getTime();
  
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      expired: true
    };
  }
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  return {
    days,
    hours,
    minutes,
    expired: false
  };
} 