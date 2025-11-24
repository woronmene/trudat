import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber } = await params;
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        youtubeUrl: true,
        commentCount: true,
        voteCount: true,
        user: {
          select: {
            username: true,
            image: true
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
        }
      }
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    const pollUrl = `${process.env.NEXT_PUBLIC_APP_URL}/public-polls/${pollNumber}`;
    const totalVotes = poll.voteCount;
    const totalComments = poll.commentCount;

    // Calculate percentages for options
    const optionsWithPercentages = poll.options.map(option => ({
      text: option.text,
      votes: option._count.votes,
      percentage: totalVotes > 0 ? (option._count.votes / totalVotes) * 100 : 0
    }));

    // Create platform-specific share texts
    const shareTexts = {
      twitter: `🗳️ "${poll.title}"\n\n${optionsWithPercentages.slice(0, 2).map(opt => `${opt.text}: ${opt.percentage.toFixed(1)}%`).join(' | ')}\n\n${totalVotes} votes • ${totalComments} comments\n\nJoin the discussion! 👇`,
      facebook: `🗳️ Check out this poll: "${poll.title}"\n\n${optionsWithPercentages.map(opt => `• ${opt.text}: ${opt.percentage.toFixed(1)}%`).join('\n')}\n\n📊 Total votes: ${totalVotes}\n💬 Total comments: ${totalComments}\n\nJoin the discussion and share your opinion!`,
      instagram: `🗳️ "${poll.title}"\n\n${optionsWithPercentages.map(opt => `• ${opt.text}: ${opt.percentage.toFixed(1)}%`).join('\n')}\n\n📊 ${totalVotes} votes • 💬 ${totalComments} comments\n\nTap the link in bio to vote! 👆`,
      tiktok: `🗳️ "${poll.title}"\n\n${optionsWithPercentages.slice(0, 2).map(opt => `${opt.text}: ${opt.percentage.toFixed(1)}%`).join(' vs ')}\n\n${totalVotes} votes • ${totalComments} comments\n\nLink in bio to vote! 👆`,
      linkedin: `🗳️ Professional Poll: "${poll.title}"\n\n${optionsWithPercentages.map(opt => `• ${opt.text}: ${opt.percentage.toFixed(1)}%`).join('\n')}\n\n📊 Total votes: ${totalVotes}\n💬 Total comments: ${totalComments}\n\nJoin the professional discussion and share your insights!`,
      whatsapp: `🗳️ "${poll.title}"\n\n${optionsWithPercentages.map(opt => `• ${opt.text}: ${opt.percentage.toFixed(1)}%`).join('\n')}\n\n📊 ${totalVotes} votes • 💬 ${totalComments} comments\n\nJoin the discussion!`,
      email: `🗳️ Check out this poll: "${poll.title}"\n\n${optionsWithPercentages.map(opt => `• ${opt.text}: ${opt.percentage.toFixed(1)}%`).join('\n')}\n\n📊 Total votes: ${totalVotes}\n💬 Total comments: ${totalComments}\n\nJoin the discussion and share your opinion!`
    };

    // Generate social media share URLs with enhanced tracking
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTexts.twitter)}&url=${encodeURIComponent(pollUrl)}&hashtags=Trudat,Poll,Opinion`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pollUrl)}&quote=${encodeURIComponent(shareTexts.facebook)}`,
      instagram: `https://www.instagram.com/?url=${encodeURIComponent(pollUrl)}`, // Instagram doesn't support direct sharing, but we can track
      tiktok: `https://www.tiktok.com/share?url=${encodeURIComponent(pollUrl)}&text=${encodeURIComponent(shareTexts.tiktok)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pollUrl)}&summary=${encodeURIComponent(shareTexts.linkedin)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(shareTexts.whatsapp + '\n\n' + pollUrl)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(pollUrl)}&text=${encodeURIComponent(shareTexts.whatsapp)}`,
      email: `mailto:?subject=${encodeURIComponent(`Check out this poll: ${poll.title}`)}&body=${encodeURIComponent(shareTexts.email + '\n\n' + pollUrl)}`,
      copy: pollUrl
    };

    // Create rich preview metadata
    const richPreview = {
      title: poll.title,
      description: poll.description || `Join ${totalVotes} people voting on this poll. ${totalComments} comments and counting!`,
      image: poll.imageUrl || `${process.env.NEXT_PUBLIC_APP_URL}/api/og/poll/${pollNumber}`,
      url: pollUrl,
      siteName: 'TruDat',
      type: 'website'
    };

    // If user is logged in, track the share
    if (session?.user) {
      const forumPost = await prisma.forumPost.findFirst({
        where: { pollNumber: pollNumber }
      });

      if (forumPost) {
        await prisma.forumPostShare.create({
          data: {
            postId: forumPost.id,
            userId: session.user.id,
            platform: 'general'
          }
        });
      }
    }

    return NextResponse.json({
      pollId: poll.id,
      pollUrl,
      shareTexts,
      shareUrls,
      richPreview,
      poll: {
        title: poll.title,
        description: poll.description,
        creator: poll.user,
        options: optionsWithPercentages,
        totalVotes,
        totalComments,
        imageUrl: poll.imageUrl,
        youtubeUrl: poll.youtubeUrl
      },
    });
  } catch (error) {
    console.error('Error generating share data:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 