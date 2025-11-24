import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get('lang');

  if (!lang) {
    return NextResponse.json({ error: 'Language code is required' }, { status: 400 });
  }

  try {
    const translations = await prisma.translation.findMany({
      where: {
        values: {
          some: {
            languageCode: lang,
          },
        },
      },
      include: {
        values: {
          where: {
            languageCode: lang,
          },
        },
      },
    });

    const formattedTranslations = translations.map(translation => ({
      key: translation.key,
      value: translation.values[0]?.value || translation.key,
    }));

    return NextResponse.json(formattedTranslations);
  } catch (error) {
    console.error('Error fetching translations:', error);
    return NextResponse.json({ error: 'Failed to fetch translations' }, { status: 500 });
  }
} 