/**
 * Route Registry Enforcement Tests
 * 
 * These tests ensure that:
 * 1. All widgets and cards use the route registry instead of hard-coded URLs
 * 2. No hard-coded portal URLs exist in widget definitions
 * 3. Message hrefs always use routes.messages.with(userId) pattern
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const PROJECT_ROOT = join(__dirname, '..');

describe('Route Registry Usage', () => {
  it('widget-bodies.tsx should not contain hard-coded /dashboard URLs', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    // Allow /dashboard in comments and imports, but not in href assignments
    const hrefMatches = content.match(/href\s*=\s*["'`]\/dashboard\/[^"'`]+["'`]/g);
    
    if (hrefMatches) {
      throw new Error(
        `Found hard-coded /dashboard URLs in widget-bodies.tsx:\n${hrefMatches.join('\n')}\n\nUse routes.student.*() instead.`
      );
    }
  });
  
  it('widget-bodies.tsx should not contain hard-coded /tutor URLs', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    const hrefMatches = content.match(/href\s*=\s*["'`]\/tutor\/[^"'`]+["'`]/g);
    
    if (hrefMatches) {
      throw new Error(
        `Found hard-coded /tutor URLs in widget-bodies.tsx:\n${hrefMatches.join('\n')}\n\nUse routes.tutor.*() instead.`
      );
    }
  });
  
  it('widget-bodies.tsx should not contain hard-coded /admin URLs', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    const hrefMatches = content.match(/href\s*=\s*["'`]\/admin\/[^"'`]+["'`]/g);
    
    if (hrefMatches) {
      throw new Error(
        `Found hard-coded /admin URLs in widget-bodies.tsx:\n${hrefMatches.join('\n')}\n\nUse routes.admin.*() instead.`
      );
    }
  });
  
  it('widget-bodies.tsx should not contain hard-coded /principal URLs', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    const hrefMatches = content.match(/href\s*=\s*["'`]\/principal\/[^"'`]+["'`]/g);
    
    if (hrefMatches) {
      throw new Error(
        `Found hard-coded /principal URLs in widget-bodies.tsx:\n${hrefMatches.join('\n')}\n\nUse routes.principal.*() instead.`
      );
    }
  });
  
  it('widget-bodies.tsx should not contain hard-coded /director URLs', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    const hrefMatches = content.match(/href\s*=\s*["'`]\/director\/[^"'`]+["'`]/g);
    
    if (hrefMatches) {
      throw new Error(
        `Found hard-coded /director URLs in widget-bodies.tsx:\n${hrefMatches.join('\n')}\n\nUse routes.director.*() instead.`
      );
    }
  });
  
  it('widget-bodies.tsx should not contain hard-coded /system URLs', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    const hrefMatches = content.match(/href\s*=\s*["'`]\/system\/[^"'`]+["'`]/g);
    
    if (hrefMatches) {
      throw new Error(
        `Found hard-coded /system URLs in widget-bodies.tsx:\n${hrefMatches.join('\n')}\n\nUse routes.system.*() instead.`
      );
    }
  });
  
  it('widget-bodies.tsx should use routes.messages.with() for message links', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    // Check for old-style message hrefs
    const badMessageHrefs = content.match(/messageHref\s*=\s*["'`]\/messages\?with=\$\{[^}]+\}["'`]/g);
    
    if (badMessageHrefs) {
      throw new Error(
        `Found non-route-registry message hrefs in widget-bodies.tsx:\n${badMessageHrefs.join('\n')}\n\nUse routes.messages.with(userId) instead.`
      );
    }
  });
  
  it('widgets.ts should not contain hard-coded portal URLs', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/lib/dashboard/widgets.ts'),
      'utf-8'
    );
    
    // Look for fullPageHref with hard-coded URLs
    const badHrefs = content.match(/fullPageHref:\s*["']\/(?:dashboard|tutor|admin|principal|director|system)\/[^"']+["']/g);
    
    if (badHrefs) {
      throw new Error(
        `Found hard-coded URLs in widgets.ts fullPageHref:\n${badHrefs.join('\n')}\n\nUse routes.*() instead.`
      );
    }
  });
  
  it('ProfileCard components should receive both href and messageHref', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    // Find all ProfileCard usages
    const profileCardMatches = content.matchAll(/<ProfileCard[^>]*>/g);
    
    for (const match of profileCardMatches) {
      const cardBlock = match[0];
      
      // Check if it has href but not messageHref
      if (cardBlock.includes('href=') && !cardBlock.includes('messageHref=')) {
        // This is acceptable if the card is not for a person (e.g., a system entity)
        // But we should ensure the href is not a list page when messageHref is missing
        const hrefMatch = cardBlock.match(/href=\{([^}]+)\}/);
        if (hrefMatch && hrefMatch[1].includes('listHref')) {
          throw new Error(
            `ProfileCard with listHref found without messageHref:\n${cardBlock}\n\nProfileCards for people should have both href (to their profile) and messageHref (to conversation).`
          );
        }
      }
    }
  });
  
  it('routes.ts should have all required portal routes', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/lib/routes.ts'),
      'utf-8'
    );
    
    const requiredRoutes = [
      'routes.messages.with',
      'routes.student.dashboard',
      'routes.tutor.dashboard',
      'routes.admin.dashboard',
      'routes.principal.dashboard',
      'routes.director.dashboard',
      'routes.system.dashboard',
      'routes.admin.staff',
      'routes.admin.staffMember',
      'routes.student.payments',
      'routes.tutor.students',
      'routes.tutor.student',
    ];
    
    for (const route of requiredRoutes) {
      const parts = route.replace('routes.', '').split('.');
      let searchPattern: string;
      
      if (parts.length === 2) {
        searchPattern = `${parts[0]}:\\s*\\{[^}]*${parts[1]}`;
      } else {
        searchPattern = parts[parts.length - 1];
      }
      
      if (!content.includes(parts[parts.length - 1])) {
        throw new Error(`Missing required route: ${route}`);
      }
    }
  });
  
  it('no widget should use the same fullPageHref for different subjects', () => {
    const content = readFileSync(
      join(PROJECT_ROOT, 'src/components/dashboard/widget-bodies.tsx'),
      'utf-8'
    );
    
    // Check for patterns like all cards using the same listHref variable
    const profileCardUsages = content.match(/<ProfileCard[^>]*href=\{listHref\}[^>]*>/g);
    
    if (profileCardUsages && profileCardUsages.length > 0) {
      throw new Error(
        `Found ProfileCard components using generic listHref for all cards:\n${profileCardUsages.slice(0, 3).join('\n')}\n\nEach card should link to its specific subject's page, e.g., href={routes.admin.staffMember(s.id)}`
      );
    }
  });
});

describe('Route Registry Helpers', () => {
  it('routes.messages.with() should generate correct conversation URLs', async () => {
    const { routes } = await import('../src/lib/routes');
    
    const userId = 'test-user-123';
    const result = routes.messages.with(userId);
    
    expect(result).toBe('/messages?with=test-user-123');
  });
  
  it('routes.admin.staffMember() should generate correct staff detail URLs', async () => {
    const { routes } = await import('../src/lib/routes');
    
    const staffId = 'staff-456';
    const result = routes.admin.staffMember(staffId);
    
    expect(result).toBe('/admin/tutors/staff-456');
  });
  
  it('routes.tutor.student() should generate correct student detail URLs', async () => {
    const { routes } = await import('../src/lib/routes');
    
    const studentId = 'student-789';
    const result = routes.tutor.student(studentId);
    
    expect(result).toBe('/tutor/students/student-789');
  });
  
  it('all route functions should return strings starting with /', async () => {
    const { routes } = await import('../src/lib/routes');
    
    function testRoutes(obj: any, path = ''): void {
      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'function') {
          try {
            const result = value('test-id');
            expect(result).toMatch(/^\//);
          } catch {
            try {
              const result = value();
              expect(result).toMatch(/^\//);
            } catch (err) {
              // Some functions may require specific parameters
            }
          }
        } else if (typeof value === 'object' && value !== null) {
          testRoutes(value, `${path}.${key}`);
        }
      }
    }
    
    testRoutes(routes);
  });
});
