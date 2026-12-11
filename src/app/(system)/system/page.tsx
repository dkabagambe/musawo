import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import {
  Monitor,
  LifeBuoy,
  AlertTriangle,
  Database,
  Users,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  Minus,
  ArrowRight,
  FileText,
  Settings,
} from "lucide-react";
import { getFirstName } from "@/lib/utils/initials";

export const metadata = { title: "IT Admin Dashboard" };
export const dynamic = "force-dynamic";

async function getOpenTicketsCount() {
  try {
    return await db.supportTicket.count({
      where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
    });
  } catch {
    return null;
  }
}

async function getRecentTickets() {
  try {
    return await db.supportTicket.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        subject: true,
        status: true,
        priority: true,
        createdAt: true,
        user: { select: { name: true, role: true } },
      },
    });
  } catch {
    return [];
  }
}

async function getRecentSecurityEvents() {
  try {
    return await db.auditLog.findMany({
      take: 5,
      where: {
        action: {
          in: [
            "LOGIN",
            "LOGOUT",
            "TOTP_ENABLED",
            "TOTP_DISABLED",
            "TOTP_RESET",
            "TOTP_BACKUP_USED",
            "ACCOUNT_SUSPENDED",
            "ROLE_CHANGED",
            "BREAK_GLASS_GRANTED",
          ],
        },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        createdAt: true,
        ip: true,
        actor: { select: { name: true, role: true } },
      },
    });
  } catch {
    return [];
  }
}

async function getLastBackup() {
  try {
    return await db.backupRecord.findFirst({
      orderBy: { startedAt: "desc" },
      select: { status: true, startedAt: true, durationMs: true },
    });
  } catch {
    return null;
  }
}

async function getOnlineUsersCount() {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return await db.platformPresence.count({
      where: { lastSeenAt: { gte: fiveMinutesAgo } },
    });
  } catch {
    return null;
  }
}

async function getLockedAccountsCount() {
  try {
    return await db.user.count({ where: { status: "SUSPENDED" } });
  } catch {
    return null;
  }
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const TICKET_STATUS_STYLES: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  IN_PROGRESS: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  RESOLVED: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  CLOSED: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

const PRIORITY_STYLES: Record<string, string> = {
  URGENT: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  HIGH: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  NORMAL: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  LOW: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

const ACTION_LABELS: Record<string, string> = {
  LOGIN: "Login",
  LOGOUT: "Logout",
  TOTP_ENABLED: "2FA enabled",
  TOTP_DISABLED: "2FA disabled",
  TOTP_RESET: "2FA reset",
  TOTP_BACKUP_USED: "Backup code used",
  ACCOUNT_SUSPENDED: "Account suspended",
  ROLE_CHANGED: "Role changed",
  BREAK_GLASS_GRANTED: "Break-glass granted",
};

export default async function SystemDashboardPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "integrations.edit")) redirect("/login");

  const [openTickets, recentTickets, recentEvents, lastBackup, onlineUsers, lockedAccounts] =
    await Promise.all([
      getOpenTicketsCount(),
      getRecentTickets(),
      getRecentSecurityEvents(),
      getLastBackup(),
      getOnlineUsersCount(),
      getLockedAccountsCount(),
    ]);

  const firstName = getFirstName(session.user.name ?? "IT Admin");

  const backupAgeHours = lastBackup
    ? Math.round((Date.now() - new Date(lastBackup.startedAt).getTime()) / 3600000)
    : null;
  const backupOverdue = backupAgeHours !== null && backupAgeHours > 26;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Hello, {firstName}!
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          IT Admin Dashboard — here is a summary of what needs your attention.
        </p>
      </div>

      {/* Quick Stats — 4 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Open Support Tickets */}
        <Link href="/system/support" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
            <LifeBuoy className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 dark:text-gray-400">Open Tickets</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {openTickets ?? "—"}
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 group-hover:underline">View all</p>
          </div>
        </Link>

        {/* Online Users */}
        <Link href="/system/accounts" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
            <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 dark:text-gray-400">Users Online Now</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {onlineUsers ?? "—"}
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 group-hover:underline">Account support</p>
          </div>
        </Link>

        {/* Suspended Accounts */}
        <Link href="/system/accounts" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${
            (lockedAccounts ?? 0) > 0
              ? "bg-amber-100 dark:bg-amber-900/40"
              : "bg-gray-100 dark:bg-gray-800"
          }`}>
            <Shield className={`w-5 h-5 ${
              (lockedAccounts ?? 0) > 0
                ? "text-amber-600 dark:text-amber-400"
                : "text-gray-500 dark:text-gray-400"
            }`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 dark:text-gray-400">Suspended Accounts</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {lockedAccounts ?? "—"}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 group-hover:underline">View accounts</p>
          </div>
        </Link>

        {/* Last Backup */}
        <Link href="/system/backups" className="card flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${
            !lastBackup ? "bg-gray-100 dark:bg-gray-800" :
            backupOverdue ? "bg-red-100 dark:bg-red-900/40" :
            lastBackup.status === "SUCCESS" ? "bg-green-100 dark:bg-green-900/40" :
            "bg-amber-100 dark:bg-amber-900/40"
          }`}>
            <Database className={`w-5 h-5 ${
              !lastBackup ? "text-gray-400" :
              backupOverdue ? "text-red-600 dark:text-red-400" :
              lastBackup.status === "SUCCESS" ? "text-green-600 dark:text-green-400" :
              "text-amber-600 dark:text-amber-400"
            }`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 dark:text-gray-400">Last Backup</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {!lastBackup
                ? "No record"
                : backupOverdue
                ? <span className="text-red-600 dark:text-red-400">Overdue</span>
                : lastBackup.status === "SUCCESS"
                ? `${backupAgeHours}h ago`
                : lastBackup.status}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 group-hover:underline">
              {lastBackup ? new Date(lastBackup.startedAt).toLocaleDateString("en-UG") : "Check backups"}
            </p>
          </div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            href="/system/accounts"
            className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 text-center hover:border-blue-400 hover:shadow-sm transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-900/60 transition-colors">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Unlock Account</span>
          </Link>

          <Link
            href="/system/health"
            className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 text-center hover:border-green-400 hover:shadow-sm transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center group-hover:bg-green-200 dark:group-hover:bg-green-900/60 transition-colors">
              <Monitor className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Check Health</span>
          </Link>

          <Link
            href="/system/security-events"
            className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 text-center hover:border-amber-400 hover:shadow-sm transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center group-hover:bg-amber-200 dark:group-hover:bg-amber-900/60 transition-colors">
              <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Security Events</span>
          </Link>

          <Link
            href="/system/backups"
            className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 text-center hover:border-purple-400 hover:shadow-sm transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-900/60 transition-colors">
              <Database className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Backups</span>
          </Link>
        </div>
      </div>

      {/* Recent Activity — 2 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Support Tickets */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Recent Support Tickets
            </h2>
            <Link href="/system/support" className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentTickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle className="w-8 h-8 text-green-400 mb-2" />
              <p className="text-sm text-gray-500">No open tickets right now.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTickets.map((ticket) => (
                <Link
                  key={ticket.id}
                  href={`/system/support/${ticket.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {ticket.subject}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {ticket.user?.name ?? "Unknown"} &middot; {formatTimeAgo(new Date(ticket.createdAt))}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${PRIORITY_STYLES[ticket.priority] ?? ""}`}>
                      {ticket.priority}
                    </span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${TICKET_STATUS_STYLES[ticket.status] ?? ""}`}>
                      {ticket.status.replace("_", " ")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Security Events */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Recent Security Events
            </h2>
            <Link href="/system/security-events" className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle className="w-8 h-8 text-green-400 mb-2" />
              <p className="text-sm text-gray-500">No recent security events.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between gap-3 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {ACTION_LABELS[event.action] ?? event.action}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {event.actor?.name ?? "System"} &middot; {event.ip ?? "unknown IP"}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
                    {formatTimeAgo(new Date(event.createdAt))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Useful Links */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-3">
          Useful Links
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href="/system/audit" className="card hover:shadow-md transition-shadow flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Audit Events</p>
              <p className="text-xs text-gray-500">System-level audit trail</p>
            </div>
          </Link>
          <Link href="/system/settings" className="card hover:shadow-md transition-shadow flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
              <Settings className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Settings</p>
              <p className="text-xs text-gray-500">Configure integrations and API keys</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
