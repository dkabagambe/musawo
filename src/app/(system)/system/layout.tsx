import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { AuthenticatedThemeProvider } from "@/components/ui/AuthenticatedThemeProvider";
import { ThemeSync } from "@/components/ui/ThemeSync";
import ITAdminShell from "./ITAdminShell";

const TABS = ["general", "system", "logs"] as const;

export default async function SystemLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "integrations.edit")) redirect("/login");
  const name = session.user.name ?? "IT Admin";
  const dbUser = await db.user.findUnique({
    where: { id: session.user.id },
    select: { avatarUrl: true, themePreference: true },
  });
  
  return (
    <AuthenticatedThemeProvider>
      <ITAdminShell userName={name} userAvatarUrl={dbUser?.avatarUrl ?? null}>
        <ThemeSync initialTheme={dbUser?.themePreference ?? "system"} />
        {children}
      </ITAdminShell>
    </AuthenticatedThemeProvider>
  );
}