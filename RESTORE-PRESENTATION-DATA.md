# Restore Presentation Data

## What Happened

The seed was accidentally run with demo data (Demo1234! and @example.com addresses) 
which overwrote the presentation data (@mtc.ac.ug addresses).

## How to Restore

### Option 1: Run presentation seed (RECOMMENDED)

```bash
# 1. Set your presentation passwords (replace with real passwords):
export PRESENTATION_PASSWORD='{
  "director@mtc.ac.ug":"YourSecurePassword1!",
  "principal@mtc.ac.ug":"YourSecurePassword2!",
  "admin@mtc.ac.ug":"YourSecurePassword3!",
  "itadmin@mtc.ac.ug":"YourSecurePassword4!",
  "tutor@mtc.ac.ug":"YourSecurePassword5!",
  "tutor1@mtc.ac.ug":"YourSecurePassword6!",
  "student1@mtc.ac.ug":"YourSecurePassword7!",
  "student2@mtc.ac.ug":"YourSecurePassword8!",
  "student3@mtc.ac.ug":"YourSecurePassword9!",
  "student4@mtc.ac.ug":"YourSecurePassword10!"
}'

# 2. Run the presentation seed:
CONFIRM_PRESENTATION_RESET=yes npm run seed:presentation
```

### Option 2: Manual password update script

If you just need to fix the passwords for existing accounts:

```bash
# Create a script to update passwords
cat > scripts/restore-passwords.ts << 'SCRIPT'
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

// SET YOUR PASSWORDS HERE
const passwords: Record<string, string> = {
  "director@mtc.ac.ug": "YourPassword1",
  "principal@mtc.ac.ug": "YourPassword2",
  "admin@mtc.ac.ug": "YourPassword3",
  "itadmin@mtc.ac.ug": "YourPassword4",
  "tutor@mtc.ac.ug": "YourPassword5",
  "tutor1@mtc.ac.ug": "YourPassword6",
  "student1@mtc.ac.ug": "YourPassword7",
  "student2@mtc.ac.ug": "YourPassword8",
  "student3@mtc.ac.ug": "YourPassword9",
  "student4@mtc.ac.ug": "YourPassword10",
};

async function main() {
  for (const [email, password] of Object.entries(passwords)) {
    const hashedPassword = await hash(password, 10);
    await prisma.user.updateMany({
      where: { email },
      data: { passwordHash: hashedPassword }
    });
    console.log(`✓ Updated ${email}`);
  }
  await prisma.$disconnect();
}

main();
SCRIPT

# Run it:
npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/restore-passwords.ts
```

## Files Changed by Mistake

The following were correctly updated (keep these):
- prisma/seed.ts - Removed ACADEMIC_REGISTRAR (CORRECT)
- All test files - Removed ACADEMIC_REGISTRAR references (CORRECT)
- Node version to 22.x (CORRECT)

The issue was running `npm run db:seed` which populated with demo data.
