import prisma from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export class CategoryService {
  /**
   * Create a new category if it doesn't exist
   */
  static async createCategory(name: string, description?: string) {
    return prisma.category.upsert({
      where: { name },
      update: {},
      create: {
        name,
        description
      }
    });
  }

  /**
   * Suggest categories based on poll title and description
   */
  static async suggestCategories(pollTitle: string, pollDescription?: string): Promise<string[]> {
    // Get all existing categories
    const existingCategories = await prisma.category.findMany({
      select: { name: true }
    });

    const categoryNames = existingCategories.map(cat => cat.name.toLowerCase());
    const text = `${pollTitle} ${pollDescription || ''}`.toLowerCase();
    
    // Find matching categories
    const matches = categoryNames.filter(category => 
      text.includes(category)
    );

    // If no matches found, create a new category based on the poll title
    if (matches.length === 0) {
      // Extract potential category from title (first few words)
      const potentialCategory = pollTitle
        .split(' ')
        .slice(0, 2)
        .join(' ')
        .trim();

      if (potentialCategory) {
        await this.createCategory(potentialCategory);
        matches.push(potentialCategory);
      }
    }

    return matches;
  }

  /**
   * Get trending categories based on activity
   */
  static async getTrendingCategories(limit: number = 5) {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            primaryPolls: true,
            polls: true,
            preferredByUsers: true
          }
        }
      }
    });

    // Calculate activity score for each category
    const categoriesWithScore = categories.map(category => ({
      name: category.name,
      score: (category._count.primaryPolls * 2) + 
             category._count.polls +
             (category._count.preferredByUsers * 3)
    }));

    // Sort by activity score and get top categories
    return categoriesWithScore
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(cat => cat.name);
  }

  /**
   * Get categories for a specific poll
   */
  static async getPollCategories(pollNumber: string) {
    const poll = await prisma.poll.findUnique({
      where: { pollNumber },
      include: {
        categories: true
      }
    });

    return poll?.categories || [];
  }

  /**
   * Get user's preferred categories
   */
  static async getUserCategories(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        preferredCategories: {
          include: {
            category: true
          }
        }
      }
    });

    return user?.preferredCategories ? user.preferredCategories.map(upc => upc.category) : [];
  }
} 