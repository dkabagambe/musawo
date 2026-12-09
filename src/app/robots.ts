import type { MetadataRoute } from "next";
import { isProduction } from "@/lib/env";

// Force runtime evaluation so the same build works across environments.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  // Check if we're in production based on APP_ENV or the AUTH_URL domain
  const authUrl = process.env.AUTH_URL ?? "";
  const isProductionDomain = 
    authUrl.includes("mtc.ac.ug") || 
    authUrl.includes("musawo.ug") ||
    authUrl.includes("musawotraining.ug");
  
  const shouldAllow = isProduction() || isProductionDomain;

  if (shouldAllow) {
    return {
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${authUrl}/sitemap.xml`,
    };
  }

  // Staging / development: disallow everything
  return {
    rules: { userAgent: "*", disallow: "/" },
  };
}
