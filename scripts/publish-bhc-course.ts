import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const courseId = 'cmxkwk2120001svssmmz3t3xu'; // BHC course ID
  
  console.log('Publishing BHC course...');
  
  const updated = await prisma.course.update({
    where: { id: courseId },
    data: { 
      status: 'PUBLISHED'
    }
  });
  
  console.log('✓ Course published:', {
    id: updated.id,
    title: updated.title,
    slug: updated.slug,
    status: updated.status
  });
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
