// Middleware for police admin authentication
// (Restored from previous version)

import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

export async function policeAdminAuth(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    // Attach police admin info to request if needed
    // req.policeAdmin = decoded; // Not possible in Next.js API routes, but you can pass it along manually
    return null; // null means no error
  } catch (error) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}

// ... existing code ... 