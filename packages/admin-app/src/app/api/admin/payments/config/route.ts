import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

const PRICING_KEY = 'payments_pricing';
const GATEWAYS_KEY = 'payments_gateways';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin','SuperAdmin','FinanceAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'PAYMENTS_CONFIG_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const pricing = await prisma.systemSettings.findUnique({ where: { key: PRICING_KEY } });
  const gateways = await prisma.systemSettings.findUnique({ where: { key: GATEWAYS_KEY } });
  await writeAudit({ adminId: admin.id, action: 'PAYMENTS_CONFIG_GET', outcome: 'SUCCESS' });
  return NextResponse.json({
    pricing: pricing?.value ? JSON.parse(pricing.value) : {},
    gateways: gateways?.value ? JSON.parse(gateways.value) : {},
  });
}

export async function PUT(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin','SuperAdmin','FinanceAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'PAYMENTS_CONFIG_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const payload = await req.json();
  const pricing = payload.pricing || {};
  const gateways = payload.gateways || {};
  await prisma.systemSettings.upsert({ where: { key: PRICING_KEY }, update: { value: JSON.stringify(pricing), updatedBy: admin.id }, create: { key: PRICING_KEY, value: JSON.stringify(pricing), isAdminOnly: true, updatedBy: admin.id } });
  await prisma.systemSettings.upsert({ where: { key: GATEWAYS_KEY }, update: { value: JSON.stringify(gateways), updatedBy: admin.id }, create: { key: GATEWAYS_KEY, value: JSON.stringify(gateways), isAdminOnly: true, updatedBy: admin.id } });
  await writeAudit({ adminId: admin.id, action: 'PAYMENTS_CONFIG_UPDATE', outcome: 'SUCCESS', req });
  return NextResponse.json({ success: true });
}


