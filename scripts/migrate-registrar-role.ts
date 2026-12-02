#!/usr/bin/env tsx
/**
 * Migrate ACADEMIC_REGISTRAR role to ADMIN
 * Run this script before deploying the code changes that remove ACADEMIC_REGISTRAR from the enum
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting ACADEMIC_REGISTRAR → ADMIN migration...\n");

  // Find any users with ACADEMIC_REGISTRAR role (using raw SQL to bypass enum validation)
  const result = await prisma.$queryRaw<Array<{ id: string; email: string; name: string }>>`
    SELECT id, email, name 
    FROM users 
    WHERE role::text = 'ACADEMIC_REGISTRAR'
  `;

  if (result.length === 0) {
    console.log("✓ No ACADEMIC_REGISTRAR users found. Migration not needed.");
    return;
  }

  console.log(`Found ${result.length} user(s) with ACADEMIC_REGISTRAR role:`);
  for (const user of result) {
    console.log(`  - ${user.name} (${user.email})`);
  }

  console.log("\nUpdating roles to ADMIN...");

  // Update using raw SQL to bypass enum validation
  const updateResult = await prisma.$executeRaw`
    UPDATE users 
    SET role = 'ADMIN'::"UserRole"
    WHERE role::text = 'ACADEMIC_REGISTRAR'
  `;

  console.log(`✓ Updated ${updateResult} user(s) to ADMIN role`);

  // Also update any audit logs that reference the old setting
  const auditUpdateResult = await prisma.$executeRaw`
    DELETE FROM site_settings 
    WHERE key = 'feature.ACADEMIC_REGISTRAR_ACTIVE'
  `;

  if (auditUpdateResult > 0) {
    console.log(`✓ Removed ${auditUpdateResult} obsolete setting(s)`);
  }

  console.log("\n✅ Migration complete!");
}

main()
  .catch((e) => {
    console.error("❌ Migration failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
