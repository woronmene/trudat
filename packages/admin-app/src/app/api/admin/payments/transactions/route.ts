import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin','SuperAdmin','FinanceAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'PAYMENTS_TX_LIST', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  // Placeholder list from DB if exists; otherwise empty
  const txs: any[] = [];
  await writeAudit({ adminId: admin.id, action: 'PAYMENTS_TX_LIST', outcome: 'SUCCESS' });
  return NextResponse.json({ transactions: txs });
}


