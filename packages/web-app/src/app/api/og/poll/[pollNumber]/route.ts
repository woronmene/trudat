import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const pollNumber = await Promise.resolve(await params.pollNumber);
    
    if (!pollNumber) {
      return new NextResponse('Poll number is required', { status: 400 });
    }

    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        user: {
          select: {
            username: true
          }
        },
        options: {
          select: {
            text: true,
            _count: {
              select: {
                votes: true
              }
            }
          }
        },
        _count: {
          select: {
            votes: true,
            comments: true
          }
        }
      }
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Create SVG for Open Graph image
    const svg = `
      <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#1A1A1A;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#2D2D2D;stop-opacity:1" />
          </linearGradient>
        </defs>
        
        <!-- Background -->
        <rect width="1200" height="630" fill="url(#bg)"/>
        
        <!-- Logo/Title -->
        <text x="60" y="80" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="#9BB3BF">
          TruDat Poll
        </text>
        
        <!-- Poll Title -->
        <text x="60" y="140" font-family="Arial, sans-serif" font-size="32" font-weight="bold" fill="white" width="1080">
          ${poll.title.length > 60 ? poll.title.substring(0, 60) + '...' : poll.title}
        </text>
        
        <!-- Poll Description -->
        ${poll.description ? `
        <text x="60" y="180" font-family="Arial, sans-serif" font-size="20" fill="#CCCCCC" width="1080">
          ${poll.description.length > 80 ? poll.description.substring(0, 80) + '...' : poll.description}
        </text>
        ` : ''}
        
        <!-- Stats -->
        <text x="60" y="240" font-family="Arial, sans-serif" font-size="24" fill="#9BB3BF">
          🗳️ ${poll._count.votes} votes • 💬 ${poll._count.comments} comments
        </text>
        
        <!-- Top Options -->
        ${poll.options.slice(0, 3).map((option, index) => {
          const percentage = poll._count.votes > 0 ? (option._count.votes / poll._count.votes * 100).toFixed(1) : 0;
          return `
          <text x="60" y="${300 + index * 40}" font-family="Arial, sans-serif" font-size="18" fill="white">
            • ${option.text.length > 40 ? option.text.substring(0, 40) + '...' : option.text} (${percentage}%)
          </text>
          `;
        }).join('')}
        
        <!-- Creator -->
        <text x="60" y="450" font-family="Arial, sans-serif" font-size="16" fill="#9BB3BF">
          Created by ${poll.isAnonymous ? 'Anonymous' : poll.user?.username || 'Unknown'}
        </text>
        
        <!-- Call to Action -->
        <text x="60" y="580" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#9BB3BF">
          Vote now at trudat.com
        </text>
        
        <!-- Decorative elements -->
        <circle cx="1100" cy="100" r="80" fill="none" stroke="#9BB3BF" stroke-width="3" opacity="0.3"/>
        <circle cx="1150" cy="150" r="40" fill="none" stroke="#9BB3BF" stroke-width="2" opacity="0.2"/>
      </svg>
    `;

    // Convert SVG to PNG (you might want to use a proper image generation library)
    // For now, return SVG as image/svg+xml
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });

  } catch (error) {
    console.error('Error generating OG image:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 