import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// DELETE /api/marketplace/listings/[id] - Delete a marketplace listing
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const listingId = params.id;

    // Find the listing and verify ownership
    const listing = await prisma.pollListing.findUnique({
      where: { id: listingId },
      include: {
        _count: { select: { bids: true } }
      }
    });

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    // Verify ownership
    if (listing.sellerId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized to delete this listing' }, { status: 403 });
    }

    // Check if there are any bids (total bid count must be 0)
    if (listing._count.bids > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete listing with existing bids. Total bid count must be 0.' 
      }, { status: 400 });
    }

    // Delete the listing
    await prisma.pollListing.delete({
      where: { id: listingId }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Listing deleted successfully' 
    });

  } catch (error) {
    console.error('Error deleting marketplace listing:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}