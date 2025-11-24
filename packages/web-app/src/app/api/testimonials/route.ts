import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

interface Testimonial {
  id: string;
  username: string;
  text: string;
  originalText?: string;
  language?: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  userId?: string;
  aiAnalysis?: {
    sentiment: string;
    topics: string[];
    suggestions: string[];
  };
}

// Initial testimonials to seed the database
const initialTestimonials = [
  {
    username: 'Sarah Johnson',
    text: 'As a community organizer, TruDat has revolutionized how we gather and analyze public opinion. The real-time results help us make informed decisions quickly.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['community engagement', 'decision making'],
      suggestions: ['Consider adding specific examples of decisions made']
    }
  },
  {
    username: 'Michael Chen',
    text: 'The location-based filtering feature is exactly what we needed for our city-wide survey. We can now understand neighborhood-specific concerns.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['data analysis', 'urban planning'],
      suggestions: ['Consider adding specific neighborhood examples']
    }
  },
  {
    username: 'Emma Rodriguez',
    text: 'Our university research team uses TruDat for collecting student feedback. The anonymity feature encourages honest responses.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['education', 'research'],
      suggestions: ['Consider adding specific research outcomes']
    }
  },
  {
    username: 'David Kim',
    text: 'The mobile app integration makes it so easy for our event attendees to provide feedback. Response rates have increased significantly.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['event planning', 'user engagement'],
      suggestions: ['Consider adding specific response rate numbers']
    }
  },
  {
    username: 'Lisa Patel',
    text: 'As a healthcare administrator, I appreciate how TruDat helps us collect patient feedback while maintaining privacy standards.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['healthcare', 'data privacy', 'epidemiology'],
      suggestions: ['Consider adding specific privacy features used']
    }
  },
  {
    username: 'James Wilson',
    text: 'The analytics dashboard provides valuable insights for our marketing campaigns. We can now track sentiment changes over time.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['marketing', 'data analytics', 'planning'],
      suggestions: ['Consider adding specific campaign results']
    }
  },
  {
    username: 'Maria Garcia',
    text: 'Our non-profit uses TruDat to understand community needs. The multilingual support helps us reach diverse populations.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['non-profit', 'community outreach'],
      suggestions: ['Consider adding specific language features used']
    }
  },
  {
    username: 'Robert Taylor',
    text: 'The API integration with our existing systems was seamless. We can now automate our feedback collection process.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['technology', 'automation'],
      suggestions: ['Consider adding specific integration details']
    }
  },
  {
    username: 'Sophie Anderson',
    text: 'As a teacher, I use TruDat to gather student feedback on my teaching methods. The anonymous responses are invaluable.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['education', 'feedback'],
      suggestions: ['Consider adding specific teaching improvements']
    }
  },
  {
    username: 'Carlos Mendez',
    text: 'The real-time results feature helped us make quick decisions during our community meeting. Everyone felt heard.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['community engagement', 'decision making'],
      suggestions: ['Consider adding specific meeting outcomes']
    }
  },
  {
    username: 'Rachel Green',
    text: 'Our startup uses TruDat for product testing. The instant feedback helps us iterate quickly and effectively.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['product development', 'feedback'],
      suggestions: ['Consider adding specific product improvements']
    }
  },
  {
    username: 'Thomas Lee',
    text: 'The data visualization features make it easy to present findings to stakeholders. Very professional looking reports.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['data visualization', 'reporting'],
      suggestions: ['Consider adding specific visualization types used']
    }
  },
  {
    username: 'Aisha Khan',
    text: 'As a community health worker, TruDat helps us track public health concerns. The location data is particularly useful.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['healthcare', 'community health'],
      suggestions: ['Consider adding specific health concerns tracked']
    }
  },
  {
    username: 'Daniel Brown',
    text: 'The export functionality makes it easy to share results with our team. We can now make data-driven decisions faster.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['data sharing', 'decision making'],
      suggestions: ['Consider adding specific export formats used']
    }
  },
  {
    username: 'Olivia Martinez',
    text: 'Our city council uses TruDat for public consultations. The response rate has been much higher than traditional methods.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['government', 'public engagement'],
      suggestions: ['Consider adding specific consultation topics']
    }
  },
  {
    username: 'William Clark',
    text: 'The mobile-first approach makes it accessible to everyone. We\'ve seen increased participation from all age groups.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['accessibility', 'user engagement'],
      suggestions: ['Consider adding specific age group statistics']
    }
  },
  {
    username: 'Priya Sharma',
    text: 'As a researcher, I appreciate the data quality. The verification process ensures reliable results.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['research', 'data quality'],
      suggestions: ['Consider adding specific verification methods']
    }
  },
  {
    username: 'John Anderson',
    text: 'The customer support team is responsive and helpful. They helped us set up our first survey in minutes.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['customer support', 'ease of use'],
      suggestions: ['Consider adding specific support interactions']
    }
  },
  {
    username: 'Emily White',
    text: 'Our environmental group uses TruDat to track public opinion on local initiatives. The results help us focus our efforts.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['environment', 'community engagement'],
      suggestions: ['Consider adding specific environmental initiatives']
    }
  },
  {
    username: 'Marcus Johnson',
    text: 'The security features give us confidence in handling sensitive feedback. We can trust the platform with confidential data.',
    status: 'approved',
    aiAnalysis: {
      sentiment: 'positive',
      topics: ['security', 'data privacy'],
      suggestions: ['Consider adding specific security features used']
    }
  }
];

// Function to seed testimonials
async function seedTestimonials() {
  const count = await prisma.testimonial.count();
  if (count === 0) {
    await prisma.testimonial.createMany({
      data: initialTestimonials.map(t => ({
        ...t,
        aiAnalysis: t.aiAnalysis as any,
        updatedAt: new Date()
      }))
    });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 9; // Changed from 6 to 9 testimonials per page
    const start = (page - 1) * limit;

    // Seed testimonials if none exist
    await seedTestimonials();

    // Get testimonials from database with random ordering
    const [testimonials, total] = await Promise.all([
      prisma.testimonial.findMany({
        where: {
          status: 'approved'
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip: start,
        take: limit
      }),
      prisma.testimonial.count({
        where: {
          status: 'approved'
        }
      })
    ]);

    return NextResponse.json({
      testimonials,
      pagination: {
        currentPage: page,
        totalItems: total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    return NextResponse.json(
      { error: 'Failed to fetch testimonials' },
      { status: 500 }
    );
  }
}

// Helper function to detect language
async function detectLanguage(text: string): Promise<string> {
  try {
    // This is a placeholder for actual language detection
    // In production, you would use a language detection service
    return 'en';
  } catch (error) {
    console.error('Error detecting language:', error);
    return 'en';
  }
}

// Helper function to translate text
async function translateText(text: string, targetLang: string = 'en'): Promise<string> {
  try {
    // This is a placeholder for actual translation
    // In production, you would use a translation service
    return text;
  } catch (error) {
    console.error('Error translating text:', error);
    return text;
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    
    // Detect language of the testimonial
    const detectedLanguage = await detectLanguage(body.text);
    
    // If the testimonial is not in English, translate it
    let translatedText = body.text;
    if (detectedLanguage !== 'en') {
      translatedText = await translateText(body.text);
    }
    
    // Call AI service to analyze the testimonial
    const aiAnalysis = await analyzeTestimonial(translatedText);
    
    const testimonial = await prisma.testimonial.create({
      data: {
        username: body.username,
        text: translatedText,
        originalText: detectedLanguage !== 'en' ? body.text : undefined,
        language: detectedLanguage,
        status: 'pending',
        userId: session.user.id,
        aiAnalysis: aiAnalysis as any
      }
    });

    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    console.error('Error creating testimonial:', error);
    return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const body = await request.json();
    
    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: body
    });

    return NextResponse.json(testimonial);
  } catch (error) {
    console.error('Error updating testimonial:', error);
    return NextResponse.json({ error: 'Failed to update testimonial' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }
    
    await prisma.testimonial.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting testimonial:', error);
    return NextResponse.json({ error: 'Failed to delete testimonial' }, { status: 400 });
  }
}

// Helper function to analyze testimonials using AI
async function analyzeTestimonial(text: string) {
  try {
    // This is a placeholder for actual AI integration
    // In production, you would call your AI service here
    return {
      sentiment: 'positive',
      topics: ['general feedback'],
      suggestions: ['Consider adding more specific details']
    };
  } catch (error) {
    console.error('Error analyzing testimonial:', error);
    return null;
  }
} 