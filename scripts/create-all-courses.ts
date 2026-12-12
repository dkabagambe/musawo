import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createAllCourses() {
  console.log('🎓 Creating all 8 MTC courses...\n');

  // Get a default tutor (we'll use the first available tutor)
  const defaultTutor = await prisma.user.findFirst({
    where: { role: 'INSTRUCTOR' },
  });

  if (!defaultTutor) {
    console.error('❌ No tutor found. Please create at least one tutor account first.');
    return;
  }

  console.log(`📝 Using default tutor: ${defaultTutor.name} (${defaultTutor.email})\n`);

  const courses = [
    {
      title: 'Certificate in Medical Home Care',
      slug: 'medical-home-caregiver',
      category: 'PROFESSIONAL' as const,
      status: 'PUBLISHED' as const,
      description:
        'This comprehensive programme is designed for registered healthcare professionals who want to specialize in medical home care. Students gain advanced clinical skills in managing chronic conditions, wound care, medication administration, and patient monitoring in home settings. The curriculum includes infection prevention, family teaching, and end-of-life care. Open to international students.',
      shortDescription:
        'For registered health professionals. Equips nurses, midwives, clinical officers and other healthcare providers with the medical knowledge and practical skills to deliver competent, safe and compassionate home-based care. Open to international students.',
      thumbnailUrl: '/assets/images/hero-medical-home-care-1.jpg',
      fullFeeUgx: 1800000,
      internationalFeeUgx: 638,
      feeContactOnly: false,
      durationMonths: 3,
      durationWeeks: 12,
      instalmentCount: 3,
      tutorId: defaultTutor.id,
    },
    {
      title: 'Certificate in Basic Home Care',
      slug: 'basic-home-caregiver',
      category: 'OPEN' as const,
      status: 'PUBLISHED' as const,
      description:
        'This foundational course is perfect for anyone interested in starting a career in home care. Students learn essential caregiving skills including personal hygiene assistance, nutrition, mobility support, infection control, and communication with families. No medical background required. Suitable for aspiring caregivers, family carers, and those seeking employment in the growing home care sector.',
      shortDescription:
        'For non-health professionals aged 18 and above. Equips participants with the basic knowledge and practical skills to provide safe, competent and compassionate home care.',
      thumbnailUrl: '/assets/images/hero-basic-home-care-1.jpg',
      fullFeeUgx: 1800000,
      internationalFeeUgx: 638,
      feeContactOnly: false,
      durationMonths: 3,
      durationWeeks: 12,
      instalmentCount: 3,
      tutorId: defaultTutor.id,
    },
    {
      title: 'Basic Certificate in Babysitting, childcare, and Safety management',
      slug: 'babysitting-childcare-safety',
      category: 'OPEN' as const,
      status: 'PUBLISHED' as const,
      description:
        'This practical course prepares students to work as professional babysitters and childcare providers. Topics include child development, nutrition and feeding, play and learning activities, safety management, first aid for children, and child protection. Students learn to create safe, stimulating environments for children from infancy through early childhood. Suitable for babysitters, daycare staff, and parents.',
      shortDescription:
        'Equips participants with the basic knowledge and practical skills to provide childcare in homes, childcare settings or as professional babysitters.',
      thumbnailUrl: '/assets/images/hero-childcare-1.jpg',
      fullFeeUgx: 500000,
      internationalFeeUgx: 166,
      feeContactOnly: false,
      durationMonths: 2,
      durationWeeks: 8,
      instalmentCount: 2,
      tutorId: defaultTutor.id,
    },
    {
      title: 'Certificate in Mental Health Support and Advocacy',
      slug: 'mental-health-support-advocacy',
      category: 'OPEN' as const,
      status: 'PUBLISHED' as const,
      description:
        'This specialized course addresses the growing need for mental health awareness and support in Uganda. Students learn to recognize signs of mental distress, provide psychosocial support, reduce stigma, and connect people with appropriate services. Topics include common mental health conditions, trauma-informed care, suicide prevention, and advocacy strategies. Suitable for teachers, community workers, religious leaders, and anyone interested in mental health.',
      shortDescription:
        'Equips learners with the knowledge, practical skills and professional attitudes to promote mental health and advocate for people living with mental health conditions in Uganda.',
      thumbnailUrl: '/assets/images/hero-mental-health-1.jpg',
      fullFeeUgx: 1800000,
      internationalFeeUgx: 638,
      feeContactOnly: false,
      durationMonths: 3,
      durationWeeks: 12,
      instalmentCount: 3,
      tutorId: defaultTutor.id,
    },
    {
      title: 'Basic Certificate in Care of Older Persons and Persons with Disability (Geriatric)',
      slug: 'care-older-persons-disability',
      category: 'OPEN' as const,
      status: 'PUBLISHED' as const,
      description:
        'This course prepares students to provide specialized care for older adults and persons with disabilities. Topics include age-related changes, dementia care, mobility assistance, dignity in care, assistive devices, and creating accessible environments. Students learn person-centered approaches that respect individual preferences and promote independence. Suitable for family carers, care home staff, and anyone working with vulnerable adults.',
      shortDescription:
        'Equips participants with the basic knowledge and practical skills to provide safe, dignified and skilled care to older persons and adults with disabilities.',
      thumbnailUrl: '/assets/images/hero-geriatric-care-1.jpg',
      fullFeeUgx: 1800000,
      internationalFeeUgx: 638,
      feeContactOnly: false,
      durationMonths: 3,
      durationWeeks: 12,
      instalmentCount: 3,
      tutorId: defaultTutor.id,
    },
    {
      title: 'Certificate in Basic Life Support',
      slug: 'basic-life-support-first-aid',
      category: 'PROFESSIONAL' as const,
      status: 'PUBLISHED' as const,
      description:
        'This intensive course is designed for healthcare professionals who need to maintain BLS certification. Students master high-quality CPR for adults, children, and infants, use of automated external defibrillators (AEDs), relief of choking, and recognition of cardiac arrest and stroke. The course emphasizes hands-on practice and team-based resuscitation. Certification valid for 2 years.',
      shortDescription:
        'For health professionals. Develops the knowledge, practical skills and professional behaviours required to recognise cardiac arrest and other immediate life-threatening emergencies.',
      thumbnailUrl: '/assets/images/hero-life-support-1.jpg',
      fullFeeUgx: 350000,
      internationalFeeUgx: 138,
      feeContactOnly: false,
      durationMonths: 1,
      durationWeeks: 4,
      instalmentCount: 1,
      tutorId: defaultTutor.id,
    },
    {
      title: 'Certificate in Advanced Life Support',
      slug: 'advanced-life-support',
      category: 'PROFESSIONAL' as const,
      status: 'PUBLISHED' as const,
      description:
        'This advanced course builds on BLS competencies to prepare healthcare professionals for critical emergencies. Topics include advanced airway management, rhythm recognition, pharmacology, electrical therapy, and post-cardiac arrest care. Students learn systematic approaches to adult cardiopulmonary emergencies and team dynamics. Prerequisites: Current BLS certification and clinical healthcare role. Certification valid for 2 years.',
      shortDescription:
        'Strengthens the ability of eligible healthcare professionals to recognise and manage adult cardiac arrest and other time-critical cardiopulmonary emergencies.',
      thumbnailUrl: '/assets/images/hero-life-support-2.jpg',
      fullFeeUgx: 600000,
      internationalFeeUgx: 138,
      feeContactOnly: false,
      durationMonths: 1,
      durationWeeks: 4,
      instalmentCount: 1,
      tutorId: defaultTutor.id,
    },
    {
      title: 'Certificate in First Aid',
      slug: 'advanced-first-aid',
      category: 'OPEN' as const,
      status: 'PUBLISHED' as const,
      description:
        'This practical course teaches essential first aid skills for everyday emergencies. Students learn to assess situations, provide basic first aid for injuries and illnesses, manage bleeding and shock, treat burns and fractures, and respond to medical emergencies. No medical background required. Perfect for teachers, security personnel, drivers, and anyone who wants to be prepared to help in emergencies.',
      shortDescription:
        'Equips non-health professionals with essential first aid knowledge and practical skills to recognize emergencies and respond appropriately before professional medical help arrives.',
      thumbnailUrl: '/assets/images/hero-first-aid-1.jpg',
      fullFeeUgx: 350000,
      internationalFeeUgx: 138,
      feeContactOnly: false,
      durationMonths: 1,
      durationWeeks: 4,
      instalmentCount: 1,
      tutorId: defaultTutor.id,
    },
  ];

  console.log('📋 Checking existing courses...\n');
  
  const existingCourses = await prisma.course.findMany({
    select: { slug: true, title: true },
  });
  
  console.log(`Found ${existingCourses.length} existing courses\n`);

  for (const courseData of courses) {
    const existing = existingCourses.find((c) => c.slug === courseData.slug);
    
    if (existing) {
      console.log(`⏭️  Skipping "${courseData.title}" - already exists`);
      continue;
    }

    try {
      const course = await prisma.course.create({
        data: courseData,
      });
      console.log(`✅ Created: ${course.title}`);
      console.log(`   Slug: ${course.slug}`);
      console.log(`   Category: ${course.category}`);
      console.log(`   Fee: UGX ${course.fullFeeUgx?.toLocaleString()}`);
      console.log(`   Duration: ${course.durationMonths} months\n`);
    } catch (error) {
      console.error(`❌ Failed to create "${courseData.title}":`, error);
    }
  }

  console.log('✅ Course creation complete!\n');

  // Verify all courses
  console.log('📋 Final verification of all courses:\n');
  const allCourses = await prisma.course.findMany({
    select: {
      title: true,
      slug: true,
      category: true,
      status: true,
      fullFeeUgx: true,
      durationMonths: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  allCourses.forEach((course, idx) => {
    console.log(`${idx + 1}. ${course.title}`);
    console.log(`   Slug: ${course.slug}`);
    console.log(`   Category: ${course.category}`);
    console.log(`   Status: ${course.status}`);
    console.log(`   Fee: UGX ${course.fullFeeUgx?.toLocaleString()}`);
    console.log(`   Duration: ${course.durationMonths} months\n`);
  });

  console.log(`\n📊 Total Courses: ${allCourses.length}`);
}

createAllCourses()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
