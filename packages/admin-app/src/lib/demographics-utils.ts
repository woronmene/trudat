import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface UserDemographics {
  gender?: string;
  dateOfBirth?: Date;
  age?: number;
}

export function calculateAgeGroup(dateOfBirth: Date): string {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  
  if (age < 18) return 'under18';
  if (age >= 18 && age <= 24) return 'age18to24';
  if (age >= 25 && age <= 34) return 'age25to34';
  if (age >= 35 && age <= 44) return 'age35to44';
  if (age >= 45 && age <= 54) return 'age45to54';
  return 'age55plus';
}

// New function to get age group from pre-calculated age field
export function getAgeGroupFromAge(age: number): string {
  if (age < 18) return 'under18';
  if (age >= 18 && age <= 24) return 'age18to24';
  if (age >= 25 && age <= 34) return 'age25to34';
  if (age >= 35 && age <= 44) return 'age35to44';
  if (age >= 45 && age <= 54) return 'age45to54';
  return 'age55plus';
}

export async function updateDemographicsOnVote(
  pollNumber: string,
  optionId: string,
  userId: string,
  isNewVote: boolean,
  previousOptionId?: string
) {
  try {
    // Get user demographics
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        gender: true,
        dateOfBirth: true,
        age: true
      }
    });

    if (!user) {
      return;
    }

    const gender = user.gender?.toLowerCase() || 'other';
    // Use pre-calculated age field for faster processing
    const ageGroup = user.age !== null && user.age !== undefined 
      ? getAgeGroupFromAge(user.age) 
      : (user.dateOfBirth ? calculateAgeGroup(user.dateOfBirth) : null);

    // If this is a sentiment change (user voted for a different option before)
    if (!isNewVote && previousOptionId && previousOptionId !== optionId) {
      // Decrement counters for the previous option
      await decrementDemographicsCounters(pollNumber, previousOptionId, gender, ageGroup);
    }

    // Increment counters for the current option
    await incrementDemographicsCounters(pollNumber, optionId, gender, ageGroup);
  } catch (error) {
    console.error('Error updating demographics:', error);
  }
}

async function incrementDemographicsCounters(
  pollNumber: string,
  optionId: string,
  gender: string,
  ageGroup: string | null
) {
  const updateData: any = {
    totalUniqueVoters: { increment: 1 }
  };

  // Update gender counters
  if (gender === 'male') {
    updateData.maleCount = { increment: 1 };
  } else if (gender === 'female') {
    updateData.femaleCount = { increment: 1 };
  } else {
    updateData.otherCount = { increment: 1 };
  }

  // Update age group counters (now includes under18)
  if (ageGroup && ['under18','age18to24','age25to34','age35to44','age45to54','age55plus'].includes(ageGroup)) {
    updateData[ageGroup] = { increment: 1 };
  }

  // pollDemographics model not implemented yet
  // await prisma.pollDemographics.upsert({
  //   where: {
  //     pollNumber_optionId: {
  //       pollNumber,
  //       optionId
  //     }
  //   },
  //   update: updateData,
  //   create: {
  //     pollNumber,
  //     optionId,
  //     ...updateData,
  //     totalUniqueVoters: 1,
  //     maleCount: gender === 'male' ? 1 : 0,
  //     femaleCount: gender === 'female' ? 1 : 0,
  //     otherCount: gender === 'other' ? 1 : 0,
  //     under18: ageGroup === 'under18' ? 1 : 0,
  //     age18to24: ageGroup === 'age18to24' ? 1 : 0,
  //     age25to34: ageGroup === 'age25to34' ? 1 : 0,
  //     age35to44: ageGroup === 'age35to44' ? 1 : 0,
  //     age45to54: ageGroup === 'age45to54' ? 1 : 0,
  //     age55plus: ageGroup === 'age55plus' ? 1 : 0
  //   }
  // });
}

async function decrementDemographicsCounters(
  pollNumber: string,
  optionId: string,
  gender: string,
  ageGroup: string | null
) {
  const updateData: any = {
    totalUniqueVoters: { decrement: 1 }
  };

  // Update gender counters
  if (gender === 'male') {
    updateData.maleCount = { decrement: 1 };
  } else if (gender === 'female') {
    updateData.femaleCount = { decrement: 1 };
  } else {
    updateData.otherCount = { decrement: 1 };
  }

  // Update age group counters (now includes under18)
  if (ageGroup && ['under18','age18to24','age25to34','age35to44','age45to54','age55plus'].includes(ageGroup)) {
    updateData[ageGroup] = { decrement: 1 };
  }

  // pollDemographics model not implemented yet
  // await prisma.pollDemographics.update({
  //   where: {
  //     pollNumber_optionId: {
  //       pollNumber,
  //       optionId
  //     }
  //   },
  //   data: updateData
  // });
}

export async function getDemographicsForPoll(pollNumber: string) {
  // pollDemographics model not implemented yet
  return [];
  // try {
  //   const demographics = await prisma.pollDemographics.findMany({
  //     where: { pollNumber },
  //     include: {
  //       option: {
  //         select: {
  //           text: true,
  //           color: true
  //         }
  //       }
  //     }
  //   });

  //   return demographics;
  // } catch (error) {
  //   console.error('Error fetching demographics:', error);
  //   return [];
  // }
}

export async function initializeDemographicsForPoll(pollNumber: string) {
  try {
    // Get all options for this poll
    const options = await prisma.option.findMany({
      where: { pollNumber },
      select: { id: true }
    });

    // Create demographics records for each option - pollDemographics model not implemented yet
    // for (const option of options) {
    //   await prisma.pollDemographics.upsert({
    //     where: {
    //       pollNumber_optionId: {
    //         pollNumber,
    //         optionId: option.id
    //       }
    //     },
    //     update: {},
    //     create: {
    //       pollNumber,
    //       optionId: option.id,
    //       maleCount: 0,
    //       femaleCount: 0,
    //       otherCount: 0,
    //       under18: 0,
    //       age18to24: 0,
    //       age25to34: 0,
    //       age35to44: 0,
    //       age45to54: 0,
    //       age55plus: 0,
    //       totalUniqueVoters: 0
    //     }
    //   });
    // }
  } catch (error) {
    console.error('Error initializing demographics:', error);
  }
} 