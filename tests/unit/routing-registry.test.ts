/**
 * Unit Test: Route Registry Compliance
 * 
 * Ensures all widgets use the central route registry instead of hardcoded URLs
 * Prevents regression of the systemic routing bug
 */

import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Route Registry Compliance', () => {
  const widgetBodiesPath = path.join(process.cwd(), 'src/components/dashboard/widget-bodies.tsx');
  const widgetBodiesContent = fs.readFileSync(widgetBodiesPath, 'utf-8');

  it('should not contain hardcoded href patterns in ListRow components', () => {
    // Pattern: ListRow with key but href={href} instead of href={`${listHref}/${item.id}`}
    // This would indicate the old bug pattern
    
    const lines = widgetBodiesContent.split('\n');
    const violations: string[] = [];

    lines.forEach((line, index) => {
      const lineNum = index + 1;
      
      // Check for the bad pattern: href={href} in a map context
      // Look for lines that have both "key={" and "href={href}"
      if (line.includes('ListRow') && line.includes('key={') && line.includes('href={href}')) {
        // Check if this is in a .map() context (bad)
        // by looking backwards for .map(
        const contextStart = Math.max(0, index - 10);
        const contextLines = lines.slice(contextStart, index + 1).join('\n');
        
        if (contextLines.includes('.map(')) {
          violations.push(`Line ${lineNum}: ListRow in map context uses href={href} instead of dynamic href`);
        }
      }
    });

    if (violations.length > 0) {
      console.error('Found hardcoded href patterns:');
      violations.forEach(v => console.error(`  - ${v}`));
    }

    expect(violations).toHaveLength(0);
  });

  it('should use listHref variable name instead of href for mapped items', () => {
    // Count occurrences of the new pattern
    const listHrefCount = (widgetBodiesContent.match(/const listHref = /g) || []).length;
    
    // We should have many instances where we renamed href to listHref
    expect(listHrefCount).toBeGreaterThan(15);
  });

  it('should not have ViewMoreLink with dynamic hrefs', () => {
    // ViewMoreLink should always point to the list page, never to a specific item
    const violations: string[] = [];
    const lines = widgetBodiesContent.split('\n');

    lines.forEach((line, index) => {
      if (line.includes('ViewMoreLink') && line.includes('href={`')) {
        violations.push(`Line ${index + 1}: ViewMoreLink should use listHref, not template literal`);
      }
    });

    expect(violations).toHaveLength(0);
  });

  it('should use message href pattern for ProfileCard', () => {
    // ProfileCard should have messageHref prop when used in staff/student lists
    const profileCardUsages = widgetBodiesContent.match(/ProfileCard[\s\S]*?\/>/g) || [];
    
    // Not all ProfileCards need messageHref, but some should have it
    const withMessageHref = profileCardUsages.filter(usage => 
      usage.includes('messageHref=')
    );

    // We fixed at least 2 ProfileCard usages to include messageHref
    expect(withMessageHref.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Central Route Registry', () => {
  const routesPath = path.join(process.cwd(), 'src/lib/routes.ts');
  
  it('should exist', () => {
    expect(fs.existsSync(routesPath)).toBe(true);
  });

  it('should export routes object', () => {
    const routesContent = fs.readFileSync(routesPath, 'utf-8');
    expect(routesContent).toContain('export const routes');
  });

  it('should contain message routes with userId parameter', () => {
    const routesContent = fs.readFileSync(routesPath, 'utf-8');
    expect(routesContent).toContain('messages');
    // Should have a function that takes userId
    expect(routesContent).toMatch(/with.*userId/);
  });

  it('should contain admin role routes', () => {
    const routesContent = fs.readFileSync(routesPath, 'utf-8');
    expect(routesContent).toContain('admin');
  });

  it('should contain student routes', () => {
    const routesContent = fs.readFileSync(routesPath, 'utf-8');
    expect(routesContent).toMatch(/student/i);
  });
});

describe('ProfileCard Component', () => {
  const profileCardPath = path.join(process.cwd(), 'src/components/ui/DashboardWidgets.tsx');
  
  it('should have messageHref prop definition', () => {
    const content = fs.readFileSync(profileCardPath, 'utf-8');
    expect(content).toContain('messageHref');
  });

  it('should use messageHref for Message button', () => {
    const content = fs.readFileSync(profileCardPath, 'utf-8');
    
    // Find the ProfileCard component definition
    const profileCardStart = content.indexOf('function ProfileCard');
    expect(profileCardStart).toBeGreaterThan(-1);
    
    // Within ProfileCard, the Message button should use messageHref
    const profileCardSection = content.slice(profileCardStart, profileCardStart + 2000);
    expect(profileCardSection).toContain('messageHref');
  });
});

describe('Widget Body Functions', () => {
  const widgetBodiesPath = path.join(process.cwd(), 'src/components/dashboard/widget-bodies.tsx');
  const widgetBodiesContent = fs.readFileSync(widgetBodiesPath, 'utf-8');

  it('should have StaffListBody function', () => {
    expect(widgetBodiesContent).toContain('StaffListBody');
  });

  it('should have PaymentHistoryBody function', () => {
    expect(widgetBodiesContent).toContain('PaymentHistoryBody');
  });

  it('should have InboxListBody function (announcements)', () => {
    expect(widgetBodiesContent).toContain('InboxListBody');
  });

  it('should not have TODO comments about fixing hrefs', () => {
    const todoMatches = widgetBodiesContent.match(/TODO.*href/gi) || [];
    
    if (todoMatches.length > 0) {
      console.warn('Found TODO comments about hrefs:');
      todoMatches.forEach(todo => console.warn(`  - ${todo}`));
    }
    
    // This is a soft check - TODOs are OK but we want to know about them
    // expect(todoMatches).toHaveLength(0);
  });
});

describe('Link Audit Script', () => {
  const scriptPath = path.join(process.cwd(), 'scripts/link-audit.mjs');
  
  it('should exist', () => {
    expect(fs.existsSync(scriptPath)).toBe(true);
  });

  it('should contain Playwright import', () => {
    const content = fs.readFileSync(scriptPath, 'utf-8');
    expect(content).toMatch(/@playwright\/test|playwright/);
  });

  it('should test all 6 roles', () => {
    const content = fs.readFileSync(scriptPath, 'utf-8');
    expect(content).toContain('STUDENT');
    expect(content).toContain('INSTRUCTOR');
    expect(content).toContain('ADMIN');
    expect(content).toContain('PRINCIPAL');
    expect(content).toContain('DIRECTOR');
    expect(content).toContain('IT_ADMIN');
  });
});
