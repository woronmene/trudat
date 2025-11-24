import { NextResponse } from 'next/server';

// In a real application, you would use a database
// This is just a simple in-memory store for demonstration
const users: Record<string, any> = {};

export async function POST(request: Request) {
  try {
    const { username, dateOfBirth, phoneNumber, gender, locationConsent } = await request.json();

    // Validate required fields
    if (!username || !dateOfBirth || !phoneNumber || !gender || locationConsent === undefined) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate phone number format (international format)
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return NextResponse.json(
        { error: 'Please enter a valid international phone number (e.g., +1234567890)' },
        { status: 400 }
      );
    }

    // Validate date of birth
    const dob = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    
    if (age < 13) {
      return NextResponse.json(
        { error: 'You must be at least 13 years old to register' },
        { status: 400 }
      );
    }

    // Check if username or phone number already exists
    if (Object.values(users).some(user => user.username === username)) {
      return NextResponse.json(
        { error: 'Username already taken' },
        { status: 400 }
      );
    }

    if (Object.values(users).some(user => user.phoneNumber === phoneNumber)) {
      return NextResponse.json(
        { error: 'Phone number already registered' },
        { status: 400 }
      );
    }

    // Create user
    const userId = `user_${Date.now()}`;
    users[userId] = {
      id: userId,
      username,
      dateOfBirth,
      phoneNumber,
      gender,
      locationConsent,
      createdAt: new Date().toISOString()
    };

    // In a real application, you would:
    // 1. Hash sensitive data
    // 2. Store in a database
    // 3. Generate a session token
    // 4. Send verification email/SMS

    return NextResponse.json({ 
      success: true,
      message: 'Registration successful',
      userId
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
} 