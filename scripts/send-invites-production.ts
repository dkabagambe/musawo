/**
 * Send invite emails to students - FOR PRODUCTION SERVER ONLY
 * 
 * This script finds the active invite tokens and sends emails via Resend.
 * Must be run on production server with RESEND_API_KEY configured.
 * 
 * Usage on production server:
 *   npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/send-invites-production.ts
 */

import { PrismaClient } from '@prisma/client';
import { Resend } from 'resend';

const db = new PrismaClient();

const STUDENTS = [
  {
    email: 'twinomugishamacklean02@gmail.com',
    studentNumber: '2026/BHC/016',
  },
  {
    email: 'matovurichard201@gmail.com',
    studentNumber: '2026/BHC/015',
  },
  {
    email: 'ssemwangarogers88@gmail.com',
    studentNumber: '2026/BHC/017',
  },
];

async function sendInviteEmails() {
  console.log('📧 Sending invite emails to students...\n');

  // Check environment
  const resendApiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || 'Musawo Training Center <admin@mtc.ac.ug>';
  const siteUrl = process.env.NEXTAUTH_URL || 'https://mtc.ac.ug';

  if (!resendApiKey) {
    console.error('❌ ERROR: RESEND_API_KEY not found in environment variables');
    console.error('   This script must be run on the production server with Resend configured.');
    process.exit(1);
  }

  console.log(`✓ Email from: ${emailFrom}`);
  console.log(`✓ Site URL: ${siteUrl}`);
  console.log(`✓ Resend API Key: ${resendApiKey.substring(0, 10)}...`);
  console.log('');

  const resend = new Resend(resendApiKey);
  const results = [];

  for (const studentInfo of STUDENTS) {
    console.log(`📝 Processing: ${studentInfo.studentNumber} (${studentInfo.email})`);

    try {
      // Find the student
      const student = await db.user.findFirst({
        where: {
          email: studentInfo.email,
          role: 'STUDENT',
        },
        select: {
          id: true,
          name: true,
          email: true,
          studentNumber: true,
          status: true,
        },
      });

      if (!student) {
        console.log(`   ✗ Student not found\n`);
        results.push({
          email: studentInfo.email,
          status: 'failed',
          error: 'Student not found',
        });
        continue;
      }

      if (!student.email) {
        console.log(`   ✗ No email address\n`);
        results.push({
          email: studentInfo.email,
          status: 'failed',
          error: 'No email address',
        });
        continue;
      }

      console.log(`   ✓ Found: ${student.name} (${student.status})`);

      // Find active invite
      const invite = await db.staffInvite.findFirst({
        where: {
          email: student.email,
          role: 'STUDENT',
          acceptedAt: null,
          expiresAt: { gt: new Date() },
        },
        select: {
          token: true,
          expiresAt: true,
          courseId: true,
        },
      });

      if (!invite) {
        console.log(`   ✗ No active invite found\n`);
        results.push({
          email: student.email,
          status: 'failed',
          error: 'No active invite token',
        });
        continue;
      }

      console.log(`   ✓ Active invite found (expires: ${invite.expiresAt.toLocaleDateString()})`);

      // Get course info
      let courseName = 'Certificate in Basic Home Care';
      if (invite.courseId) {
        const course = await db.course.findUnique({
          where: { id: invite.courseId },
          select: { title: true },
        });
        if (course) {
          courseName = course.title;
        }
      }

      // Build invite URL
      const inviteUrl = `${siteUrl}/invite/${invite.token}`;

      // Send email via Resend
      const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #0066cc; color: white; padding: 20px; text-align: center; }
    .content { padding: 30px 20px; background-color: #f9f9f9; }
    .button { display: inline-block; padding: 15px 30px; background-color: #0066cc; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
    .info { background-color: white; padding: 15px; border-left: 4px solid #0066cc; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to Musawo Training Center</h1>
    </div>
    <div class="content">
      <h2>Hello ${student.name},</h2>
      <p>Your Musawo Training Center account is ready!</p>
      
      <div class="info">
        <strong>Student Number:</strong> ${student.studentNumber}<br>
        <strong>Course:</strong> ${courseName}
      </div>

      <p>Click the button below to set your password and activate your account:</p>
      
      <center>
        <a href="${inviteUrl}" class="button">Activate My Account</a>
      </center>

      <p style="color: #666; font-size: 14px;">Or copy this link: ${inviteUrl}</p>

      <p style="color: #cc0000; font-size: 14px;"><strong>Important:</strong> This link expires in 7 days.</p>

      <p>Once you activate your account, you'll be able to:</p>
      <ul>
        <li>Access your course materials</li>
        <li>Join live classes</li>
        <li>Submit assignments</li>
        <li>Track your progress</li>
      </ul>

      <p>If you have any questions, please contact us at admin@mtc.ac.ug</p>
    </div>
    <div class="footer">
      <p>Musawo Training Center<br>
      Building Healthcare Excellence</p>
    </div>
  </div>
</body>
</html>
      `;

      const emailText = `
Hello ${student.name},

Your Musawo Training Center account is ready!

Student Number: ${student.studentNumber}
Course: ${courseName}

Click the link below to set your password and activate your account:
${inviteUrl}

The link expires in 7 days.

Welcome to Musawo Training Center!
      `;

      // Send via Resend
      const { data, error } = await resend.emails.send({
        from: emailFrom,
        to: student.email,
        subject: `Your Musawo Training Center account is ready - ${courseName}`,
        html: emailHtml,
        text: emailText,
      });

      if (error) {
        console.log(`   ✗ Failed to send email: ${error.message}\n`);
        results.push({
          email: student.email,
          status: 'failed',
          error: error.message,
        });
        continue;
      }

      console.log(`   ✓ Email sent successfully! (ID: ${data?.id})`);
      console.log(`   ✓ Invite URL: ${inviteUrl}`);
      console.log(`   ✅ SUCCESS\n`);

      results.push({
        email: student.email,
        name: student.name,
        studentNumber: student.studentNumber,
        status: 'sent',
        emailId: data?.id,
        inviteUrl,
      });
    } catch (error) {
      console.log(`   ✗ ERROR: ${error}\n`);
      results.push({
        email: studentInfo.email,
        status: 'failed',
        error: String(error),
      });
    }
  }

  // Summary
  console.log('='.repeat(70));
  console.log('SUMMARY:\n');

  const sent = results.filter((r) => r.status === 'sent');
  const failed = results.filter((r) => r.status === 'failed');

  console.log(`✅ Successfully sent: ${sent.length}`);
  console.log(`❌ Failed: ${failed.length}\n`);

  if (sent.length > 0) {
    console.log('SENT TO:');
    for (const result of sent) {
      console.log(`  ✓ ${result.name} (${result.studentNumber})`);
      console.log(`    Email: ${result.email}`);
      console.log(`    Resend ID: ${result.emailId}`);
      console.log('');
    }
  }

  if (failed.length > 0) {
    console.log('FAILED:');
    for (const result of failed) {
      console.log(`  ✗ ${result.email}`);
      console.log(`    Reason: ${result.error}`);
      console.log('');
    }
  }

  console.log('='.repeat(70));
  console.log('\n✅ Email sending complete!\n');
}

sendInviteEmails()
  .then(() => {
    db.$disconnect();
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    db.$disconnect();
    process.exit(1);
  });
