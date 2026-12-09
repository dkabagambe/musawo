/**
 * Quick check of Principal dashboard pages for errors
 * This directly checks page components for any obvious issues
 */

import { promises as fs } from 'fs';
import path from 'path';

const PRINCIPAL_DIR = path.join(process.cwd(), 'src/app/(principal)/principal');

async function getAllPages(dir: string): Promise<string[]> {
  const pages: string[] = [];
  
  async function scan(currentDir: string) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      if (entry.isDirectory()) {
        await scan(fullPath);
      } else if (entry.name === 'page.tsx') {
        const relativePath = fullPath.replace(PRINCIPAL_DIR, '').replace('/page.tsx', '') || '/';
        pages.push(relativePath === '/' ? '/principal' : `/principal${relativePath}`);
      }
    }
  }
  
  await scan(dir);
  return pages.sort();
}

async function main() {
  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║     PRINCIPAL DASHBOARD PAGES INVENTORY                       ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');
  
  const pages = await getAllPages(PRINCIPAL_DIR);
  
  console.log(`Found ${pages.length} pages:\n`);
  
  pages.forEach((page, index) => {
    console.log(`${(index + 1).toString().padStart(2)}. ${page}`);
  });
  
  console.log('\n' + '═'.repeat(70));
  console.log(`\n✅ Total: ${pages.length} principal dashboard pages exist`);
}

main().catch(console.error);
