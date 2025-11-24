import { NextResponse } from 'next/server';
import { TranslateClient, TranslateTextCommand } from '@aws-sdk/client-translate';

export async function POST(request: Request) {
  try {
    const { text, sourceLanguage, targetLanguage } = await request.json();
    if (!text || !targetLanguage) {
      return NextResponse.json({ error: 'text and targetLanguage are required' }, { status: 400 });
    }

    const region = process.env.AWS_REGION as string;
    if (!region || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
      return NextResponse.json({ error: 'AWS Translate not configured' }, { status: 500 });
    }

    const client = new TranslateClient({ region });
    const cmd = new TranslateTextCommand({
      Text: text,
      SourceLanguageCode: sourceLanguage || 'auto',
      TargetLanguageCode: targetLanguage,
    });
    const res = await client.send(cmd);

    return NextResponse.json({ translatedText: res.TranslatedText });
  } catch (error) {
    console.error('Translate error:', error);
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
  }
}
