import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import type { Prisma, Gender } from '@prisma/client';
import sharp from 'sharp';
// import { uploadToS3, deleteFromS3 } from '@/lib/s3';
import { writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { ObjectId } from 'bson';

interface ProfileUpdateData {
  username: string;
  email: string;
  phoneNumber: string;
  ethnicity?: string;
  dateOfBirth?: string;
  gender: Gender;
  location?: string;
  categories?: string[];
  age?: string;
  firstName?: string;
  lastName?: string;
  phoneVerified?: boolean;
  threeXThreeStarPlay?: string;
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        emailVerified: true,
        phoneVerified: true,
        userLevel: true,
        image: true,
        ethnicity: true,
        gender: true,
        dateOfBirth: true,
        preferredCategories: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Return all user fields for display
    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
      phoneNumber: user.phoneNumber,
      emailVerified: !!user.emailVerified,
      phoneVerified: !!user.phoneVerified,
      emailVerifiedAt: user.emailVerified,
      phoneVerifiedAt: user.phoneVerified,
      userLevel: user.userLevel,
      image: user.image,
      firstName: user.firstName,
      lastName: user.lastName,
      ethnicity: user.ethnicity,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth,
      preferredCategories: user.preferredCategories || [],
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };



    return NextResponse.json({
      success: true,
      user: userResponse
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if the request is multipart/form-data (image upload) or JSON
    const contentType = request.headers.get('content-type') || '';
    
    let firstName, lastName, phoneNumber, imageFile, ethnicity, gender, dateOfBirth, preferredCategories;
    
    if (contentType.includes('multipart/form-data')) {
      // Handle image upload
      const formData = await request.formData();
      firstName = formData.get('firstName') as string;
      lastName = formData.get('lastName') as string;
      phoneNumber = formData.get('phoneNumber') as string;
      ethnicity = formData.get('ethnicity') as string;
      gender = formData.get('gender') as string;
      dateOfBirth = formData.get('dateOfBirth') as string;
      preferredCategories = formData.get('preferredCategories') ? JSON.parse(formData.get('preferredCategories') as string) : undefined;
      imageFile = formData.get('image') as File;
    } else {
      // Handle JSON data
      const body = await request.json();
      firstName = body.firstName;
      lastName = body.lastName;
      phoneNumber = body.phoneNumber;
      ethnicity = body.ethnicity;
      gender = body.gender;
      dateOfBirth = body.dateOfBirth;
      preferredCategories = body.preferredCategories;
    }

    // Get current user to check what fields are already filled
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        emailVerified: true,
        phoneVerified: true,
        phoneNumber: true,
        username: true,
        email: true,
        image: true,
        firstName: true,
        lastName: true,
        ethnicity: true,
        gender: true,
        dateOfBirth: true
      }
    });

    if (!currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if phone number is being changed and if current phone is verified
    if (phoneNumber && phoneNumber !== currentUser.phoneNumber) {
      if (currentUser.phoneVerified) {
        return NextResponse.json(
          { error: 'Phone number cannot be changed once verified. Contact support for re-verification.' },
          { status: 400 }
        );
      }

      // Check if new phone number is already taken
      const existingUser = await prisma.user.findFirst({
        where: {
          phoneNumber,
          id: { not: session.user.id }
        }
      });

      if (existingUser) {
        return NextResponse.json(
          { error: 'Phone number already registered by another user' },
          { status: 400 }
        );
      }
    }

    // Handle image upload
    let imageUrl = currentUser.image;
    if (imageFile) {
      try {
        // Validate file type
        if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(imageFile.type)) {
          return NextResponse.json(
            { error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' },
            { status: 400 }
          );
        }

        // Validate file size (5MB limit)
        if (imageFile.size > 5 * 1024 * 1024) {
          return NextResponse.json(
            { error: 'File size too large. Maximum size is 5MB.' },
            { status: 400 }
          );
        }

        // Convert image to buffer
        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Process image with sharp (resize and optimize)
        const processedImage = await sharp(buffer)
          .resize(400, 400, { fit: 'cover', position: 'center' })
          .jpeg({ quality: 80 })
          .toBuffer();

        // Generate unique filename
        const timestamp = Date.now();
        const filename = `profile-${session.user.id}-${timestamp}.jpg`;
        
        // Create uploads directory if it doesn't exist
        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'profiles');
        await mkdir(uploadsDir, { recursive: true });

        // Save the image
        const imagePath = join(uploadsDir, filename);
        await writeFile(imagePath, processedImage);
        
        // Set the image URL
        imageUrl = `/uploads/profiles/${filename}`;
      } catch (error) {
        console.error('Error processing image:', error);
        return NextResponse.json(
          { error: 'Failed to process image' },
          { status: 500 }
        );
      }
    }

    // Prepare update data - only allow updates for unfilled immutable fields or changeable fields
    const updateData: any = {};
    
    // Only allow firstName update if it's not already filled
    if (firstName !== undefined && !currentUser.firstName) {
      updateData.firstName = firstName;
    }
    
    // Only allow lastName update if it's not already filled
    if (lastName !== undefined && !currentUser.lastName) {
      updateData.lastName = lastName;
    }
    
    // Only allow phone number update if not verified
    if (phoneNumber && !currentUser.phoneVerified) {
      updateData.phoneNumber = phoneNumber;
      // Reset phone verification when phone number changes
      updateData.phoneVerified = null;
    }

    // Only allow ethnicity update if it's not already filled
    if (ethnicity !== undefined && !currentUser.ethnicity) {
      updateData.ethnicity = ethnicity;
    }

    // Only allow gender update if it's not already filled
    if (gender !== undefined && !currentUser.gender) {
      updateData.gender = gender;
    }

    // Only allow dateOfBirth update if it's not already filled
    if (dateOfBirth !== undefined && !currentUser.dateOfBirth) {
      // Validate the date string before creating Date object
      const parsedDate = new Date(dateOfBirth);
      if (isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { error: 'Invalid date format for date of birth' },
          { status: 400 }
        );
      }
      updateData.dateOfBirth = parsedDate;
    }

    // Always allow image update
    if (imageUrl !== undefined) {
      updateData.image = imageUrl;
    }

    if (preferredCategories !== undefined) {
      // Accept any string IDs (ObjectId or cuid) and persist only those that exist
      const incomingIds: string[] = Array.isArray(preferredCategories)
        ? preferredCategories.filter((id: any) => typeof id === 'string' && id.trim().length > 0)
        : [];

      if (incomingIds.length > 0) {
        const existing = await prisma.category.findMany({
          where: { id: { in: incomingIds } },
          select: { id: true }
        });
        updateData.preferredCategories = existing.map(c => c.id);
      } else {
        updateData.preferredCategories = [];
      }
    }

    // Update user profile
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        emailVerified: true,
        phoneVerified: true,
        userLevel: true,
        image: true,
        ethnicity: true,
        gender: true,
        dateOfBirth: true,
        preferredCategories: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        ...updatedUser,
        preferredCategories: updatedUser.preferredCategories || []
      }
    });

  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 