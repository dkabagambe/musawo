/**
 * Complete MTC Setup from Timetable
 * 
 * This script sets up the entire system based on the timetable PDF:
 * 1. Creates courses (Basic Home Care & Medical Home Care)
 * 2. Assigns tutors to courses
 * 3. Sets up the academic calendar
 * 4. Creates the intake
 * 5. Sets up live class schedule
 */

import { PrismaClient, UserRole } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();
const BCRYPT_SALT_ROUNDS = 10;

// Academic year dates from the timetable
const INTAKE_START = new Date('2026-11-30'); // Monday 30 Nov 2026
const INTAKE_END = new Date('2027-03-14');   // Sunday 14 March 2027

const ORIENTATION_START = new Date('2026-11-30');
const ORIENTATION_END = new Date('2026-12-06');
const THEORY_BLOCK_1_START = new Date('2026-12-07');
const THEORY_BLOCK_1_END = new Date('2027-01-24');
const CLINICAL_PLACEMENT_START = new Date('2027-01-25');
const CLINICAL_PLACEMENT_END = new Date('2027-02-21');
const EXAM_START = new Date('2027-03-01');
const EXAM_END = new Date('2027-03-07');

// Course definitions from the timetable
const COURSES = {
  BHC: {
    code: 'BHC',
    title: 'Certificate in Basic Home Care',
    description: 'Comprehensive training in basic home-based care, covering personal care, nutrition, emergency response, and practical nursing skills for home caregivers.',
    fullFeeUgx: 850000, // Update with actual fee
    durationWeeks: 15,
    modules: [
      {
        code: 'HBC101',
        title: 'Introduction to Home-Based Care, Ethics, Communication and Safeguarding',
        description: 'Foundation course covering professional ethics, effective communication, and safeguarding principles in home care settings.',
        deliveryMode: 'ONLINE',
        tutorEmail: 'principal@mtc.ac.ug', // Ms. Shanitah
      },
      {
        code: 'HBC102',
        title: 'Basic Human Body Structure and Function',
        description: 'Understanding fundamental anatomy and physiology relevant to home care practice.',
        deliveryMode: 'ONLINE',
        tutorEmail: 'tutor@mtc.ac.ug', // Dr. Joel Mirembe & Dr. Mathias (co-tutors)
      },
      {
        code: 'HBC103',
        title: 'Basics of Home-Based Care (Personal and Basic Nursing Care)',
        description: 'Core practical skills in personal care, hygiene, mobility assistance, and basic nursing procedures.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'tutor1@mtc.ac.ug', // Ms. Angella
      },
      {
        code: 'HBC104',
        title: 'First Aid and Emergency Care',
        description: 'Essential first aid skills and emergency response procedures for home care situations.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'tutor1@mtc.ac.ug', // Ms. Angella
      },
      {
        code: 'HBC105',
        title: 'Nutrition, Feeding and Hydration Support',
        description: 'Understanding nutritional needs, meal preparation, feeding assistance, and hydration management.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'tutor1@mtc.ac.ug', // Ms. Angella
      },
      {
        code: 'HBC106',
        title: 'Care of Older Persons, Chronic Illness, Disability and End of Life',
        description: 'Specialized care approaches for elderly patients, chronic conditions, disabilities, and palliative care.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'tutor1@mtc.ac.ug', // Ms. Angella
      },
      {
        code: 'HBC107',
        title: 'Personal, Family and Community Health',
        description: 'Health promotion, disease prevention, and community health principles in home care context.',
        deliveryMode: 'ONLINE',
        tutorEmail: 'principal@mtc.ac.ug', // Ms. Shanitah
      },
      {
        code: 'HBC108',
        title: 'Practical Home-Based Care Skills (Integration and Assessment)',
        description: 'Integration of all practical skills with hands-on assessment and competency evaluation.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'tutor1@mtc.ac.ug', // Ms. Angella
      },
    ],
  },
  MHC: {
    code: 'MHC',
    title: 'Certificate in Medical Home Care',
    description: 'Advanced training in medical home care, including chronic disease management, rehabilitation, palliative care, and medication safety for experienced caregivers.',
    fullFeeUgx: 1200000, // Update with actual fee
    durationWeeks: 15,
    modules: [
      {
        code: 'HBC201',
        title: 'Home-Based Care Practice, Assessment and Care Planning',
        description: 'Advanced assessment techniques and comprehensive care planning for complex home care cases.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'principal@mtc.ac.ug', // Ms. Shanitah
      },
      {
        code: 'HBC202',
        title: 'Care of Older Persons, Dementia and Mental Health at Home',
        description: 'Specialized care for dementia patients and mental health support in home settings.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'tutor@mtc.ac.ug', // Dr. Joel Mirembe
      },
      {
        code: 'HBC203',
        title: 'Stroke, Immobility and Rehabilitation at Home',
        description: 'Post-stroke care, rehabilitation techniques, and management of immobility complications.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'director@mtc.ac.ug', // Dr. Mathias
      },
      {
        code: 'HBC204',
        title: 'Chronic Disease Management at Home',
        description: 'Management of diabetes, hypertension, COPD, and other chronic conditions in home settings.',
        deliveryMode: 'ONLINE',
        tutorEmail: 'principal@mtc.ac.ug', // Ms. Shanitah
      },
      {
        code: 'HBC206',
        title: 'Palliative and End-of-Life Care at Home',
        description: 'Compassionate end-of-life care, pain management, and family support during terminal illness.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'director@mtc.ac.ug', // Dr. Mathias
      },
      {
        code: 'HBC207',
        title: 'Medication Safety, Basic Life Support and Home Emergencies',
        description: 'Safe medication administration, BLS procedures, and emergency management at home.',
        deliveryMode: 'ONLINE',
        tutorEmail: 'tutor1@mtc.ac.ug', // New Tutor (needs to be assigned)
      },
      {
        code: 'HBC208',
        title: 'Family Teaching, Supervision and Home-Care Service Management',
        description: 'Training family caregivers, supervision skills, and managing home care services.',
        deliveryMode: 'PHYSICAL',
        tutorEmail: 'principal@mtc.ac.ug', // Ms. Shanitah
      },
    ],
  },
};

// Class schedule from timetable
const BHC_SCHEDULE = [
  { day: 'MONDAY', time: '08:00-10:00', module: 'HBC103' },
  { day: 'MONDAY', time: '11:00-13:00', module: 'HBC104' },
  { day: 'MONDAY', time: '14:00-16:00', module: 'HBC108' },
  { day: 'TUESDAY', time: '08:00-10:00', module: 'HBC105' },
  { day: 'TUESDAY', time: '11:00-13:00', module: 'HBC102' },
  { day: 'WEDNESDAY', time: '08:00-10:00', module: 'HBC106' },
  { day: 'THURSDAY', time: '14:00-16:00', module: 'HBC107' },
  { day: 'FRIDAY', time: '14:00-16:00', module: 'HBC101' },
];

const MHC_SCHEDULE = [
  { day: 'SATURDAY', time: '08:00-10:00', module: 'HBC201' },
  { day: 'SATURDAY', time: '11:00-13:00', module: 'HBC202' },
  { day: 'SATURDAY', time: '14:00-16:00', module: 'HBC203' },
  { day: 'SATURDAY', time: '16:00-18:00', module: 'HBC204' },
  { day: 'SUNDAY', time: '08:00-10:00', module: 'HBC101' }, // Shared with BHC
  { day: 'SUNDAY', time: '11:00-13:00', module: 'HBC206' },
  { day: 'SUNDAY', time: '14:00-16:00', module: 'HBC208' },
  { day: 'SUNDAY', time: '16:00-18:00', module: 'HBC207' },
];

async function main() {
  console.log('🚀 Setting up MTC from timetable...\n');

  // Get all tutors
  const tutors = await prisma.user.findMany({
    where: {
      email: {
        in: ['director@mtc.ac.ug', 'principal@mtc.ac.ug', 'tutor@mtc.ac.ug', 'tutor1@mtc.ac.ug'],
      },
    },
  });

  const tutorMap = new Map(tutors.map(t => [t.email!, t]));

  console.log('Step 1: Creating courses...\n');

  // Check if courses already exist
  const existingBHC = await prisma.course.findUnique({ where: { slug: 'certificate-basic-home-care' } });
  const existingMHC = await prisma.course.findUnique({ where: { slug: 'certificate-medical-home-care' } });

  if (existingBHC || existingMHC) {
    console.log('⚠️  Courses already exist. Deleting existing setup...\n');
    
    // Delete in correct order
    if (existingBHC) {
      await prisma.liveClass.deleteMany({ where: { courseId: existingBHC.id } });
      await prisma.enrolment.deleteMany({ where: { courseId: existingBHC.id } });
      await prisma.lesson.deleteMany({ where: { block: { courseId: existingBHC.id } } });
      await prisma.block.deleteMany({ where: { courseId: existingBHC.id } });
      await prisma.course.delete({ where: { id: existingBHC.id } });
    }
    
    if (existingMHC) {
      await prisma.liveClass.deleteMany({ where: { courseId: existingMHC.id } });
      await prisma.enrolment.deleteMany({ where: { courseId: existingMHC.id } });
      await prisma.lesson.deleteMany({ where: { block: { courseId: existingMHC.id } } });
      await prisma.block.deleteMany({ where: { courseId: existingMHC.id } });
      await prisma.course.delete({ where: { id: existingMHC.id } });
    }
    
    console.log('✓ Deleted existing courses\n');
  }

  // Create Basic Home Care course
  const bhcTutor = tutorMap.get('tutor1@mtc.ac.ug')!; // Main tutor is Angella
  const bhcCourse = await prisma.course.create({
    data: {
      title: COURSES.BHC.title,
      slug: 'certificate-basic-home-care',
      description: COURSES.BHC.description,
      shortDescription: 'Comprehensive training in basic home-based care for aspiring caregivers.',
      tutorId: bhcTutor.id,
      fullFeeUgx: COURSES.BHC.fullFeeUgx,
      instalmentCount: 3,
      durationWeeks: COURSES.BHC.durationWeeks,
      freePreviewPercent: 10,
      status: 'PUBLISHED',
      accreditationText: 'Accredited by Musawo Training Center',
    },
  });

  console.log(`✓ Created: ${bhcCourse.title}`);

  // Create Medical Home Care course
  const mhcTutor = tutorMap.get('tutor@mtc.ac.ug')!; // Main tutor is Dr. Joel
  const mhcCourse = await prisma.course.create({
    data: {
      title: COURSES.MHC.title,
      slug: 'certificate-medical-home-care',
      description: COURSES.MHC.description,
      shortDescription: 'Advanced medical home care training for experienced caregivers.',
      tutorId: mhcTutor.id,
      fullFeeUgx: COURSES.MHC.fullFeeUgx,
      instalmentCount: 3,
      durationWeeks: COURSES.MHC.durationWeeks,
      freePreviewPercent: 10,
      status: 'PUBLISHED',
      accreditationText: 'Accredited by Musawo Training Center',
    },
  });

  console.log(`✓ Created: ${mhcCourse.title}`);

  console.log('\nStep 2: Creating course blocks (modules)...\n');

  // Create blocks for BHC
  let order = 1;
  const bhcBlocks = [];
  for (const module of COURSES.BHC.modules) {
    const tutor = tutorMap.get(module.tutorEmail)!;
    const block = await prisma.block.create({
      data: {
        courseId: bhcCourse.id,
        title: module.title,
        description: module.description,
        order,
      },
    });
    bhcBlocks.push({ ...block, code: module.code, tutorId: tutor.id });
    console.log(`  ✓ ${module.code}: ${module.title}`);
    order++;
  }

  // Create blocks for MHC
  order = 1;
  const mhcBlocks = [];
  for (const module of COURSES.MHC.modules) {
    const tutor = tutorMap.get(module.tutorEmail)!;
    const block = await prisma.block.create({
      data: {
        courseId: mhcCourse.id,
        title: module.title,
        description: module.description,
        order,
      },
    });
    mhcBlocks.push({ ...block, code: module.code, tutorId: tutor.id });
    console.log(`  ✓ ${module.code}: ${module.title}`);
    order++;
  }

  console.log('\nStep 3: Creating intakes (November 2026 - March 2027)...\n');

  const bhcIntake = await prisma.intake.create({
    data: {
      courseId: bhcCourse.id,
      label: 'Nov 2026 - BHC',
      startDate: INTAKE_START,
      endDate: INTAKE_END,
      seats: 50,
      isOpen: true,
    },
  });

  console.log(`✓ Created intake for BHC: ${bhcIntake.label}`);

  const mhcIntake = await prisma.intake.create({
    data: {
      courseId: mhcCourse.id,
      label: 'Nov 2026 - MHC',
      startDate: INTAKE_START,
      endDate: INTAKE_END,
      seats: 50,
      isOpen: true,
    },
  });

  console.log(`✓ Created intake for MHC: ${mhcIntake.label}`);

  console.log('\nStep 4: Creating academic calendar events...\n');

  const calendarEvents = [
    {
      title: 'Orientation Week',
      description: 'Welcome and orientation for new students. School tour, ICT session, program overview, and introduction to MTC.',
      eventDate: ORIENTATION_START,
      endDate: ORIENTATION_END,
      eventType: 'ORIENTATION',
    },
    {
      title: 'Theory Block 1',
      description: 'First theory block covering foundational courses.',
      eventDate: THEORY_BLOCK_1_START,
      endDate: THEORY_BLOCK_1_END,
      eventType: 'CLASS',
    },
    {
      title: 'Christmas Break',
      description: 'Holiday break for Christmas.',
      eventDate: new Date('2026-12-24'),
      endDate: new Date('2026-12-27'),
      eventType: 'HOLIDAY',
    },
    {
      title: 'Clinical Placement',
      description: 'Practical clinical placement in healthcare facilities.',
      eventDate: CLINICAL_PLACEMENT_START,
      endDate: CLINICAL_PLACEMENT_END,
      eventType: 'PRACTICUM',
    },
    {
      title: 'Post-placement Debrief and Revision',
      description: 'Review of clinical placement experience and exam preparation.',
      eventDate: new Date('2027-02-22'),
      endDate: new Date('2027-02-27'),
      eventType: 'CLASS',
    },
    {
      title: 'Exam Briefing',
      description: 'Final exam instructions and preparation.',
      eventDate: new Date('2027-02-28'),
      endDate: new Date('2027-02-28'),
      eventType: 'CLASS',
    },
    {
      title: 'End of Semester Examinations',
      description: 'Final examinations for all courses.',
      eventDate: EXAM_START,
      endDate: EXAM_END,
      eventType: 'EXAM',
    },
    {
      title: 'Marking, Results and Closure',
      description: 'Exam marking, results processing, and semester closure.',
      eventDate: new Date('2027-03-08'),
      endDate: new Date('2027-03-14'),
      eventType: 'ADMIN',
    },
  ];

  const admin = await prisma.user.findUnique({ where: { email: 'admin@mtc.ac.ug' } });

  for (const event of calendarEvents) {
    await prisma.calendarEvent.create({
      data: {
        ...event,
        createdById: admin!.id,
        isAllDay: true,
      },
    });
    console.log(`  ✓ ${event.title}`);
  }

  console.log('\nStep 5: Creating weekly class schedule...\n');

  // Helper to get block by code
  const getBlockByCode = (code: string) => {
    return [...bhcBlocks, ...mhcBlocks].find(b => b.code === code);
  };

  // Helper to parse time and create date
  const parseTimeSlot = (timeStr: string, dayOffset: number) => {
    const [startStr, endStr] = timeStr.split('-');
    const [startHour, startMin] = startStr.split(':').map(Number);
    const [endHour, endMin] = endStr.split(':').map(Number);
    
    // Start from Theory Block 1 start date
    const startDate = new Date(THEORY_BLOCK_1_START);
    startDate.setDate(startDate.getDate() + dayOffset);
    startDate.setHours(startHour, startMin, 0, 0);
    
    const endDate = new Date(startDate);
    endDate.setHours(endHour, endMin, 0, 0);
    
    return { startDate, endDate };
  };

  const dayMap: Record<string, number> = {
    'MONDAY': 0,
    'TUESDAY': 1,
    'WEDNESDAY': 2,
    'THURSDAY': 3,
    'FRIDAY': 4,
    'SATURDAY': 5,
    'SUNDAY': 6,
  };

  console.log('Creating BHC schedule...');
  for (const slot of BHC_SCHEDULE) {
    const block = getBlockByCode(slot.module);
    if (!block) continue;
    
    const dayOffset = dayMap[slot.day];
    const { startDate, endDate } = parseTimeSlot(slot.time, dayOffset);
    
    const durationMin = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
    
    await prisma.liveClass.create({
      data: {
        courseId: bhcCourse.id,
        blockId: block.id,
        tutorId: block.tutorId,
        title: `${block.title} - ${slot.day}`,
        description: block.description,
        scheduledAt: startDate,
        durationMin,
        joinUrl: 'https://meet.google.com/placeholder', // Will be updated by tutors
        platform: slot.module === 'HBC102' || slot.module === 'HBC107' || slot.module === 'HBC101' ? 'zoom' : 'physical',
        status: 'SCHEDULED',
        repeatWeeklyUntil: THEORY_BLOCK_1_END, // Repeat weekly
      },
    });
  }
  console.log(`  ✓ Created ${BHC_SCHEDULE.length} BHC recurring classes`);

  console.log('Creating MHC schedule...');
  for (const slot of MHC_SCHEDULE) {
    const block = getBlockByCode(slot.module);
    if (!block) continue;
    
    const dayOffset = dayMap[slot.day];
    const { startDate, endDate } = parseTimeSlot(slot.time, dayOffset);
    
    const durationMin = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
    
    await prisma.liveClass.create({
      data: {
        courseId: mhcCourse.id,
        blockId: block.id,
        tutorId: block.tutorId,
        title: `${block.title} - ${slot.day}`,
        description: block.description,
        scheduledAt: startDate,
        durationMin,
        joinUrl: 'https://meet.google.com/placeholder', // Will be updated by tutors
        platform: slot.module === 'HBC102' || slot.module === 'HBC107' || slot.module === 'HBC101' || slot.module === 'HBC204' || slot.module === 'HBC207' ? 'zoom' : 'physical',
        status: 'SCHEDULED',
        repeatWeeklyUntil: THEORY_BLOCK_1_END, // Repeat weekly
      },
    });
  }
  console.log(`  ✓ Created ${MHC_SCHEDULE.length} MHC recurring classes`);

  // Final summary
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✅ SETUP COMPLETE!');
  console.log('═══════════════════════════════════════════════════════════\n');

  console.log('📚 COURSES CREATED:');
  console.log(`  1. ${bhcCourse.title} (${COURSES.BHC.modules.length} modules)`);
  console.log(`     Fee: UGX ${bhcCourse.fullFeeUgx.toLocaleString()}`);
  console.log(`  2. ${mhcCourse.title} (${COURSES.MHC.modules.length} modules)`);
  console.log(`     Fee: UGX ${mhcCourse.fullFeeUgx.toLocaleString()}`);

  console.log('\n👨‍🏫 TUTORS ASSIGNED:');
  console.log('  - Dr. Mathias Senyondo (Director): HBC102, HBC203, HBC206');
  console.log('  - Ms. Nankya Shanita (Principal): HBC101, HBC107, HBC201, HBC204, HBC208');
  console.log('  - Dr. Mirembe Joel: HBC102 (co-tutor), HBC202');
  console.log('  - Ms. Angella Namwanje: HBC103, HBC104, HBC105, HBC106, HBC108, HBC207');

  console.log('\n📅 ACADEMIC CALENDAR:');
  console.log(`  BHC Intake: ${bhcIntake.label}`);
  console.log(`  MHC Intake: ${mhcIntake.label}`);
  console.log(`  Duration: ${INTAKE_START.toLocaleDateString()} - ${INTAKE_END.toLocaleDateString()}`);
  console.log(`  ${calendarEvents.length} calendar events created`);

  console.log('\n⏰ CLASS SCHEDULE:');
  console.log(`  BHC: ${BHC_SCHEDULE.length} weekly sessions (Mon-Fri)`);
  console.log(`  MHC: ${MHC_SCHEDULE.length} weekly sessions (Sat-Sun)`);

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('System is ready for student enrolment!');
  console.log('═══════════════════════════════════════════════════════════\n');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
