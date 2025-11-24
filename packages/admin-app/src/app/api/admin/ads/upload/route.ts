import { NextRequest, NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function POST(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_UPLOAD', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { fileName, fileType, fileSize } = body;

    // Validate file
    if (!fileName || !fileType) {
      await writeAudit({ adminId: admin.id, action: 'AD_UPLOAD', outcome: 'ERROR', req: request, metadata: { missingFields: 'fileName or fileType' } });
      return NextResponse.json({ error: 'Missing fileName or fileType' }, { status: 400 });
    }

    // Validate file type (only images)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(fileType)) {
      await writeAudit({ adminId: admin.id, action: 'AD_UPLOAD', outcome: 'ERROR', req: request, metadata: { invalidFileType: fileType } });
      return NextResponse.json({ error: 'Invalid file type. Only images are allowed.' }, { status: 400 });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (fileSize && fileSize > maxSize) {
      await writeAudit({ adminId: admin.id, action: 'AD_UPLOAD', outcome: 'ERROR', req: request, metadata: { fileSizeTooLarge: fileSize } });
      return NextResponse.json({ error: 'File size too large. Maximum 5MB allowed.' }, { status: 400 });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = fileName.split('.').pop();
    const uniqueFileName = `ads/${timestamp}-${randomString}.${fileExtension}`;

    // For now, return a mock presigned URL
    // In production, you would integrate with your S3 service here
    const mockPresignedUrl = {
      uploadUrl: `https://mock-s3-bucket.s3.amazonaws.com/${uniqueFileName}`,
      key: uniqueFileName,
      expiresIn: 3600 // 1 hour
    };

    await writeAudit({ adminId: admin.id, action: 'AD_UPLOAD', outcome: 'SUCCESS', req: request, metadata: { fileName, fileType, key: uniqueFileName } });
    return NextResponse.json(mockPresignedUrl);
  } catch (error) {
    console.error('Error generating upload URL:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_UPLOAD', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
