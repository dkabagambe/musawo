import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { AuthenticatedThemeProvider } from "@/components/ui/AuthenticatedThemeProvider";
import { ThemeSync } from "@/components/ui/ThemeSync";
import AppShell, { NavItem } from "@/components/ui/AppShell";
import { getInitials } from "@/lib/utils/initials";
import {
  Monitor,
  AlertTriangle,
  LifeBuoy,
  Clock,
  Mail,
  Database,
  HardDrive,
  Shield,
  Users,
  Key,
  Settings,
  Plug,
  Power,
  Flag,
  FileText,
  User,
  BarChart2,
  Zap,
  LayoutDashboard,
} from "lucide-react";

const NAV: Array<{ item: NavItem; permission: Parameters<typeof can>[1] }> = [
  // ── Overview ────────────────────────────────────────────────────
  {
    item: { href: "/system", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" />, group: "Overview" },
    permission: "integrations.edit",
  },
  {
    item: { href: "/system/health", label: "System Health", icon: <Monitor className="w-4 h-4" />, group: "Overview" },
    permission: "health.view",
  },
  {
    item: { href: "/system/performance", label: "Performance", icon: <Zap className="w-4 h-4" />, group: "Overview" },
    permission: "health.view",
  },
  {
    item: { href: "/system/alerts", label: "Alerts", icon: <AlertTriangle className="w-4 h-4" />, group: "Overview" },
    permission: "health.view",
  },
  // ── Operations ──────────────────────────────────────────────────
  {
    item: { href: "/system/support", label: "Support Tickets", icon: <LifeBuoy className="w-4 h-4" />, group: "Operations" },
    permission: "support.manage",
  },
  {
    item: { href: "/system/jobs", label: "Scheduled Jobs", icon: <Clock className="w-4 h-4" />, group: "Operations" },
    permission: "integrations.edit",
  },
  {
    item: { href: "/system/email-sms-queue", label: "Email and SMS Queue", icon: <Mail className="w-4 h-4" />, group: "Operations" },
    permission: "integrations.edit",
  },
  // ── Data Safety ─────────────────────────────────────────────────
  {
    item: { href: "/system/backups", label: "Backups", icon: <Database className="w-4 h-4" />, group: "Data Safety" },
    permission: "backups.manage",
  },
  {
    item: { href: "/system/database", label: "Database", icon: <Database className="w-4 h-4" />, group: "Data Safety" },
    permission: "integrations.edit",
  },
  {
    item: { href: "/system/storage", label: "Storage", icon: <HardDrive className="w-4 h-4" />, group: "Data Safety" },
    permission: "integrations.edit",
  },
  // ── Security ────────────────────────────────────────────────────
  {
    item: { href: "/system/security-events", label: "Security Events", icon: <Shield className="w-4 h-4" />, group: "Security" },
    permission: "integrations.edit",
  },
  {
    item: { href: "/system/accounts", label: "Account Support", icon: <Users className="w-4 h-4" />, group: "Security" },
    permission: "integrations.edit",
  },
  {
    item: { href: "/system/break-glass", label: "Break-glass Requests", icon: <Key className="w-4 h-4" />, group: "Security" },
    permission: "integrations.edit",
  },
  // ── Configuration ───────────────────────────────────────────────
  {
    item: { href: "/system/settings", label: "Settings", icon: <Settings className="w-4 h-4" />, group: "Configuration" },
    permission: "settings.view",
  },
  {
    item: { href: "/system/integrations", label: "Integrations", icon: <Plug className="w-4 h-4" />, group: "Configuration" },
    permission: "integrations.edit",
  },
  {
    item: { href: "/system/feature-flags", label: "Feature Flags", icon: <Flag className="w-4 h-4" />, group: "Configuration" },
    permission: "integrations.edit",
  },
  {
    item: { href: "/system/maintenance", label: "Maintenance Mode", icon: <Power className="w-4 h-4" />, group: "Configuration" },
    permission: "integrations.edit",
  },
  // ── Logs ────────────────────────────────────────────────────────
  {
    item: { href: "/system/audit", label: "Audit Events", icon: <FileText className="w-4 h-4" />, group: "Logs" },
    permission: "audit.view",
  },
  {
    item: { href: "/system/logs", label: "System Logs", icon: <BarChart2 className="w-4 h-4" />, group: "Logs" },
    permission: "integrations.edit",
  },
  // ── Account ─────────────────────────────────────────────────────
  {
    item: { href: "/system/profile", label: "Profile", icon: <User className="w-4 h-4" />, group: "Support and Account" },
    permission: "integrations.edit",
  },
];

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
      <AppShell
        nav={NAV.filter(({ permission }) => can(session.user.role, permission)).map(({ item }) => item)}
        role="IT Admin"
        permissionRole={session.user.role}
        userName={name}
        userInitial={getInitials(name)}
        userAvatarUrl={dbUser?.avatarUrl ?? null}
        accentClass="bg-blue-600"
      >
        <ThemeSync initialTheme={dbUser?.themePreference ?? "system"} />
        {children}
      </AppShell>
    </AuthenticatedThemeProvider>
  );
}