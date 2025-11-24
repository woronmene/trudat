import { NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import { getSchedulerStore } from '@/lib/schedulerStore';

export async function GET() {
  const guard = await requireAnyRole(['OwnerAdmin','SuperAdmin','SystemAdmin']);
  if (!guard.allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const store = getSchedulerStore();
  const state = await store.getState();
  return NextResponse.json(state);
}


