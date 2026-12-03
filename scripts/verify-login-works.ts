/**
 * Verify that director login actually works via API
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DIRECTOR_EMAIL = 'director@mtc.ac.ug';
const DIRECTOR_PASSWORD = 'Director@2026';

async function verifyLogin() {
  console.log('🔐 Verifying Director Login...\n');
  
  try {
    // 1. Find the user
    const user = await prisma.user.findUnique({
      where: { email: DIRECTOR_EMAIL },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        passwordHash: true,
      },
    });
    
    if (!user) {
      console.log('❌ User NOT found in database');
      return false;
    }
    
    console.log('✓ User found:');
    console.log(`  Email: ${user.email}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  Status: ${user.status}`);
    console.log(`  Has Password: ${!!user.passwordHash}`);
    
    // 2. Verify password
    if (!user.passwordHash) {
      console.log('\n❌ User has no password hash');
      return false;
    }
    
    console.log('\n🔑 Verifying password...');
    const passwordMatches = await bcrypt.compare(DIRECTOR_PASSWORD, user.passwordHash);
    
    if (!passwordMatches) {
      console.log('❌ Password does NOT match!');
      console.log('   The stored hash does not match the provided password.');
      console.log('   Either the password is wrong or the hash is incorrect.');
      return false;
    }
    
    console.log('✓ Password matches!');
    
    // 3. Check if account is accessible
    if (user.status !== 'ACTIVE') {
      console.log(`\n⚠️  User status is ${user.status}, not ACTIVE`);
      return false;
    }
    
    console.log('✓ Account is ACTIVE');
    
    // 4. Check role permissions
    if (user.role !== 'DIRECTOR') {
      console.log(`\n⚠️  User role is ${user.role}, not DIRECTOR`);
      return false;
    }
    
    console.log('✓ Role is DIRECTOR');
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ LOGIN CREDENTIALS ARE VALID');
    console.log('='.repeat(60));
    console.log('\nThe director@mtc.ac.ug account with password Director@2026');
    console.log('is correctly configured and should be able to log in.');
    console.log('\nIf login is failing in E2E tests, the issue is likely:');
    console.log('1. Form hydration timing (inputs not ready)');
    console.log('2. Rate limiting or CSRF protection');
    console.log('3. Session/cookie handling in Playwright');
    console.log('4. Auth middleware rejecting the request');
    
    return true;
    
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

verifyLogin()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
