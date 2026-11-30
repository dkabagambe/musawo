/**
 * Warmup Script - Pre-warm Vercel cold starts and Neon connections
 *
 * Runs key pages and APIs to trigger:
 * - Vercel function initialization
 * - Neon database connection pooling
 * - Upstash Redis connections
 * - Next.js build/hydration
 *
 * Usage:
 *   npm run warmup
 *
 * Reports:
 *   - Cold start time (first request)
 *   - Warm start times (subsequent requests)
 *   - Total requests made
 */

import https from "https";

const DOMAIN = process.env.WARMUP_DOMAIN || "https://www.mtc.ac.ug";
const REQUESTS = [
  // Public pages (no auth)
  { method: "GET", path: "/", name: "Home page" },
  { method: "GET", path: "/courses", name: "Courses listing" },
  { method: "GET", path: "/apply", name: "Apply form" },
  { method: "GET", path: "/login", name: "Login page" },

  // API health (no auth)
  { method: "GET", path: "/api/health", name: "Health check" },

  // Dashboard placeholder (redirects to login if not auth)
  { method: "GET", path: "/dashboard", name: "Dashboard redirect" },

  // Admin portal (redirects to login if not auth)
  { method: "GET", path: "/admin", name: "Admin portal redirect" },
];

interface RequestResult {
  path: string;
  name: string;
  time: number;
  status: number;
  error?: string;
}

function makeRequest(url: string, timeout = 30000): Promise<{ time: number; status: number; error?: string }> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const req = https.get(url, { timeout }, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        const time = Date.now() - startTime;
        resolve({ time, status: res.statusCode || 0 });
      });
    });

    req.on("error", (err) => {
      const time = Date.now() - startTime;
      resolve({ time, status: 0, error: err.message });
    });

    req.on("timeout", () => {
      req.destroy();
      const time = Date.now() - startTime;
      resolve({ time, status: 0, error: "Timeout" });
    });
  });
}

async function warmup() {
  console.log(`\n🔥 Warming up ${DOMAIN}...\n`);
  console.log(`Domain: ${DOMAIN}`);
  console.log(`Requests: ${REQUESTS.length}`);
  console.log(`Timeout: 30s per request\n`);

  const results: RequestResult[] = [];
  let coldStart = true;
  let coldStartTime = 0;

  for (const req of REQUESTS) {
    const url = `${DOMAIN}${req.path}`;
    console.log(`📍 ${req.name}...`);

    const { time, status, error } = await makeRequest(url);

    if (error) {
      console.log(`   ❌ Error: ${error} (${time}ms)`);
    } else {
      console.log(`   ✓ ${status} (${time}ms)`);

      if (coldStart && time > 500) {
        coldStartTime = time;
        coldStart = false;
        console.log(`   🧊 Cold start: ${coldStartTime}ms`);
      }
    }

    results.push({
      path: req.path,
      name: req.name,
      time,
      status,
      error,
    });

    // Small delay between requests to avoid overwhelming the server
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Summary
  console.log("\n📊 Warmup Summary");
  console.log("─".repeat(60));

  const successCount = results.filter((r) => !r.error).length;
  const totalTime = results.reduce((sum, r) => sum + r.time, 0);
  const avgTime = Math.round(totalTime / results.length);
  const minTime = Math.min(...results.map((r) => r.time));
  const maxTime = Math.max(...results.map((r) => r.time));

  console.log(`Total requests: ${results.length}`);
  console.log(`Successful: ${successCount}/${results.length}`);
  console.log(`Total time: ${totalTime}ms`);
  console.log(`Average: ${avgTime}ms`);
  console.log(`Min: ${minTime}ms (fastest)`);
  console.log(`Max: ${maxTime}ms (slowest)`);

  if (coldStartTime > 0) {
    console.log(`Cold start: ${coldStartTime}ms`);
    const avgWarmTime = Math.round(
      results.filter((r) => r.time !== coldStartTime).reduce((sum, r) => sum + r.time, 0) /
        (results.length - 1)
    );
    console.log(`Warm start: ~${avgWarmTime}ms (average)`);
  }

  console.log("\n✨ Warmup complete! Ready for demo.\n");

  if (successCount < results.length) {
    console.log("⚠️  Some requests failed:");
    results.filter((r) => r.error).forEach((r) => {
      console.log(`   ${r.name}: ${r.error}`);
    });
    process.exit(1);
  }
}

warmup().catch((err) => {
  console.error("❌ Warmup failed:", err);
  process.exit(1);
});
