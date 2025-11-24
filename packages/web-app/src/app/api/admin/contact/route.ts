import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getMongoDb } from '@/lib/mongo';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body ?? {};

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const createdAt = new Date();
    const record = {
      id: randomUUID(),
      name,
      email,
      subject: subject ?? '',
      message,
      status: 'new',
      createdAt,
      updatedAt: createdAt
    };

    const databaseType = process.env.DATABASE_TYPE || 'mongodb';

    if (databaseType === 'dynamodb') {
      try {
        const AWS = await import('aws-sdk').catch(() => null);
        if (!AWS) throw new Error('aws-sdk not available');
        const dynamo = new AWS.DynamoDB.DocumentClient({
          region: process.env.AWS_REGION || 'us-east-1',
          endpoint: process.env.DYNAMODB_ENDPOINT || undefined,
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
        } as any);

        const TableName = process.env.CONTACT_MESSAGES_TABLE || 'ContactMessages';
        await dynamo.put({
          TableName,
          Item: {
            ...record,
            createdAt: createdAt.toISOString(),
            updatedAt: createdAt.toISOString()
          }
        }).promise();
      } catch (e) {
        console.error('Failed to write contact message to DynamoDB:', e);
        return NextResponse.json({ error: 'Failed to save message' }, { status: 500 });
      }
    } else {
      try {
        const db = await getMongoDb();
        const col = db.collection('contactMessages');
        await col.insertOne(record);
      } catch (e) {
        console.error('Failed to write contact message to MongoDB:', e);
        return NextResponse.json({ error: 'Failed to save message' }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Contact form submission failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}


