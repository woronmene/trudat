import { NextResponse } from 'next/server';
import { getMongoDb } from '@/lib/mongo';

export async function GET() {
  try {
    // MongoDB only for now
    const db = await getMongoDb();
    const col = db.collection('contactMessages');
    const items = await col
      .find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();
    return NextResponse.json({ items });
  } catch (error) {
    console.error('Failed to fetch contact messages:', error);
    return NextResponse.json({ error: 'Failed to fetch contact messages' }, { status: 500 });
  }
}


