import { NextRequest, NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import { performIntegrityCheck, autoFixIntegrityIssues, rollbackTransaction, createTransactionSnapshot } from '@/lib/marketplace-integrity';

// GET /api/admin/marketplace/integrity - Run integrity check
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAnyRole(['SuperAdmin', 'FinanceAdmin', 'SupportAdmin']);

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'check') {
      const results = await performIntegrityCheck();
      
      return NextResponse.json({
        success: true,
        results,
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'autofix') {
      const results = await autoFixIntegrityIssues();
      
      return NextResponse.json({
        success: true,
        results,
        timestamp: new Date().toISOString()
      });
    }

    return NextResponse.json({
      error: 'Invalid action. Use ?action=check or ?action=autofix'
    }, { status: 400 });

  } catch (error) {
    console.error('Error in integrity check:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/admin/marketplace/integrity - Manual rollback
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAnyRole(['SuperAdmin', 'FinanceAdmin']);

    const { transactionId, reason } = await request.json();

    if (!transactionId || !reason) {
      return NextResponse.json(
        { error: 'Transaction ID and reason are required' },
        { status: 400 }
      );
    }

    const snapshot = await createTransactionSnapshot(transactionId);
    await rollbackTransaction(snapshot, reason);

    return NextResponse.json({
      success: true,
      message: 'Transaction rolled back successfully',
      transactionId,
      reason
    });

  } catch (error) {
    console.error('Error in manual rollback:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
