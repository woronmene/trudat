import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Helper function to check if user is admin
async function isAdmin(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      userLevel: true
    }
  });
  return user?.userLevel === 'platinum';
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    if (!await isAdmin(session.user.id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: sourceCategoryId } = await params;
    const { targetCategoryId } = await request.json();

    if (!targetCategoryId) {
      return NextResponse.json({ error: 'Target category ID is required' }, { status: 400 });
    }

    if (sourceCategoryId === targetCategoryId) {
      return NextResponse.json({ error: 'Cannot merge a category with itself' }, { status: 400 });
    }

    // Get both categories
    const [sourceCategory, targetCategory] = await Promise.all([
      prisma.category.findUnique({
        where: { id: sourceCategoryId }
      }),
      prisma.category.findUnique({
        where: { id: targetCategoryId }
      })
    ]);

    if (!sourceCategory || !targetCategory) {
      return NextResponse.json({ error: 'One or both categories not found' }, { status: 404 });
    }

    // Start a transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Note: Polls don't have a direct category relationship in this schema
      // If you need to update polls when categories are merged, you'll need to add a categoryId field to the Poll model
      
      // Delete the source category
      await tx.category.delete({
        where: { id: sourceCategoryId }
      });

      return targetCategory;
    });

    // Create notification for category creator (not implemented, no createdBy field)
    // if (sourceCategory.createdBy) {
    //   await prisma.notification.create({
    //     data: {
    //       type: 'CATEGORY_MERGED',
    //       message: `Your category "${sourceCategory.name}" has been merged into "${targetCategory.name}"`,
    //       userId: sourceCategory.createdBy.id
    //     }
    //   });
    // }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error merging categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 