/**
 * DemoBanner - shown at the top of every page when SHOW_DEMO_BANNER=true.
 * Server component; reads setting from database at request time.
 */
import { getAppEnv } from "@/lib/env";
import { db } from "@/lib/db";
import DemoBannerClient from "./DemoBannerClient";

export const BANNER_H = 28;

export default async function DemoBanner() {
  const env = getAppEnv();
  
  // Check if banner is enabled via site setting
  const setting = await db.siteSetting.findUnique({
    where: { key: "feature.SHOW_DEMO_BANNER" },
  });
  const showBanner = setting?.value === "true";
  
  if (!showBanner) return null;

  const label = env === "staging" ? "Staging demo" : "Development";

  return <DemoBannerClient label={label} />;
}
