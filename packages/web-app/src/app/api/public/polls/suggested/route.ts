import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

interface CategoryGroup {
  category: string;
  polls: any[];
}

// Helper to check if a string is a valid MongoDB ObjectId
const isValidObjectId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const excludePollId = searchParams.get('excludePollId');
    const tab = searchParams.get('tab') || 'All';
    const currentPollId = searchParams.get('currentPollId');
    const limit = parseInt(searchParams.get('limit') || '20');

    // Fetching suggested polls

    // Get user session and their preferred categories
    const session = await getServerSession(authOptions);
    let userPreferredCategories: string[] = [];

    if (session?.user?.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { preferredCategories: true }
      });
      userPreferredCategories = user?.preferredCategories || [];
    }

    // Build the where clause
    const where: Prisma.PollWhereInput = {
      status: 'live',
      visibility: 'public',
    };

    if (excludePollId && isValidObjectId(excludePollId)) {
      where.id = { not: excludePollId };
    }

    // If user has preferred categories, filter polls by those categories
    if (userPreferredCategories.length > 0 && tab === 'For You') {
      // Match via related Category.id to support both cuid and ObjectId-backed relations
      where.categories = {
        some: {
          category: {
            id: { in: userPreferredCategories }
          }
        }
      };
    }

    // Handle different tabs for sorting
    let orderBy: Prisma.PollOrderByWithRelationInput = { createdAt: 'desc' };
    
    if (tab === 'Trending') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      where.createdAt = { gte: sevenDaysAgo };
      // Trending can be a mix of recent and popular
      orderBy = {
        voteCount: 'desc',
      };
    } else if (tab === 'Popular') {
      orderBy = { voteCount: 'desc' };
    } else if (tab === 'Quality') {
      orderBy = { qualityScore: 'desc' };
    }

    // where & orderBy prepared

    // Get suggested polls
    const suggestedPolls = await prisma.poll.findMany({
      where,
      select: {
        id: true,
        secureHash: true,
        title: true,
        description: true,
        createdAt: true,
        isAnonymous: true,
        qualityScore: true,
        commentCount: true,
        voteCount: true,
        status: true,
        user: {
          select: {
            username: true,
            userLevel: true,
          }
        },
        options: {
          select: {
            id: true,
            text: true,
          }
        },
        categories: {
          select: {
            category: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy,
      take: limit
    });
    
    // Transform the data to match expected format
    const transformedPolls = suggestedPolls.map(poll => ({
      id: poll.id,
      secureHash: poll.secureHash,
      title: poll.title,
      description: poll.description,
      createdAt: poll.createdAt,
      isAnonymous: poll.isAnonymous,
      qualityScore: poll.qualityScore,
      commentCount: poll.commentCount,
      voteCount: poll.voteCount,
      status: poll.status,
      user: poll.user 
        ? { username: poll.user.username, userLevel: poll.user.userLevel }
        : { username: 'Anonymous', userLevel: 'bronze' },
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        votes: 0 // This would require another query to get votes per option
      }))
    }));

    const categoryGroup: CategoryGroup = {
      category: tab,
      polls: transformedPolls
    };

    return NextResponse.json([categoryGroup]);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // Handle specific prisma errors
      if (error.code === 'P2023') { // Invalid ObjectId
        return NextResponse.json(
          { error: `Invalid poll ID format provided.` },
          { status: 400 }
        );
      }
    }
    console.error('Error fetching suggested polls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch suggested polls' },
      { status: 500 }
    );
  }
}
