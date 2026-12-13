import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Set all users to light theme by default
 * This ensures everyone starts with light mode
 */

async function main() {
  console.log('🎨 Setting all users to light theme by default...\n');

  // Find all users with system or null theme
  const usersToUpdate = await prisma.user.findMany({
    where: {
      OR: [
        { themePreference: null },
        { themePreference: 'system' },
      ],
    },
    select: {
      id: true,
      name: true,
      email: true,
      themePreference: true,
      role: true,
    },
  });

  console.log(`Found ${usersToUpdate.length} users to update\n`);

  if (usersToUpdate.length === 0) {
    console.log('✅ All users already have explicit theme preferences');
    return;
  }

  let updatedCount = 0;

  for (const user of usersToUpdate) {
    console.log(`📝 ${user.name} (${user.email})`);
    console.log(`   Current: ${user.themePreference || 'null'} → light`);

    await prisma.user.update({
      where: { id: user.id },
      data: { themePreference: 'light' },
    });

    updatedCount++;
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ COMPLETE');
  console.log('='.repeat(60));
  console.log(`Updated ${updatedCount} users to light theme`);
  console.log('\nAll users now have light theme as default.');
  console.log('Users can change their theme in Profile settings.');
}

main()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
