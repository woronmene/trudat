import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const MARKETPLACE_PAYMENT_METHODS_KEY = 'marketplace_payment_methods';

// GET /api/marketplace/payment-methods - Get enabled payment methods for marketplace
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get marketplace payment methods configuration
    const config = await prisma.systemSettings.findUnique({ 
      where: { key: MARKETPLACE_PAYMENT_METHODS_KEY } 
    });

    // Default enabled methods if none configured
    const defaultMethods = {
      stripe: true,
      paystack: true,
      flutterwave: true
    };

    const enabledMethods = config?.value ? JSON.parse(config.value) : defaultMethods;

    return NextResponse.json({
      success: true,
      paymentMethods: enabledMethods
    });

  } catch (error) {
    console.error('Error fetching marketplace payment methods:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/marketplace/payment-methods - Update enabled payment methods (Admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const admin = await prisma.adminUser.findUnique({
      where: { email: session.user.email! }
    });

    if (!admin) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { paymentMethods } = await request.json();
    
    if (!paymentMethods || typeof paymentMethods !== 'object') {
      return NextResponse.json({ error: 'Invalid payment methods configuration' }, { status: 400 });
    }

    // Validate payment methods
    const validMethods = ['stripe', 'paystack', 'flutterwave'];
    const enabledMethods: Record<string, boolean> = {};
    
    for (const method of validMethods) {
      enabledMethods[method] = Boolean(paymentMethods[method]);
    }

    // Save configuration
    await prisma.systemSettings.upsert({
      where: { key: MARKETPLACE_PAYMENT_METHODS_KEY },
      update: { 
        value: JSON.stringify(enabledMethods),
        updatedBy: admin.id
      },
      create: { 
        key: MARKETPLACE_PAYMENT_METHODS_KEY, 
        value: JSON.stringify(enabledMethods),
        isAdminOnly: true,
        updatedBy: admin.id
      }
    });

    return NextResponse.json({
      success: true,
      paymentMethods: enabledMethods,
      message: 'Payment methods updated successfully'
    });

  } catch (error) {
    console.error('Error updating marketplace payment methods:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
