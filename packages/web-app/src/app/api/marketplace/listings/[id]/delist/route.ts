import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ListingStatus } from '@prisma/client';

// POST /api/marketplace/listings/[id]/delist - Delist a marketplace listing
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const listingId = params.id;

    // Validate ObjectId format for Mongo to avoid Prisma errors
    if (!listingId || !/^[a-fA-F0-9]{24}$/.test(listingId)) {
      return NextResponse.json(
        { error: 'Invalid listing id' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Find the listing
    const listing = await prisma.pollListing.findUnique({
      where: { id: listingId },
      include: {
        bids: true
      }
    });

    if (!listing) {
      return NextResponse.json(
        { error: 'Listing not found' },
        { status: 404 }
      );
    }

    // Check if user owns the listing
    if (listing.sellerId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only delist your own listings' },
        { status: 403 }
      );
    }

    // Check if listing is already delisted or sold
    if (listing.status === 'delisted' || listing.status === 'sold') {
      return NextResponse.json(
        { error: 'Listing is already delisted or sold' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Update listing status to delisted
    await prisma.pollListing.update({
      where: { id: listingId },
      data: { status: ListingStatus.delisted }
    });

    // If there were active bids, we could optionally notify bidders
    // For now, we'll just mark the listing as delisted

    return NextResponse.json({ 
      success: true, 
      message: 'Listing delisted successfully' 
    }, { headers: { 'Cache-Control': 'no-store' } });

  } catch (error) {
    console.error('Error delisting marketplace listing:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
