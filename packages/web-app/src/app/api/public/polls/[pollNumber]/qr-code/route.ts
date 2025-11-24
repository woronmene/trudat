import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import QRCode from 'qrcode';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: {
        secureHash: await params.pollNumber,
        visibility: 'PUBLIC',
        status: 'ACTIVE',
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Generate the poll URL
    const pollUrl = `${process.env.NEXT_PUBLIC_APP_URL}/public-polls/${await params.pollNumber}`;

    // Generate QR code
    const qrCodeDataUrl = await QRCode.toDataURL(pollUrl, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 400,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    });

    // Return the QR code as a data URL
    return NextResponse.json({
      pollId: poll.id,
      pollUrl,
      qrCode: qrCodeDataUrl,
    });
  } catch (error) {
    console.error('Error generating QR code:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 