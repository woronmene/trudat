import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BANNER_BUCKET = process.env.BANNER_S3_BUCKET || 'trudat-banner-ads';
const BANNER_FOLDER = 'banners';

export interface BannerUploadResult {
  s3Key: string;
  s3Url: string;
  cdnUrl?: string;
}

/**
 * Upload banner image to S3
 */
export async function uploadBannerToS3(
  file: Buffer,
  fileName: string,
  contentType: string
): Promise<BannerUploadResult> {
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const s3Key = `${BANNER_FOLDER}/${timestamp}-${sanitizedFileName}`;

  const uploadCommand = new PutObjectCommand({
    Bucket: BANNER_BUCKET,
    Key: s3Key,
    Body: file,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000', // 1 year cache
    ACL: 'public-read',
    Metadata: {
      'uploaded-by': 'trudat-banner-system',
      'original-filename': fileName,
    },
  });

  await s3Client.send(uploadCommand);

  const s3Url = `https://${BANNER_BUCKET}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${s3Key}`;
  
  // If using CloudFront CDN
  const cdnUrl = process.env.BANNER_CDN_URL 
    ? `${process.env.BANNER_CDN_URL}/${s3Key}`
    : undefined;

  return {
    s3Key,
    s3Url,
    cdnUrl,
  };
}

/**
 * Delete banner image from S3
 */
export async function deleteBannerFromS3(s3Key: string): Promise<void> {
  const deleteCommand = new DeleteObjectCommand({
    Bucket: BANNER_BUCKET,
    Key: s3Key,
  });

  await s3Client.send(deleteCommand);
}

/**
 * Generate presigned URL for banner upload (for client-side uploads)
 */
export async function generateBannerUploadUrl(
  fileName: string,
  contentType: string
): Promise<{ uploadUrl: string; s3Key: string }> {
  const timestamp = Date.now();
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const s3Key = `${BANNER_FOLDER}/${timestamp}-${sanitizedFileName}`;

  const uploadCommand = new PutObjectCommand({
    Bucket: BANNER_BUCKET,
    Key: s3Key,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000',
    ACL: 'public-read',
    Metadata: {
      'uploaded-by': 'trudat-banner-system',
      'original-filename': fileName,
    },
  });

  const uploadUrl = await getSignedUrl(s3Client, uploadCommand, { expiresIn: 3600 }); // 1 hour

  return {
    uploadUrl,
    s3Key,
  };
}

/**
 * Get the appropriate URL for a banner image (S3 or CDN)
 */
export function getBannerImageUrl(imageUrl: string, s3Key?: string): string {
  // If it's already a full URL, return as is
  if (imageUrl.startsWith('http')) {
    return imageUrl;
  }

  // If we have an S3 key and CDN is configured, use CDN
  if (s3Key && process.env.BANNER_CDN_URL) {
    return `${process.env.BANNER_CDN_URL}/${s3Key}`;
  }

  // If we have an S3 key, construct S3 URL
  if (s3Key) {
    return `https://${BANNER_BUCKET}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${s3Key}`;
  }

  // Fallback to local path
  return imageUrl;
}

/**
 * Validate banner image file
 */
export function validateBannerImage(file: File): { valid: boolean; error?: string } {
  const maxSize = 2 * 1024 * 1024; // 2MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const requiredDimensions = { width: 728, height: 90 };

  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 2MB' };
  }

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, and WebP files are allowed' };
  }

  return { valid: true };
}

/**
 * Optimize banner image for web delivery
 */
export async function optimizeBannerImage(file: File): Promise<Buffer> {
  // In a real implementation, you might use Sharp or similar library
  // to resize, compress, and optimize the image
  // For now, we'll return the file as-is
  return Buffer.from(await file.arrayBuffer());
}
