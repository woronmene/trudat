import { prisma } from '@/lib/prisma';

export interface TransactionRollbackData {
  transactionId: string;
  listingId: string;
  pollId: string;
  buyerId: string;
  sellerId: string;
  originalPollOwner: string;
  transactionAmount: number;
  platformFee: number;
  sellerPayout: number;
  paymentReference?: string;
  payoutId?: string;
}

export class MarketplaceIntegrityError extends Error {
  constructor(message: string, public code: string, public data?: any) {
    super(message);
    this.name = 'MarketplaceIntegrityError';
  }
}

export async function validateTransactionIntegrity(transactionId: string): Promise<boolean> {
  try {
    const transaction = await prisma.marketplaceTransaction.findUnique({
      where: { id: transactionId },
      include: {
        listing: {
          include: {
            seller: { select: { id: true } }
          }
        },
        buyer: { select: { id: true } }
      }
    });

    if (!transaction) {
      throw new MarketplaceIntegrityError('Transaction not found', 'TRANSACTION_NOT_FOUND');
    }

    // Validate listing exists and is sold
    if (transaction.listing.status !== 'sold') {
      throw new MarketplaceIntegrityError(
        'Listing status mismatch',
        'LISTING_STATUS_MISMATCH',
        { expected: 'sold', actual: transaction.listing.status }
      );
    }

    // Validate poll ownership
    const poll = await prisma.poll.findFirst({
      where: { secureHash: transaction.listing.pollId }
    });

    if (!poll) {
      throw new MarketplaceIntegrityError('Poll not found', 'POLL_NOT_FOUND');
    }

    if (poll.userId !== transaction.buyerId) {
      throw new MarketplaceIntegrityError(
        'Poll ownership mismatch',
        'POLL_OWNERSHIP_MISMATCH',
        { expected: transaction.buyerId, actual: poll.userId }
      );
    }

    // Validate payout record exists
    const payout = await prisma.sellerPayout.findFirst({
      where: { transactionId }
    });

    if (!payout) {
      throw new MarketplaceIntegrityError('Payout record not found', 'PAYOUT_NOT_FOUND');
    }

    return true;
  } catch (error) {
    if (error instanceof MarketplaceIntegrityError) {
      throw error;
    }
    throw new MarketplaceIntegrityError('Validation failed', 'VALIDATION_ERROR', { originalError: error.message });
  }
}

export async function createTransactionSnapshot(transactionId: string): Promise<TransactionRollbackData> {
  const transaction = await prisma.marketplaceTransaction.findUnique({
    where: { id: transactionId },
    include: {
      listing: {
        include: {
          seller: { select: { id: true } }
        }
      },
      buyer: { select: { id: true } }
    }
  });

  if (!transaction) {
    throw new MarketplaceIntegrityError('Transaction not found', 'TRANSACTION_NOT_FOUND');
  }

  // Get original poll owner
  const poll = await prisma.poll.findFirst({
    where: { secureHash: transaction.listing.pollId }
  });

  if (!poll) {
    throw new MarketplaceIntegrityError('Poll not found', 'POLL_NOT_FOUND');
  }

  // Get payout record
  const payout = await prisma.sellerPayout.findFirst({
    where: { transactionId }
  });

  return {
    transactionId: transaction.id,
    listingId: transaction.listingId,
    pollId: poll.id,
    buyerId: transaction.buyerId,
    sellerId: transaction.sellerId,
    originalPollOwner: transaction.sellerId, // Original owner before transfer
    transactionAmount: transaction.transactionAmount,
    platformFee: transaction.platformFee,
    sellerPayout: transaction.sellerPayout,
    paymentReference: transaction.paymentReference || undefined,
    payoutId: payout?.id
  };
}

export async function rollbackTransaction(snapshot: TransactionRollbackData, reason: string): Promise<void> {
  try {
    await prisma.$transaction(async (tx) => {
      // 1. Revert poll ownership
      await tx.poll.update({
        where: { id: snapshot.pollId },
        data: { userId: snapshot.originalPollOwner }
      });

      // 2. Revert listing status
      await tx.pollListing.update({
        where: { id: snapshot.listingId },
        data: { status: 'active' }
      });

      // 3. Update transaction status
      await tx.marketplaceTransaction.update({
        where: { id: snapshot.transactionId },
        data: {
          status: 'cancelled',
          rollbackReason: reason,
          rollbackDate: new Date()
        }
      });

      // 4. Cancel payout if it exists
      if (snapshot.payoutId) {
        await tx.sellerPayout.update({
          where: { id: snapshot.payoutId },
          data: {
            status: 'cancelled',
            adminNotes: `Cancelled due to rollback: ${reason}`
          }
        });
      }

      // 5. Create audit log
      await tx.auditLog.create({
        data: {
          adminId: 'system',
          action: 'MARKETPLACE_TRANSACTION_ROLLBACK',
          targetType: 'MARKETPLACE_TRANSACTION',
          targetId: snapshot.transactionId,
          details: {
            reason,
            rollbackData: snapshot,
            timestamp: new Date().toISOString()
          }
        }
      });
    });
  } catch (error) {
    throw new MarketplaceIntegrityError(
      'Rollback failed',
      'ROLLBACK_ERROR',
      { originalError: error.message, snapshot }
    );
  }
}

export async function handlePaymentFailure(transactionId: string, error: string): Promise<void> {
  try {
    const snapshot = await createTransactionSnapshot(transactionId);
    await rollbackTransaction(snapshot, `Payment failed: ${error}`);
  } catch (rollbackError) {
    console.error('Failed to rollback transaction after payment failure:', rollbackError);
    // Create emergency audit log
    await prisma.auditLog.create({
      data: {
        adminId: 'system',
        action: 'MARKETPLACE_PAYMENT_FAILURE_ROLLBACK_ERROR',
        targetType: 'MARKETPLACE_TRANSACTION',
        targetId: transactionId,
        details: {
          paymentError: error,
          rollbackError: rollbackError.message,
          requiresManualIntervention: true
        }
      }
    });
    throw rollbackError;
  }
}

export async function performIntegrityCheck(): Promise<{
  valid: number;
  invalid: number;
  errors: Array<{ transactionId: string; error: string; code: string }>;
}> {
  const results = {
    valid: 0,
    invalid: 0,
    errors: [] as Array<{ transactionId: string; error: string; code: string }>
  };

  try {
    // Get all completed transactions
    const transactions = await prisma.marketplaceTransaction.findMany({
      where: { status: 'completed' },
      select: { id: true }
    });

    for (const transaction of transactions) {
      try {
        await validateTransactionIntegrity(transaction.id);
        results.valid++;
      } catch (error) {
        results.invalid++;
        if (error instanceof MarketplaceIntegrityError) {
          results.errors.push({
            transactionId: transaction.id,
            error: error.message,
            code: error.code
          });
        } else {
          results.errors.push({
            transactionId: transaction.id,
            error: 'Unknown validation error',
            code: 'UNKNOWN_ERROR'
          });
        }
      }
    }

    return results;
  } catch (error) {
    console.error('Integrity check failed:', error);
    throw new MarketplaceIntegrityError('Integrity check failed', 'INTEGRITY_CHECK_ERROR');
  }
}

export async function autoFixIntegrityIssues(): Promise<{
  fixed: number;
  failed: number;
  fixes: Array<{ transactionId: string; action: string; success: boolean }>;
}> {
  const results = {
    fixed: 0,
    failed: 0,
    fixes: [] as Array<{ transactionId: string; action: string; success: boolean }>
  };

  try {
    const integrityCheck = await performIntegrityCheck();
    
    for (const error of integrityCheck.errors) {
      try {
        const transaction = await prisma.marketplaceTransaction.findUnique({
          where: { id: error.transactionId },
          include: { listing: true }
        });

        if (!transaction) continue;

        let action = '';
        let success = false;

        switch (error.code) {
          case 'POLL_OWNERSHIP_MISMATCH':
            // Fix poll ownership
            const poll = await prisma.poll.findFirst({
              where: { secureHash: transaction.listing.pollId }
            });
            if (poll) {
              await prisma.poll.update({
                where: { id: poll.id },
                data: { userId: transaction.buyerId }
              });
              action = 'Fixed poll ownership';
              success = true;
            }
            break;

          case 'LISTING_STATUS_MISMATCH':
            // Fix listing status
            await prisma.pollListing.update({
              where: { id: transaction.listingId },
              data: { status: 'sold' }
            });
            action = 'Fixed listing status';
            success = true;
            break;

          case 'PAYOUT_NOT_FOUND':
            // Create missing payout
            await prisma.sellerPayout.create({
              data: {
                sellerId: transaction.sellerId,
                transactionId: transaction.id,
                amount: transaction.sellerPayout,
                status: 'pending',
                currency: 'USD',
                paymentMethod: 'platform_wallet',
                scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                adminNotes: 'Auto-created during integrity fix'
              }
            });
            action = 'Created missing payout record';
            success = true;
            break;
        }

        results.fixes.push({
          transactionId: error.transactionId,
          action,
          success
        });

        if (success) {
          results.fixed++;
        } else {
          results.failed++;
        }

      } catch (fixError) {
        results.failed++;
        results.fixes.push({
          transactionId: error.transactionId,
          action: 'Auto-fix failed',
          success: false
        });
      }
    }

    return results;
  } catch (error) {
    console.error('Auto-fix failed:', error);
    throw new MarketplaceIntegrityError('Auto-fix failed', 'AUTO_FIX_ERROR');
  }
}
