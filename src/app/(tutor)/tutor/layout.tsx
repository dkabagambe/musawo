import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import AppShell, { NavItem } from "@/components/ui/AppShell";
import { AuthenticatedThemeProvider } from "@/components/ui/AuthenticatedThemeProvider";
import { ThemeSync } from "@/components/ui/ThemeSync";
import { can } from "@/lib/rbac";
import { getInitials } from "@/lib/utils/initials";
import {
  LayoutDashboard, BookOpen, Video, Calendar, CheckSquare, FileText,
  ClipboardList, BarChart, Megaphone, BarChart2, Bell, User, Users, MessageSquare, LifeBuoy,
  Mail,
} from "lucide-react";

const NAV: NavItem[] = [
  { href: "/tutor",               label: "Dashboard",      icon: <LayoutDashboard className="w-4 h-4" />, group: "general" },
  { href: "/tutor/courses",       label: "My Courses",     icon: <BookOpen className="w-4 h-4" />, group: "teaching" },
  { href: "/tutor/classes",       label: "My Classes",     icon: <Video className="w-4 h-4" />, group: "teaching" },
  { href: "/tutor/timetable",     label: "Timetable",      icon: <Calendar className="w-4 h-4" />, group: "teaching" },
  { href: "/tutor/materials",     label: "Learning Materials", icon: <FileText className="w-4 h-4" />, group: "teaching" },
  { href: "/tutor/students",      label: "Students",       icon: <Users className="w-4 h-4" />, group: "students" },
  { href: "/tutor/attendance",    label: "Attendance",     icon: <CheckSquare className="w-4 h-4" />, group: "students" },
  { href: "/tutor/assignments",   label: "Assignments",    icon: <ClipboardList className="w-4 h-4" />, group: "assessment" },
  { href: "/tutor/exams",         label: "Examinations",   icon: <ClipboardList className="w-4 h-4" />, group: "assessment" },
  { href: "/tutor/results",       label: "Marks & Results", icon: <BarChart className="w-4 h-4" />, group: "assessment" },
  { href: "/tutor/reports",       label: "Reports",        icon: <BarChart2 className="w-4 h-4" />, group: "assessment" },
  { href: "/tutor/announcements", label: "Announcements",  icon: <Megaphone className="w-4 h-4" />, group: "communication" },
  { href: "/tutor/messages",     label: "Messages",      icon: <Mail className="w-4 h-4" />, group: "communication" },
  { href: "/tutor/forum",         label: "Discussion Forum", icon: <MessageSquare className="w-4 h-4" />, group: "communication" },
  { href: "/tutor/notifications", label: "Notifications",  icon: <Bell className="w-4 h-4" />, group: "communication" },
  { href: "/tutor/profile",       label: "Profile",        icon: <User className="w-4 h-4" />, group: "general" },
  { href: "/tutor/support",       label: "Support",        icon: <LifeBuoy className="w-4 h-4" />, group: "communication" },
];

const TABS = ["general", "teaching", "students", "assessment", "communication"] as const;

export default async function TutorLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "classes.view")) redirect("/dashboard");
  const name = session.user.name ?? "Instructor";
  const { db } = await import("@/lib/db");
  const dbUser = await db.user.findUnique({ where: { id: session.user.id }, select: { avatarUrl: true, themePreference: true } });
  return (
    <AuthenticatedThemeProvider>
      <AppShell
        nav={NAV}
        role="Instructor"
        permissionRole={session.user.role}
        userName={name}
        userInitial={getInitials(name)}
        userAvatarUrl={dbUser?.avatarUrl ?? null}
        tabs={[...TABS]}
      >
        <ThemeSync initialTheme={dbUser?.themePreference ?? "system"} />
        {children}
      </AppShell>
    </AuthenticatedThemeProvider>
  );
}
