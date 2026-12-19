/**
 * Central Route Registry
 * 
 * Single source of truth for all application routes.
 * Every link, button, redirect, and navigation must use these typed helpers.
 * 
 * Rules:
 * - A button's destination MUST match its label and subject
 * - "Message" opens conversation with THAT user
 * - "View" opens that specific record
 * - "Open" opens that specific item
 * - Row clicks go to detail page, never list pages
 * - Different subjects get different URLs
 */

export const routes = {
  // ═══════════════════════════════════════════════════════════════════════════
  // Public routes
  // ═══════════════════════════════════════════════════════════════════════════
  home: () => "/",
  login: (callbackUrl?: string) => callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login",
  apply: () => "/apply",
  courses: () => "/courses",
  about: () => "/about",
  contact: () => "/contact",
  
  // ═══════════════════════════════════════════════════════════════════════════
  // Messaging - conversation with specific user
  // ═══════════════════════════════════════════════════════════════════════════
  messages: {
    // Open conversation with a specific user (create if doesn't exist)
    with: (userId: string) => `/messages?with=${userId}`,
    // Generic messages page (shows inbox)
    inbox: () => "/messages",
    // Portal-specific message pages
    student: () => "/dashboard/messages",
    tutor: () => "/tutor/messages",
    admin: () => "/admin/messages",
    principal: () => "/principal/messages",
    director: () => "/director/messages",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Student portal
  // ═══════════════════════════════════════════════════════════════════════════
  student: {
    dashboard: () => "/dashboard",
    profile: () => "/dashboard/profile",
    courses: () => "/dashboard/courses",
    course: (id: string) => `/dashboard/courses/${id}`,
    classes: () => "/dashboard/classes",
    class: (id: string) => `/dashboard/classes/${id}`,
    timetable: () => "/dashboard/timetable",
    attendance: () => "/dashboard/attendance",
    exams: () => "/dashboard/exams",
    exam: (id: string) => `/dashboard/exams/${id}`,
    results: () => "/dashboard/results",
    certificates: () => "/dashboard/certificates",
    certificate: (id: string) => `/dashboard/certificates/${id}`,
    fees: () => "/dashboard/fees",
    payments: () => "/dashboard/payments",
    payment: (id: string) => `/dashboard/payments/${id}`,
    materials: () => "/dashboard/materials",
    assignments: () => "/dashboard/assignments",
    assignment: (id: string) => `/dashboard/assignments/${id}`,
    forum: () => "/dashboard/forum",
    thread: (id: string) => `/dashboard/forum/${id}`,
    support: () => "/dashboard/support",
    ticket: (id: string) => `/dashboard/support/${id}`,
    notifications: () => "/dashboard/notifications",
    recordings: () => "/dashboard/recordings",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Tutor portal
  // ═══════════════════════════════════════════════════════════════════════════
  tutor: {
    dashboard: () => "/tutor",
    profile: () => "/tutor/profile",
    tasks: () => "/tutor/tasks",
    students: () => "/tutor/students",
    student: (id: string) => `/tutor/students/${id}`,
    classes: () => "/tutor/classes",
    class: (id: string) => `/tutor/classes/${id}`,
    timetable: () => "/tutor/timetable",
    attendance: () => "/tutor/attendance",
    exams: () => "/tutor/exams",
    exam: (id: string) => `/tutor/exams/${id}`,
    results: () => "/tutor/results",
    materials: () => "/tutor/materials",
    assignments: () => "/tutor/assignments",
    assignment: (id: string) => `/tutor/assignments/${id}`,
    forum: () => "/tutor/forum",
    thread: (id: string) => `/tutor/forum/${id}`,
    support: () => "/tutor/support",
    ticket: (id: string) => `/tutor/support/${id}`,
    courses: () => "/tutor/courses",
    course: (id: string) => `/tutor/courses/${id}`,
    announcements: () => "/tutor/announcements",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Admin portal
  // ═══════════════════════════════════════════════════════════════════════════
  admin: {
    dashboard: () => "/admin",
    profile: () => "/admin/profile",
    students: () => "/admin/students",
    student: (id: string) => `/admin/students/${id}`,
    tutors: () => "/admin/tutors",
    tutor: (id: string) => `/admin/tutors/${id}`,
    staff: () => "/admin/tutors", // Alias for tutors
    staffMember: (id: string) => `/admin/tutors/${id}`,
    courses: () => "/admin/courses",
    course: (id: string) => `/admin/courses/${id}`,
    admissions: () => "/admin/admissions",
    admission: (id: string) => `/admin/admissions/${id}`,
    accounts: () => "/admin/accounts",
    account: (id: string) => `/admin/students/${id}`,
    classes: () => "/admin/classes",
    class: (id: string) => `/admin/classes/${id}`,
    timetable: () => "/admin/timetable",
    attendance: () => "/admin/attendance",
    finance: () => "/admin/finance",
    payment: (id: string) => `/admin/payments/${id}`,
    paymentProofs: () => "/admin/payments/proofs",
    reports: () => "/admin/reports",
    communication: () => "/admin/communication",
    announcements: () => "/admin/announcements",
    notices: () => "/admin/notices",
    equipment: () => "/admin/equipment",
    storage: () => "/admin/storage",
    documents: () => "/admin/documents",
    invites: () => "/admin/invites",
    support: () => "/admin/support",
    ticket: (id: string) => `/admin/support/${id}`,
    leave: () => "/admin/leave",
    accessReview: () => "/admin/access-review",
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Principal portal
  // ═══════════════════════════════════════════════════════════════════════════
  principal: {
    dashboard: () => "/principal",
    profile: () => "/principal/profile",
    approvals: () => "/principal/approvals",
    approvalsInbox: () => "/principal/approvals-inbox",
    approval: (id: string) => `/principal/approvals/${id}`,
    approvalTracking: () => "/principal/approval-tracking",
    staff: () => "/principal/staff",
    staffMember: (id: string) => `/principal/staff/${id}`,
    intakes: () => "/principal/intakes",
    intake: (id: string) => `/principal/intakes/${id}`,
    courses: () => "/principal/courses",
    course: (id: string) => `/principal/courses/${id}`,
    programmes: () => "/principal/programmes",
    calendar: () => "/principal/calendar",
    timetable: () => "/principal/timetable",
    reports: () => "/principal/reports",
    finance: () => "/principal/finance",
    equipment: () => "/principal/equipment",
    storage: () => "/principal/storage",
    announcements: () => "/principal/announcements",
    support: () => "/principal/support",
    ticket: (id: string) => `/principal/support/${id}`,
    students: () => "/principal/students",
    student: (id: string) => `/principal/students/${id}`,
    admissions: () => "/principal/admissions",
    admission: (id: string) => `/principal/admissions/${id}`,
    attendance: () => "/principal/attendance",
    examinations: () => "/principal/examinations",
    exam: (id: string) => `/principal/examinations/${id}`,
    results: () => "/principal/results",
    certificates: () => "/principal/certificates",
    certificate: (id: string) => `/principal/certificates/${id}`,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Director portal
  // ═══════════════════════════════════════════════════════════════════════════
  director: {
    dashboard: () => "/director",
    profile: () => "/director/profile",
    board: () => "/director/board",
    document: (id: string) => `/director/board/${id}`,
    finance: () => "/director/finance",
    payments: () => "/director/finance/payments",
    payment: (id: string) => `/director/finance/payments/${id}`,
    reports: () => "/director/reports",
    staff: () => "/director/staff",
    staffMember: (id: string) => `/director/staff/${id}`,
    instructors: () => "/director/instructors",
    instructor: (id: string) => `/director/instructors/${id}`,
    courses: () => "/director/courses",
    course: (id: string) => `/director/courses/${id}`,
    programmes: () => "/director/programmes",
    programme: (id: string) => `/director/programmes/${id}`,
    calendar: () => "/director/calendar",
    announcements: () => "/director/announcements",
    support: () => "/director/support",
    ticket: (id: string) => `/director/support/${id}`,
    approvals: () => "/director/approvals",
    approval: (id: string) => `/director/approvals/${id}`,
    audit: () => "/director/audit",
    students: () => "/director/students",
    student: (id: string) => `/director/students/${id}`,
    examinations: () => "/director/examinations",
    exam: (id: string) => `/director/examinations/${id}`,
    certificates: () => "/director/certificates",
    certificate: (id: string) => `/director/certificates/${id}`,
    graduates: () => "/director/graduates",
    graduate: (id: string) => `/director/graduates/${id}`,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // IT Admin portal
  // ═══════════════════════════════════════════════════════════════════════════
  system: {
    dashboard: () => "/system",
    profile: () => "/system/profile",
    health: () => "/system/health",
    users: () => "/system/users",
    user: (id: string) => `/system/users/${id}`,
    audit: () => "/system/audit",
    settings: () => "/system/settings",
    support: () => "/system/support",
    ticket: (id: string) => `/system/support/${id}`,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Common actions across roles
  // ═══════════════════════════════════════════════════════════════════════════
  profile: {
    view: (role: string) => {
      switch (role) {
        case "STUDENT": return "/dashboard/profile";
        case "INSTRUCTOR": return "/tutor/profile";
        case "ADMIN": return "/admin/profile";
        case "PRINCIPAL": return "/principal/profile";
        case "DIRECTOR": return "/director/profile";
        case "IT_ADMIN": return "/system/profile";
        default: return "/dashboard/profile";
      }
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // Error pages
  // ═══════════════════════════════════════════════════════════════════════════
  forbidden: () => "/403",
  notFound: () => "/404",
} as const;

/**
 * Type-safe route builder
 * Usage: route('messages.with', userId) or route('admin.student', studentId)
 */
export function route(path: string, ...args: string[]): string {
  const parts = path.split('.');
  let fn: any = routes;
  
  for (const part of parts) {
    fn = fn[part];
    if (!fn) throw new Error(`Invalid route path: ${path}`);
  }
  
  if (typeof fn === 'function') {
    return fn(...args);
  }
  
  return fn;
}

/**
 * Validation: Check if href uses route registry
 * Use in tests to enforce route registry usage
 */
export function isValidRouteUsage(href: string): boolean {
  // Allow relative paths that match our patterns
  if (!href.startsWith('/')) return false;
  
  // Check if it's in our route registry
  const allRoutes = getAllRoutes();
  
  // Allow exact matches
  if (allRoutes.includes(href)) return true;
  
  // Allow parameterized routes (e.g., /admin/students/123)
  const patterns = [
    /^\/dashboard\/[a-z-]+$/,
    /^\/dashboard\/[a-z-]+\/[a-zA-Z0-9-]+$/,
    /^\/tutor\/[a-z-]+$/,
    /^\/tutor\/[a-z-]+\/[a-zA-Z0-9-]+$/,
    /^\/admin\/[a-z-]+$/,
    /^\/admin\/[a-z-]+\/[a-zA-Z0-9-]+$/,
    /^\/principal\/[a-z-]+$/,
    /^\/principal\/[a-z-]+\/[a-zA-Z0-9-]+$/,
    /^\/director\/[a-z-]+$/,
    /^\/director\/[a-z-]+\/[a-zA-Z0-9-]+$/,
    /^\/system\/[a-z-]+$/,
    /^\/system\/[a-z-]+\/[a-zA-Z0-9-]+$/,
    /^\/messages\?with=[a-zA-Z0-9-]+$/,
  ];
  
  return patterns.some(pattern => pattern.test(href));
}

function getAllRoutes(): string[] {
  const routesList: string[] = [];
  
  function traverse(obj: any, prefix = '') {
    for (const key in obj) {
      const value = obj[key];
      if (typeof value === 'function') {
        try {
          // Try calling with dummy ID for parameterized routes
          const result = value('test-id');
          if (typeof result === 'string') {
            routesList.push(result.replace('test-id', '[id]'));
          }
        } catch {
          // Try without params
          try {
            const result = value();
            if (typeof result === 'string') {
              routesList.push(result);
            }
          } catch {}
        }
      } else if (typeof value === 'object') {
        traverse(value, prefix + key + '.');
      }
    }
  }
  
  traverse(routes);
  return routesList;
}
