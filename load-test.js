/**
 * Load Testing Script for MTC System
 * Tests all user roles performing concurrent actions
 */

const BASE_URL = 'http://localhost:3000';

// User credentials
const USERS = {
  director: { email: 'director@mtc.ac.ug', password: 'Director@2026', role: 'DIRECTOR' },
  principal: { email: 'principal@mtc.ac.ug', password: 'Principal@2026', role: 'PRINCIPAL' },
  admin: { email: 'admin@mtc.ac.ug', password: 'Admin@2026', role: 'ADMIN' },
  itadmin: { email: 'itadmin@mtc.ac.ug', password: 'Makeit@2026', role: 'IT_ADMIN' },
  tutor: { email: 'tutor@mtc.ac.ug', password: 'Joelm@2026', role: 'TUTOR' },
  tutor1: { email: 'tutor1@mtc.ac.ug', password: 'Tutor@2026', role: 'TUTOR' },
  student1: { email: 'student1@mtc.ac.ug', password: 'Default@2026', role: 'STUDENT' },
  student2: { email: 'student2@mtc.ac.ug', password: 'Default@2027', role: 'STUDENT' },
  student3: { email: 'student3@mtc.ac.ug', password: 'Default@2028', role: 'STUDENT' },
  student4: { email: 'student4@mtc.ac.ug', password: 'Default@2029', role: 'STUDENT' },
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(color, label, message) {
  console.log(`${color}${colors.bright}[${label}]${colors.reset} ${message}`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Store cookies for each user session
class UserSession {
  constructor() {
    this.cookies = [];
  }

  storeCookies(response) {
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      // Parse and store cookies
      const cookies = setCookie.split(',').map(c => c.split(';')[0].trim());
      this.cookies.push(...cookies);
    }
  }

  getCookieHeader() {
    return this.cookies.join('; ');
  }

  async fetch(url, options = {}) {
    const headers = {
      ...options.headers,
      'Cookie': this.getCookieHeader(),
    };
    
    const response = await fetch(url, { ...options, headers });
    this.storeCookies(response);
    return response;
  }
}

// Login function using NextAuth
async function login(email, password) {
  const session = new UserSession();
  
  // Use the NextAuth credentials signin endpoint
  const response = await session.fetch(`${BASE_URL}/api/auth/signin/credentials`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ 
      identifier: email, 
      password: password,
      callbackUrl: '/',
      json: true 
    }),
    redirect: 'manual',
  });
  
  if (!response.ok && response.status !== 302) {
    const text = await response.text();
    throw new Error(`Login failed: ${response.status} - ${text}`);
  }
  
  return session;
}

// Director actions
async function directorActions(session, userId) {
  log(colors.magenta, 'DIRECTOR', 'Starting director actions...');
  
  try {
    // View dashboard page
    const dashboard = await session.fetch(`${BASE_URL}/director`);
    log(colors.magenta, 'DIRECTOR', `✓ Dashboard page: ${dashboard.status}`);
    await sleep(500);
    
    // View students page
    const students = await session.fetch(`${BASE_URL}/director/students`);
    log(colors.magenta, 'DIRECTOR', `✓ View students: ${students.status}`);
    await sleep(500);
    
    // View tutors page
    const tutors = await session.fetch(`${BASE_URL}/director/tutors`);
    log(colors.magenta, 'DIRECTOR', `✓ View tutors: ${tutors.status}`);
    await sleep(500);
    
    // View programs page
    const programs = await session.fetch(`${BASE_URL}/director/programs`);
    log(colors.magenta, 'DIRECTOR', `✓ View programs: ${programs.status}`);
    
    log(colors.magenta, 'DIRECTOR', '✅ Completed all actions');
  } catch (error) {
    log(colors.red, 'DIRECTOR', `❌ Error: ${error.message}`);
  }
}

// Principal actions
async function principalActions(session, userId) {
  log(colors.blue, 'PRINCIPAL', 'Starting principal actions...');
  
  try {
    // View dashboard
    const dashboard = await session.fetch(`${BASE_URL}/principal`);
    log(colors.blue, 'PRINCIPAL', `✓ Dashboard: ${dashboard.status}`);
    await sleep(500);
    
    // View students
    const students = await session.fetch(`${BASE_URL}/principal/students`);
    log(colors.blue, 'PRINCIPAL', `✓ View students: ${students.status}`);
    await sleep(500);
    
    // View academic records
    const academics = await session.fetch(`${BASE_URL}/principal/academics`);
    log(colors.blue, 'PRINCIPAL', `✓ Academic records: ${academics.status}`);
    
    log(colors.blue, 'PRINCIPAL', '✅ Completed all actions');
  } catch (error) {
    log(colors.red, 'PRINCIPAL', `❌ Error: ${error.message}`);
  }
}

// Admin actions
async function adminActions(session, userId) {
  log(colors.cyan, 'ADMIN', 'Starting admin actions...');
  
  try {
    // View dashboard
    const dashboard = await session.fetch(`${BASE_URL}/admin`);
    log(colors.cyan, 'ADMIN', `✓ Dashboard: ${dashboard.status}`);
    await sleep(500);
    
    // View students
    const students = await session.fetch(`${BASE_URL}/admin/students`);
    log(colors.cyan, 'ADMIN', `✓ View students: ${students.status}`);
    await sleep(500);
    
    // View payments
    const payments = await session.fetch(`${BASE_URL}/admin/payments`);
    log(colors.cyan, 'ADMIN', `✓ View payments: ${payments.status}`);
    await sleep(500);
    
    // View accommodation
    const accommodation = await session.fetch(`${BASE_URL}/admin/accommodation`);
    log(colors.cyan, 'ADMIN', `✓ View accommodation: ${accommodation.status}`);
    
    log(colors.cyan, 'ADMIN', '✅ Completed all actions');
  } catch (error) {
    log(colors.red, 'ADMIN', `❌ Error: ${error.message}`);
  }
}

// IT Admin actions
async function itAdminActions(session, userId) {
  log(colors.yellow, 'IT_ADMIN', 'Starting IT admin actions...');
  
  try {
    // View users
    const users = await session.fetch(`${BASE_URL}/admin/accounts`);
    log(colors.yellow, 'IT_ADMIN', `✓ View users: ${users.status}`);
    await sleep(500);
    
    // View system logs
    const logs = await session.fetch(`${BASE_URL}/admin/audit`);
    log(colors.yellow, 'IT_ADMIN', `✓ System logs: ${logs.status}`);
    await sleep(500);
    
    // View settings
    const settings = await session.fetch(`${BASE_URL}/admin/settings`);
    log(colors.yellow, 'IT_ADMIN', `✓ Settings: ${settings.status}`);
    
    log(colors.yellow, 'IT_ADMIN', '✅ Completed all actions');
  } catch (error) {
    log(colors.red, 'IT_ADMIN', `❌ Error: ${error.message}`);
  }
}

// Tutor actions
async function tutorActions(session, userId, tutorName) {
  log(colors.green, tutorName, 'Starting tutor actions...');
  
  try {
    // View dashboard
    const dashboard = await session.fetch(`${BASE_URL}/tutor`);
    log(colors.green, tutorName, `✓ Dashboard: ${dashboard.status}`);
    await sleep(500);
    
    // View students
    const students = await session.fetch(`${BASE_URL}/tutor/students`);
    log(colors.green, tutorName, `✓ View students: ${students.status}`);
    await sleep(500);
    
    // View courses
    const courses = await session.fetch(`${BASE_URL}/tutor/courses`);
    log(colors.green, tutorName, `✓ View courses: ${courses.status}`);
    await sleep(500);
    
    // View assessments
    const assessments = await session.fetch(`${BASE_URL}/tutor/assessments`);
    log(colors.green, tutorName, `✓ View assessments: ${assessments.status}`);
    
    log(colors.green, tutorName, '✅ Completed all actions');
  } catch (error) {
    log(colors.red, tutorName, `❌ Error: ${error.message}`);
  }
}

// Student actions
async function studentActions(session, userId, studentName) {
  log(colors.blue, studentName, 'Starting student actions...');
  
  try {
    // View dashboard
    const dashboard = await session.fetch(`${BASE_URL}/student`);
    log(colors.blue, studentName, `✓ Dashboard: ${dashboard.status}`);
    await sleep(500);
    
    // View profile
    const profile = await session.fetch(`${BASE_URL}/student/profile`);
    log(colors.blue, studentName, `✓ Profile: ${profile.status}`);
    await sleep(500);
    
    // View courses
    const courses = await session.fetch(`${BASE_URL}/student/courses`);
    log(colors.blue, studentName, `✓ View courses: ${courses.status}`);
    await sleep(500);
    
    // View results
    const results = await session.fetch(`${BASE_URL}/student/results`);
    log(colors.blue, studentName, `✓ View results: ${results.status}`);
    await sleep(500);
    
    // View payments
    const payments = await session.fetch(`${BASE_URL}/student/payments`);
    log(colors.blue, studentName, `✓ View payments: ${payments.status}`);
    
    log(colors.blue, studentName, '✅ Completed all actions');
  } catch (error) {
    log(colors.red, studentName, `❌ Error: ${error.message}`);
  }
}

// Simulate user session
async function simulateUser(userKey, userData) {
  const startTime = Date.now();
  
  try {
    log(colors.cyan, userKey.toUpperCase(), `Logging in as ${userData.email}...`);
    const session = await login(userData.email, userData.password);
    log(colors.green, userKey.toUpperCase(), '✓ Login successful');
    
    await sleep(300);
    
    // Perform role-specific actions
    switch (userData.role) {
      case 'DIRECTOR':
        await directorActions(session, userKey);
        break;
      case 'PRINCIPAL':
        await principalActions(session, userKey);
        break;
      case 'ADMIN':
        await adminActions(session, userKey);
        break;
      case 'IT_ADMIN':
        await itAdminActions(session, userKey);
        break;
      case 'TUTOR':
        await tutorActions(session, userKey, userKey.toUpperCase());
        break;
      case 'STUDENT':
        await studentActions(session, userKey, userKey.toUpperCase());
        break;
    }
    
    const duration = Date.now() - startTime;
    log(colors.green, userKey.toUpperCase(), `✅ Completed session in ${duration}ms`);
    
    return { success: true, duration, user: userKey };
  } catch (error) {
    const duration = Date.now() - startTime;
    log(colors.red, userKey.toUpperCase(), `❌ Failed: ${error.message}`);
    return { success: false, duration, user: userKey, error: error.message };
  }
}

// Main load test
async function runLoadTest() {
  console.log('\n' + '='.repeat(80));
  console.log(colors.bright + colors.cyan + 'MTC SYSTEM LOAD TEST' + colors.reset);
  console.log('='.repeat(80) + '\n');
  
  console.log(`Testing ${Object.keys(USERS).length} concurrent users...`);
  console.log(`Server: ${BASE_URL}\n`);
  
  const startTime = Date.now();
  
  // Run all users concurrently
  const promises = Object.entries(USERS).map(([key, userData]) => 
    simulateUser(key, userData)
  );
  
  const results = await Promise.all(promises);
  
  const totalDuration = Date.now() - startTime;
  
  // Print summary
  console.log('\n' + '='.repeat(80));
  console.log(colors.bright + colors.cyan + 'LOAD TEST RESULTS' + colors.reset);
  console.log('='.repeat(80) + '\n');
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`${colors.green}✅ Successful: ${successful.length}/${results.length}${colors.reset}`);
  console.log(`${colors.red}❌ Failed: ${failed.length}/${results.length}${colors.reset}`);
  console.log(`${colors.yellow}⏱️  Total Duration: ${totalDuration}ms${colors.reset}`);
  console.log(`${colors.yellow}⏱️  Average Duration: ${Math.round(results.reduce((sum, r) => sum + r.duration, 0) / results.length)}ms${colors.reset}`);
  
  if (failed.length > 0) {
    console.log(`\n${colors.red}Failed Users:${colors.reset}`);
    failed.forEach(r => {
      console.log(`  - ${r.user}: ${r.error}`);
    });
  }
  
  console.log('\n' + '='.repeat(80) + '\n');
}

// Run the test
runLoadTest().catch(error => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});
