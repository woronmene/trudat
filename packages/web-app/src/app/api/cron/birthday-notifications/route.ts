import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { translations } from '@/lib/i18n/translations';

export async function POST(request: Request) {
  try {
    // Verify the request is from our cron service
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET_KEY}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Get today's date
    const today = new Date();
    const todayMonth = today.getMonth() + 1; // getMonth() returns 0-11, we need 1-12
    const todayDay = today.getDate();

    // Find users whose birthday is today
    const usersWithBirthday = await prisma.user.findMany({
      where: {
        dateOfBirth: {
          not: null
        },
        // Check if month and day match today
        AND: [
          {
            dateOfBirth: {
              gte: new Date(today.getFullYear(), todayMonth - 1, todayDay)
            }
          },
          {
            dateOfBirth: {
              lt: new Date(today.getFullYear(), todayMonth - 1, todayDay + 1)
            }
          }
        ]
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        language: true,
        dateOfBirth: true
      }
    });
    let notificationsCreated = 0;
    let errors = 0;

    // Create birthday notifications for each user
    for (const user of usersWithBirthday) {
      try {
        const userName = user.name || user.username || 'Friend';
        const userLanguage = user.language || 'English';
        
        // Get translated birthday messages
        const birthdayTitle = translations['notifications.birthday.title'][userLanguage as keyof typeof translations['notifications.birthday.title']]?.value || 'Happy Birthday!';
        const birthdayMessage = translations['notifications.birthday.message'][userLanguage as keyof typeof translations['notifications.birthday.message']]?.value || 'Happy Birthday {userName}!';
        const birthdaySignature = translations['notifications.birthday.signature'][userLanguage as keyof typeof translations['notifications.birthday.signature']]?.value || 'TruDat';
        
        // Replace {userName} placeholder in message
        const personalizedMessage = birthdayMessage.replace('{userName}', userName);
        
        // Create notification record
        await prisma.notification.create({
          data: {
            userId: user.id,
            type: 'birthday',
            title: birthdayTitle,
            message: `${personalizedMessage}\n\n${birthdaySignature}`,
            isRead: false,
            metadata: {
              birthday: true,
              userName: userName,
              date: today.toISOString(),
              language: userLanguage
            }
          }
        });

        notificationsCreated++;
      } catch (error) {
        errors++;
        console.error(`❌ Error creating birthday notification for ${user.email}:`, error);
      }
    }
    return NextResponse.json({
      success: true,
      message: 'Birthday notifications completed successfully',
      notificationsCreated,
      errors,
      timestamp: today.toISOString()
    });

  } catch (error) {
    console.error('Error in birthday notifications cron job:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
