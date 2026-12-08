const { Client } = require('pg');

const connectionString = "postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require";

async function cleanup() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected to database\n');
    
    // Find pending students
    const result = await client.query(`
      SELECT id, name, email, "studentNumber" 
      FROM "User" 
      WHERE role = 'STUDENT' AND status = 'PENDING_ACCEPTANCE'
      ORDER BY "createdAt" DESC
    `);
    
    if (result.rows.length === 0) {
      console.log('✓ No pending students found.');
      return;
    }
    
    console.log(`Found ${result.rows.length} pending student(s)\n`);
    
    console.log('Deleting...\n');
    
    // Delete in batches
    for (const student of result.rows) {
      // Delete related records first
      await client.query(`DELETE FROM "StaffInvite" WHERE "userId" = $1`, [student.id]);
      await client.query(`DELETE FROM "Enrolment" WHERE "userId" = $1`, [student.id]);
      
      // Reset applications
      await client.query(`
        UPDATE "Application" 
        SET "createdUserId" = NULL, 
            status = 'SUBMITTED',
            "reviewedById" = NULL,
            "reviewedAt" = NULL
        WHERE "createdUserId" = $1
      `, [student.id]);
      
      // Delete student
      await client.query(`DELETE FROM "User" WHERE id = $1`, [student.id]);
    }
    
    console.log(`✅ Successfully removed ${result.rows.length} pending student(s)!`);
    console.log('\nApplications have been reset to SUBMITTED status.');
    console.log('You can now recreate student accounts and they will receive activation emails.\n');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

cleanup();
