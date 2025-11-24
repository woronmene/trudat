import { NextRequest, NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import { getSystemSetting, upsertSystemSetting } from '@/lib/mongo';

const SHOW_STAR_RATING_KEY = 'show_star_rating';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin']);
  if (!allowed || !admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const raw = await getSystemSetting(SHOW_STAR_RATING_KEY);
  const showStarRating = raw ? raw === 'true' : true;
  return NextResponse.json({ showStarRating });
}

export async function POST(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin']);
  if (!allowed || !admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const body = await req.json();
    const showStarRating = Boolean(body?.showStarRating);
    await upsertSystemSetting(
      SHOW_STAR_RATING_KEY,
      showStarRating ? 'true' : 'false',
      { description: 'Toggle the visibility of star ratings on poll cards', category: 'ui', isAdminOnly: true, updatedBy: admin.id }
    );
    return NextResponse.json({ success: true, showStarRating });
  } catch (e) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}


