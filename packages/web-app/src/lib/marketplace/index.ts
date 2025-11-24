export function calculatePlatformFees(amount: number): { platformFee: number; sellerPayout: number } {
  const safeAmount = Math.max(0, amount || 0);
  const split = safeAmount * 0.5;
  const minFee = 30;
  // For >= $60, split 50/50 (>= $30). For < $60, enforce minimum $30 platform fee
  const platformFee = safeAmount >= 60 ? split : Math.min(safeAmount, Math.max(minFee, split));
  const sellerPayout = Math.max(0, safeAmount - platformFee);
  return { platformFee, sellerPayout };
}


