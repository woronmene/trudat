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

    const { id: categoryId } = await params;

    // Get category info (no createdBy relation)
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    // Check if category is in use
    // Note: Since Category model doesn't have direct relations to polls or userPreferredCategories,
    // we can't check usage counts. The category can be deleted without these checks.
    // If you need to check usage, you'll need to add the appropriate relations to the schema.
    
    // Delete the category
    await prisma.category.delete({
      where: { id: categoryId }
    });

    // No notification for creator (no createdBy field)
    // if (category.createdBy) {
    //   await prisma.notification.create({
    //     data: {
    //       type: 'CATEGORY_REJECTED',
    //       message: `Your category "${category.name}" has been rejected by an admin`,
    //       userId: category.createdBy.id
    //     }
    //   });
    // }

    return NextResponse.json({ message: 'Category rejected and deleted' });
  } catch (error) {
    console.error('Error rejecting category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 