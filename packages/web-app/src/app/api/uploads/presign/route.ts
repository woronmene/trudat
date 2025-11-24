import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    const contentType = searchParams.get('contentType') || 'image/jpeg';

    if (!key) {
      return NextResponse.json({ error: 'key is required' }, { status: 400 });
    }

    const region = process.env.AWS_REGION as string;
    const bucket = process.env.S3_BUCKET as string;
    if (!region || !bucket || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
      return NextResponse.json({ error: 'S3 not configured' }, { status: 500 });
    }

    const s3 = new S3Client({ region });

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      ACL: 'public-read'
    } as any);

    const url = await getSignedUrl(s3, command, { expiresIn: 60 });

    const publicUrl = `https://${bucket}.s3.${region}.amazonaws.com/${encodeURIComponent(key)}`;

    return NextResponse.json({ url, publicUrl, bucket, key, contentType });
  } catch (error) {
    console.error('Error creating S3 presign:', error);
    return NextResponse.json({ error: 'Failed to create presigned URL' }, { status: 500 });
  }
}
