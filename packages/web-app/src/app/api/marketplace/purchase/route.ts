import { NextRequest, NextResponse } from 'next/server';
import { getSafeServerSession } from '@/lib/safe-session';
import { prisma } from '@/lib/prisma';
import { createPaymentIntent } from '@/lib/unified-payment';
import { calculatePlatformFees } from '@/lib/marketplace';

// POST /api/marketplace/purchase - Purchase a poll directly
export async function POST(request: NextRequest) {
  try {
    const session = await getSafeServerSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { listingId, paymentMethod = 'stripe', purchaseType = 'direct_purchase' } = await request.json();
    if (!listingId) {
      return NextResponse.json(
        { error: 'Listing ID is required' },
        { status: 400 }
      );
    }

    // Fetch the listing details
    const listing = await prisma.pollListing.findUnique({
      where: { id: listingId },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        }
      }
    });

    if (!listing) {
      return NextResponse.json(
        { error: 'Listing not found' },
        { status: 404 }
      );
    }

    if (listing.status !== 'active') {
      return NextResponse.json(
        { error: 'Listing is not available for purchase' },
        { status: 400 }
      );
    }

    if (listing.sellerId === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot purchase your own listing' },
        { status: 400 }
      );
    }

    // Check if user already has a pending transaction for this listing
    const existingTransaction = await prisma.marketplaceTransaction.findFirst({
      where: {
        listingId,
        buyerId: session.user.id,
        status: 'pending'
      }
    });

    if (existingTransaction) {
      return NextResponse.json(
        { error: 'You already have a pending transaction for this listing' },
        { status: 400 }
      );
    }

    // Calculate platform fees (50% default split)
    let listingPrice = 0;
    if (purchaseType === 'buy_now' && listing.listingType === 'bidding') {
      listingPrice = listing.buyNowPrice || 0;
      if (!listing.buyNowPrice) {
        return NextResponse.json(
          { error: 'Buy now price not available for this listing' },
          { status: 400 }
        );
      }
    } else if (purchaseType === 'winner_payment' && listing.listingType === 'bidding') {
      // For winner payments, get the highest bid amount
      const highestBid = await prisma.pollBid.findFirst({
        where: { 
          listingId,
          status: 'active'
        },
        orderBy: { bidAmount: 'desc' }
      });
      
      if (!highestBid) {
        return NextResponse.json(
          { error: 'No winning bid found for this listing' },
          { status: 400 }
        );
      }
      
      if (highestBid.bidderId !== session.user.id) {
        return NextResponse.json(
          { error: 'You are not the winning bidder' },
          { status: 400 }
        );
      }
      
      listingPrice = highestBid.bidAmount;
    } else if (listing.listingType === 'direct_purchase') {
      listingPrice = listing.fixedPrice || 0;
    } else {
      return NextResponse.json(
        { error: 'Invalid purchase type for this listing' },
        { status: 400 }
      );
    }
    
    const { platformFee, sellerPayout } = calculatePlatformFees(listingPrice);

    // Create marketplace transaction record
    const transaction = await prisma.marketplaceTransaction.create({
      data: {
        listingId,
        buyerId: session.user.id,
        sellerId: listing.sellerId,
        transactionAmount: listingPrice,
        platformFee,
        sellerPayout,
        status: 'pending',
        paymentMethod
      }
    });

    // If this is a buy now purchase, immediately mark the listing as sold
    if (purchaseType === 'buy_now') {
      await prisma.pollListing.update({
        where: { id: listingId },
        data: { status: 'sold' }
      });
    }

    // Create payment intent using unified payment system
    const paymentResult = await createPaymentIntent({
      userId: session.user.id,
      amount: listingPrice,
      currency: 'USD',
      type: 'marketplace_purchase',
      paymentMethod,
      metadata: {
        listingId,
        sellerId: listing.sellerId,
        platformFee,
        sellerPayout,
        transactionId: transaction.id
      }
    });

    if (!paymentResult.success) {
      // Clean up the transaction record if payment creation fails
      await prisma.marketplaceTransaction.delete({
        where: { id: transaction.id }
      });
      
      return NextResponse.json({ error: paymentResult.error }, { status: 500 });
    }

    // Update transaction with payment intent ID
    await prisma.marketplaceTransaction.update({
      where: { id: transaction.id },
      data: { paymentReference: paymentResult.paymentIntentId }
    });

    // Provide a paymentUrl for the client to redirect
    const paymentUrl = `/payments/checkout?pi=${paymentResult.paymentIntentId}`;
    return NextResponse.json({
      success: true,
      clientSecret: paymentResult.clientSecret,
      paymentIntentId: paymentResult.paymentIntentId,
      transactionId: transaction.id,
      amount: listingPrice,
      platformFee,
      sellerPayout,
      paymentUrl
    });

  } catch (error) {
    console.error('Error processing marketplace purchase:', error);
    const message = (error as any)?.message || 'Internal server error';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
} 