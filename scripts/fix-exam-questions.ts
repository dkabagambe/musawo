/**
 * Script to fix exam questions with invalid options/correctAnswer data
 * 
 * Issues to fix:
 * 1. Options stored as JSON strings instead of parsed arrays
 * 2. Non-MCQ questions with null options (should be removed)
 * 3. Questions with null correctAnswer (should be removed or set to empty string)
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting exam questions data cleanup...\n");

  // Get all questions
  const questions = await prisma.quizQuestion.findMany({
    where: {
      examId: { not: null },
    },
    include: {
      exam: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  console.log(`Found ${questions.length} exam questions to check\n`);

  let fixed = 0;
  let errors = 0;

  for (const question of questions) {
    try {
      const updates: any = {};
      let needsUpdate = false;

      // Fix options
      if (question.type === "MCQ") {
        // MCQ questions should have options as array
        if (!question.options) {
          console.log(`⚠️  Question ${question.id} (${question.type}): No options, setting empty array`);
          updates.options = [];
          needsUpdate = true;
        } else if (typeof question.options === "string") {
          // Try to parse JSON string
          try {
            const parsed = JSON.parse(question.options as string);
            console.log(`🔧 Question ${question.id} (${question.type}): Parsing options from string`);
            updates.options = parsed;
            needsUpdate = true;
          } catch (e) {
            console.log(`❌ Question ${question.id} (${question.type}): Failed to parse options, setting empty array`);
            updates.options = [];
            needsUpdate = true;
          }
        } else if (!Array.isArray(question.options)) {
          console.log(`⚠️  Question ${question.id} (${question.type}): Options not array, converting`);
          updates.options = [];
          needsUpdate = true;
        }
      } else {
        // Non-MCQ questions should not have options
        if (question.options !== null) {
          console.log(`🔧 Question ${question.id} (${question.type}): Removing options (not MCQ)`);
          updates.options = null;
          needsUpdate = true;
        }
      }

      // Fix correctAnswer
      if (!question.correctAnswer) {
        if (question.type === "SHORT_ANSWER") {
          // SHORT_ANSWER can have empty correctAnswer (manual grading)
          console.log(`ℹ️  Question ${question.id} (${question.type}): No correct answer (OK for SHORT_ANSWER)`);
        } else {
          // Other types should have a correct answer, set to empty string
          console.log(`⚠️  Question ${question.id} (${question.type}): No correct answer, needs manual fix`);
          // Don't auto-fix this, needs manual review
        }
      }

      // Apply updates
      if (needsUpdate) {
        await prisma.quizQuestion.update({
          where: { id: question.id },
          data: updates,
        });
        fixed++;
        console.log(`✅ Fixed question ${question.id} in exam "${question.exam?.title}"\n`);
      }
    } catch (error) {
      errors++;
      console.error(`❌ Error fixing question ${question.id}:`, error);
      console.log("");
    }
  }

  console.log("\n" + "=".repeat(50));
  console.log(`Cleanup complete!`);
  console.log(`Total questions checked: ${questions.length}`);
  console.log(`Questions fixed: ${fixed}`);
  console.log(`Errors: ${errors}`);
  console.log("=".repeat(50));
}

main()
  .catch((e) => {
    console.error("Fatal error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
