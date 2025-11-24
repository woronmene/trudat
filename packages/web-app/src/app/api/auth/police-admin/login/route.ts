import { NextResponse } from 'next/server';
// import { prisma } from '@/lib/prisma';
// import bcrypt from 'bcryptjs';
// import jwt from 'jsonwebtoken';

export async function POST(request: Request) {
  // Police admin login temporarily disabled - model not in schema
  return NextResponse.json({ error: 'Not implemented' }, { status: 501 });
  
  // try {
  //   const { email, password } = await request.json();
  //   if (!email || !password) {
  //     return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
  //   }
  //   const policeAdmin = await prisma.policeAdmin.findUnique({ where: { email } });
  //   if (!policeAdmin) {
  //     return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  //   }
  //   const isValid = await bcrypt.compare(password, policeAdmin.password);
  //   if (!isValid) {
  //     return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  //   }
  //   const token = jwt.sign({ id: policeAdmin.id, email: policeAdmin.email }, process.env.JWT_SECRET!, { expiresIn: '1d' });
  //   return NextResponse.json({ token });
  // } catch (error) {
  //   console.error('Police admin login error:', error);
  //   return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  // }
} 