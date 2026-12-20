"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { filterNavByPermission } from "@/lib/rbac/navigation";
import type { DashboardTab } from "@/lib/dashboard/widgets";
import {
  DashboardPageHeader,
  DashboardPreferenceProvider,
  WidgetCustomizer,
} from "@/components/ui/DashboardWidgets";
import type { UserRole } from "@prisma/client";
import { getFirstName } from "@/lib/utils/initials";
import {
  ArrowLeftRight,
  BookOpen,
  Building2,
  Bell,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileSearch,
  GraduationCap,
  Layers,
  LifeBuoy,
  LayoutDashboard as LayoutDashboardIcon,
  LogOut,
  Mail,
  Menu,
  MoreHorizontal,
  Settings2,
  SlidersHorizontal,
  ShieldCheck,
  Settings,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useUnreadMessageCount } from "@/hooks/useUnreadMessageCount";
import { useUnreadNotificationCount } from "@/hooks/useUnreadNotificationCount";
import { getInitials } from "@/lib/utils/initials";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  group?: string;
  permission?: string;
}

interface AppShellProps {
  children: React.ReactNode;
  nav: NavItem[];
  role: string;
  permissionRole: UserRole;
  userName: string;
  userInitial: string;
  userAvatarUrl?: string | null;
  /**
   * Optional full display name to show in the sidebar user block (e.g. "Dr. Mathias Senyondo").
   * When provided, this is shown in the sidebar while `userName` feeds the greeting ("Hello Mathias!").
   * When absent, `userName` is used for both.
   */
  userDisplayName?: string;
  accentClass?: string;
  tabs?: DashboardTab[];
}

function titleFor(pathname: string, nav: NavItem[]) {
  if (pathname === nav[0]?.href) return "Dashboard";
  const current = [...nav]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
  
  // For tutor teaching pages, show group name "Teaching" instead of page name
  if ((pathname.startsWith("/tutor/courses") || pathname.startsWith("/tutor/classes")) && current?.group === "teaching") {
    return "Teaching";
  }
  
  return current?.label ?? "Dashboard";
}

function dashboardGroup(href: string, root: string): DashboardTab {
  const relative =
    href === root ? "" : href.slice(root.length).replace(/^\//, "");
  const section = relative.split("/")[0];
  const groupsByRoot: Record<string, Record<string, DashboardTab>> = {
    "/dashboard": {
      courses: "studies",
      gradebook: "studies",
      results: "studies",
      assignments: "studies",
      forum: "studies",
      payments: "finance",
      recordings: "classes",
    },
    "/tutor": {
      courses: "teaching",
      materials: "teaching",
      classes: "teaching",
      students: "students",
      exams: "assessment",
      attendance: "assessment",
      announcements: "support",
    },
    "/registrar": {
      applications: "admissions",
      students: "students",
      enrolments: "academics",
      results: "academics",
      graduands: "academics",
      audit: "reports",
    },
    "/principal": {
      courses: "academics",
      students: "academics",
      results: "academics",
      graduands: "academics",
      reports: "reports",
      audit: "reports",
    },
    "/deputy": {
      students: "academics",
      timetable: "academics",
      complaints: "support",
      reports: "reports",
      policies: "support",
    },
    "/finance": {
      payments: "payments",
      ledger: "reconciliation",
      approvals: "payments",
    },
    "/bursar": {
      payments: "payments",
      ledger: "reconciliation",
      approvals: "payments",
    },
    "/admin": {
      courses: "academics",
      students: "students",
      tutors: "staff",
      intakes: "academics",
      payments: "finance",
      reports: "reports",
      settings: "settings",
      audit: "audit",
      "partner-pages": "settings",
    },
    "/director": {
      approvals: "approvals",
      finance: "finance",
      staff: "staff",
      roles: "staff",
      "access-review": "staff",
      graduates: "academics",
      policies: "reports",
      audit: "reports",
      admin: "staff",
    },
    "/board": { reports: "reports", policies: "audit", graduates: "academics" },
    "/auditor": {
      students: "audit",
      audit: "audit",
      reports: "reports",
      policies: "audit",
    },
    "/system": { settings: "system", audit: "logs" },
  };
  return groupsByRoot[root]?.[section] ?? "general";
}

/** Override display names for sidebar group headers (separate from tab labels). */
const SIDEBAR_GROUP_NAMES: Record<string, string> = {
  general: "Overview",
  overview: "Overview",
  learning: "Learning",
  classes: "Classes",
  finance: "Finance",
  people: "People",
  academics: "Academics",
  assessment: "Assessment",
  operations: "Operations",
  governance: "Governance",
  communication: "Communication",
  account: "Account",
  system: "System",
  logs: "Logs",
};

const TAB_LABELS: Record<DashboardTab, string> = {
  general: "General",
  overview: "Overview",
  studies: "Studies",
  finance: "Finance",
  classes: "Classes",
  teaching: "Teaching",
  students: "Students",
  assessment: "Assessment",
  communication: "Communication",
  support: "Support",
  timetable: "Timetable",
  leave: "Leave",
  materials: "Materials",
  learning: "Learning",
  admissions: "Admissions",
  academics: "Academics",
  operations: "Operations",
  approvals: "Approvals",
  reports: "Reports",
  payments: "Payments",
  reconciliation: "Reconciliation",
  staff: "Staff",
  settings: "Settings",
  audit: "Audit",
  system: "System",
  logs: "Logs",
  policies: "Policies",
};

function groupIcon(group: string) {
  const props = { size: 18, "aria-hidden": true as const };
  switch (group) {
    case "general":
    case "overview":
      return <LayoutDashboardIcon {...props} />;
    case "people":
      return <Users {...props} />;
    case "teaching":
      return <GraduationCap {...props} />;
    case "assessment":
      return <ClipboardCheck {...props} />;
    case "operations":
      return <Settings2 {...props} />;
    case "communication":
      return <Mail {...props} />;
    case "support":
      return <LifeBuoy {...props} />;
    case "students":
      return <UserRound {...props} />;
    case "studies":
      return <BookOpen {...props} />;
    case "learning":
      return <BookOpen {...props} />;
    case "classes":
      return <CalendarDays {...props} />;
    case "finance":
    case "payments":
      return <Wallet {...props} />;
    case "reconciliation":
      return <ArrowLeftRight {...props} />;
    case "admissions":
      return <ClipboardList {...props} />;
    case "academics":
      return <Building2 {...props} />;
    case "reports":
      return <FileSearch {...props} />;
    case "audit":
      return <ShieldCheck {...props} />;
    case "staff":
      return <Users {...props} />;
    case "settings":
      return <SlidersHorizontal {...props} />;
    case "system":
      return <Settings2 {...props} />;
    case "account":
      return <UserRound {...props} />;
    default:
      return <Layers {...props} />;
  }
}

export function Sidebar({
  nav,
  pathname,
  userName,
  userInitial,
  userAvatarUrl,
  role,
  collapsed,
  onToggle,
  onNavigate,
}: {
  nav: NavItem[];
  pathname: string;
  userName: string;
  userInitial: string;
  userAvatarUrl?: string | null;
  role: string;
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [userAvatarUrl]);

  const grouped = useMemo(() => {
    const map = new Map<string, NavItem[]>();
    nav.forEach((item) => {
      const group = item.group ?? dashboardGroup(item.href, nav[0]?.href ?? "");
      map.set(group, [...(map.get(group) ?? []), item]);
    });
    return Array.from(map.entries());
  }, [nav]);

  const active = (href: string) =>
    href === pathname ||
    (href !== nav[0]?.href && pathname.startsWith(`${href}/`));

  // Find active group to keep it open
  const activeGroup = useMemo(() => {
    for (const [group, items] of grouped) {
      if (items.some((item) => active(item.href))) {
        return group;
      }
    }
    return null;
  }, [grouped, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const [collapsedGroups, setCollapsedGroups] = useState<string[]>(() => {
    // Initially collapse all groups except the active one
    return grouped
      .map(([group]) => group)
      .filter((group) => group !== activeGroup);
  });

  return (
    <aside
      className={`portal-sidebar ${collapsed ? "portal-sidebar-collapsed" : ""}`}
      aria-label="Main sidebar"
    >
      <div className="portal-brand">
        <Link
          href="/"
          className="portal-brand-link"
          aria-label="Musawo Training Center home"
        >
          <span className="portal-logo">
            <Image
              src="/assets/logo-header.png"
              alt="Musawo Training Center"
              width={30}
              height={30}
              priority
            />
          </span>
        </Link>
        <button
          type="button"
          className="portal-icon-button portal-sidebar-toggle"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
        </button>
      </div>

      <nav className="portal-nav">
        {grouped.map(([group, items]) => (
          <section key={group} className="portal-nav-group" aria-label={group}>
            {items.length >= 1 && (
              <button
                type="button"
                className="portal-nav-link portal-nav-parent"
                aria-expanded={!collapsedGroups.includes(group)}
                title={
                  collapsed ? TAB_LABELS[group as DashboardTab] : undefined
                }
                onClick={() =>
                  setCollapsedGroups((current) =>
                    current.includes(group)
                      ? current.filter((value) => value !== group)
                      : [...current, group],
                  )
                }
              >
                <span className="portal-nav-icon" aria-hidden="true">
                  {groupIcon(group)}
                </span>
                <span className="portal-nav-label">
                  {SIDEBAR_GROUP_NAMES[group] ??
                    TAB_LABELS[group as DashboardTab] ??
                    group}
                </span>
                <ChevronRight
                  className={`portal-nav-parent-chevron ${collapsedGroups.includes(group) ? "" : "is-expanded"}`}
                  size={16}
                  aria-hidden="true"
                />
              </button>
            )}
            {!collapsedGroups.includes(group) && (
              <ul className="portal-nav-subitems">
                {items.map((item) => {
                  const selected = active(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        aria-current={selected ? "page" : undefined}
                        className={`portal-nav-link ${selected ? "is-active" : ""}`}
                      >
                        <span className="portal-nav-icon" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="portal-nav-label">{item.label}</span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="portal-nav-badge">
                            {item.badge > 99 ? "99+" : item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ))}
      </nav>

      <div className="portal-user-area">
        {userMenuOpen && (
          <div className="portal-user-menu" role="menu">
            <Link
              href={
                nav.find((item) => /profile/i.test(item.label))?.href ??
                "/dashboard/profile"
              }
              onClick={() => {
                setUserMenuOpen(false);
                onNavigate?.();
              }}
              role="menuitem"
            >
              <UserRound size={16} /> Profile
            </Link>
            <Link
              href="/signout"
              role="menuitem"
              onClick={() => {
                setUserMenuOpen(false);
                onNavigate?.();
              }}
            >
              <LogOut size={16} /> Log out
            </Link>
          </div>
        )}
        <button
          type="button"
          className="portal-user-button"
          onClick={() => setUserMenuOpen((value) => !value)}
          aria-expanded={userMenuOpen}
          aria-haspopup="menu"
          title={collapsed ? userName : undefined}
        >
          <span className="portal-avatar" aria-hidden="true">
            {userAvatarUrl && !avatarError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={userAvatarUrl}
                alt=""
                className="w-full h-full object-cover rounded-full"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <span className="font-semibold leading-none select-none" data-testid="user-initials">
                {getInitials(userName)}
              </span>
            )}
          </span>
          <span className="portal-user-copy">
            <strong>{userName}</strong>
            <small data-testid="role-badge">{role}</small>
          </span>
          <ChevronDown className="portal-user-chevron" size={16} />
        </button>
      </div>
    </aside>
  );
}

export function Topbar({
  title,
  onMenu,
  nav,
  menuButtonRef,
}: {
  title: string;
  onMenu: () => void;
  nav: NavItem[];
  menuButtonRef: React.RefObject<HTMLButtonElement>;
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const unreadMessages = useUnreadMessageCount();
  const unreadNotifications = useUnreadNotificationCount();
  useEffect(() => {
    if (!settingsOpen) return;
    const dismiss = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      )
        setSettingsOpen(false);
    };
    document.addEventListener("mousedown", dismiss);
    return () => document.removeEventListener("mousedown", dismiss);
  }, [settingsOpen]);

  const profile =
    nav.find((item) => /profile/i.test(item.label))?.href ??
    "/dashboard/profile";
  const notifications = nav.find((item) =>
    /notification/i.test(item.label),
  )?.href;
  return (
    <header className="portal-topbar">
      <div className="portal-topbar-title">
        <button
          ref={menuButtonRef}
          type="button"
          className="portal-icon-button portal-mobile-menu"
          onClick={onMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <h1>{title}</h1>
      </div>
      <div className="portal-topbar-actions">
        <ThemeToggle className="portal-topbar-theme-toggle" />
        {/* Unread messages badge in topbar */}
        {(() => {
          const messagesHref = nav.find((item) =>
            /messages/i.test(item.label),
          )?.href;
          return messagesHref ? (
            <Link
              href={messagesHref}
              className="portal-icon-button relative"
              aria-label={
                unreadMessages > 0
                  ? `Messages (${unreadMessages} unread)`
                  : "Messages"
              }
            >
              <Mail size={19} />
              {unreadMessages > 0 && (
                <span
                  className="absolute -top-1 -right-1 bg-danger text-white text-xs font-bold rounded-full min-w-[1.1rem] h-[1.1rem] flex items-center justify-center px-0.5 leading-none"
                  aria-hidden="true"
                >
                  {unreadMessages > 99 ? "99+" : unreadMessages}
                </span>
              )}
            </Link>
          ) : null;
        })()}
        {/* Unread notification bell badge in topbar */}
        {notifications && (
          <Link
            href={notifications}
            className="portal-icon-button relative"
            aria-label={
              unreadNotifications > 0
                ? `Notifications (${unreadNotifications} unread)`
                : "Notifications"
            }
          >
            <Bell size={19} />
            {unreadNotifications > 0 && (
              <span
                className="absolute -top-1 -right-1 bg-danger text-white text-xs font-bold rounded-full min-w-[1.1rem] h-[1.1rem] flex items-center justify-center px-0.5 leading-none"
                aria-hidden="true"
              >
                {unreadNotifications > 99 ? "99+" : unreadNotifications}
              </span>
            )}
          </Link>
        )}
        <div className="portal-settings-wrap" ref={menuRef}>
          <button
            type="button"
            className="portal-settings-button"
            aria-label="Settings"
            aria-expanded={settingsOpen}
            aria-haspopup="menu"
            onClick={() => setSettingsOpen((value) => !value)}
          >
            <Settings size={19} />
          </button>
          {settingsOpen && (
            <div className="portal-settings-menu" role="menu">
              <Link
                href={profile}
                role="menuitem"
                onClick={() => setSettingsOpen(false)}
              >
                <UserRound size={16} /> Profile
              </Link>
              {notifications && (
                <Link
                  href={notifications}
                  role="menuitem"
                  onClick={() => setSettingsOpen(false)}
                >
                  <Bell size={16} /> Notifications settings
                </Link>
              )}
              <Link
                href={`${profile}#password`}
                role="menuitem"
                onClick={() => setSettingsOpen(false)}
              >
                <Settings size={16} /> Change password
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// ── Bottom navigation (mobile only, ≤767px) ──────────────────────────────────
// Dynamic groups based on user role/portal
function getBottomNavGroups(pathname: string): {
  label: string;
  groupKey: string;
  icon: React.ReactNode;
}[] {
  // Tutor portal
  if (pathname.startsWith("/tutor")) {
    return [
      { label: "Dashboard", groupKey: "general", icon: <LayoutDashboardIcon size={22} /> },
      { label: "Teaching", groupKey: "teaching", icon: <GraduationCap size={22} /> },
      { label: "Students", groupKey: "students", icon: <Users size={22} /> },
      { label: "Assessment", groupKey: "assessment", icon: <ClipboardCheck size={22} /> },
      { label: "More", groupKey: "__more__", icon: <MoreHorizontal size={22} /> },
    ];
  }
  
  // Student portal (default)
  return [
    { label: "Dashboard", groupKey: "general", icon: <LayoutDashboardIcon size={22} /> },
    { label: "Classes", groupKey: "classes", icon: <CalendarDays size={22} /> },
    { label: "Learn", groupKey: "learning", icon: <BookOpen size={22} /> },
    { label: "Fees", groupKey: "finance", icon: <Wallet size={22} /> },
    { label: "More", groupKey: "__more__", icon: <MoreHorizontal size={22} /> },
  ];
}

function BottomNav({
  nav,
  pathname,
  onMore,
  drawerOpen,
}: {
  nav: NavItem[];
  pathname: string;
  onMore: () => void;
  drawerOpen?: boolean;
}) {
  const groups = getBottomNavGroups(pathname);
  
  // Find the first href for each group
  const hrefForGroup = (groupKey: string) => {
    const item = nav.find((n) => n.group === groupKey);
    return item?.href ?? null;
  };

  const isGroupActive = (groupKey: string) =>
    nav.some(
      (n) =>
        n.group === groupKey &&
        (n.href === pathname ||
          (n.href !== nav[0]?.href && pathname.startsWith(`${n.href}/`))),
    );

  return (
    <nav 
      className={`portal-bottom-nav ${drawerOpen ? "drawer-open" : ""}`} 
      aria-label="Bottom navigation"
    >
      {groups.map(({ label, groupKey, icon }) => {
        if (groupKey === "__more__") {
          return (
            <button
              key="more"
              type="button"
              className="portal-bottom-nav-item"
              onClick={onMore}
              aria-label="More navigation options"
            >
              <span className="portal-bottom-nav-icon" aria-hidden="true">
                {icon}
              </span>
              <span className="portal-bottom-nav-label">More</span>
            </button>
          );
        }
        const href = hrefForGroup(groupKey);
        if (!href) return null;
        const active = isGroupActive(groupKey);
        return (
          <Link
            key={groupKey}
            href={href}
            className={`portal-bottom-nav-item${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="portal-bottom-nav-icon" aria-hidden="true">
              {icon}
            </span>
            <span className="portal-bottom-nav-label">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppShell({
  children,
  nav,
  role,
  permissionRole,
  userName,
  userInitial,
  userAvatarUrl,
  userDisplayName,
  tabs: tabsProp,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const visibleNav = useMemo(
    () =>
      filterNavByPermission(nav, permissionRole).map((item) => ({
        ...item,
        group: item.group ?? dashboardGroup(item.href, nav[0]?.href ?? ""),
      })),
    [nav, permissionRole],
  );
  const dashboardRoot = visibleNav[0]?.href;
  const isPortalDashboard = pathname === dashboardRoot;
  const dashboardTabs = useMemo(() => {
    // If caller explicitly passes tabs, use those (ensures widget registry alignment)
    if (tabsProp && tabsProp.length > 0) {
      return tabsProp.map((id) => ({ id, label: TAB_LABELS[id] ?? id }));
    }
    // Fallback: derive from nav grouping
    const tabs: DashboardTab[] = [];
    visibleNav.forEach((item) => {
      const tab = item.group as DashboardTab;
      if (!tabs.includes(tab)) tabs.push(tab);
    });
    if (!tabs.includes("general")) tabs.unshift("general");
    return tabs.map((id) => ({ id, label: TAB_LABELS[id] ?? id }));
  }, [visibleNav, tabsProp]);
  const currentTab =
    dashboardTabs.find((tab) => tab.id === searchParams.get("tab"))?.id ??
    "general";

  useEffect(() => {
    visibleNav.forEach((item) => router.prefetch(item.href));
  }, [visibleNav, router]);

  useEffect(() => {
    const beat = () =>
      fetch("/api/presence/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
        keepalive: true,
      }).catch(() => undefined);
    void beat();
    const timer = setInterval(beat, 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);
  // Use a per-portal key so collapsing as tutor doesn't affect other roles
  const storageKey = `mtc-sidebar-collapsed${dashboardRoot ? `-${dashboardRoot.replace(/\//g, "")}` : ""}`;
  useEffect(() => {
    try {
      // Clear the old shared key that caused all roles to collapse together
      localStorage.removeItem("mtc-sidebar-collapsed");
      setCollapsed(localStorage.getItem(storageKey) === "true");
    } catch {
      /* storage can be unavailable */
    }
  }, [storageKey]);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    if (drawerOpen) {
      document.body.classList.add("drawer-overlay-open");
    } else {
      document.body.classList.remove("drawer-overlay-open");
    }
    if (!drawerOpen)
      return () => {
        document.body.style.overflow = "";
        document.body.classList.remove("drawer-overlay-open");
      };
    const dialog = dialogRef.current;
    const first = dialog?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable.at(-1)?.focus();
      }
      if (!event.shiftKey && document.activeElement === focusable.at(-1)) {
        event.preventDefault();
        focusable[0].focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("drawer-overlay-open");
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  const toggleCollapsed = () =>
    setCollapsed((value) => {
      const next = !value;
      try {
        localStorage.setItem(storageKey, String(next));
      } catch {
        /* storage can be unavailable */
      }
      return next;
    });

  return (
    <div className={`portal-shell ${collapsed ? "has-collapsed-sidebar" : ""}`}>
      <div className="portal-desktop-sidebar">
        <Sidebar
          nav={visibleNav}
          pathname={pathname}
          userName={userDisplayName ?? userName}
          userInitial={userInitial}
          userAvatarUrl={userAvatarUrl}
          role={role}
          collapsed={collapsed}
          onToggle={toggleCollapsed}
        />
      </div>
      <div className="portal-main-column">
        <Topbar
          title={titleFor(pathname, visibleNav)}
          nav={visibleNav}
          onMenu={() => setDrawerOpen(true)}
          menuButtonRef={menuButtonRef}
        />
        <main className="portal-main" id="main-content">
          <div className="portal-content portal-content-with-bottom-nav">
            {isPortalDashboard ? (
              <DashboardPreferenceProvider tab={currentTab}>
                <DashboardPageHeader
                  firstName={getFirstName(userName) || "there"}
                  tabs={dashboardTabs}
                  customizer={<WidgetCustomizer tab={currentTab} />}
                />
                {children}
              </DashboardPreferenceProvider>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
      {drawerOpen && (
        <button
          type="button"
          className="portal-scrim"
          aria-label="Close navigation"
          onClick={closeDrawer}
        />
      )}
      <div
        ref={dialogRef}
        className={`portal-mobile-drawer ${drawerOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!drawerOpen}
      >
        <Sidebar
          nav={visibleNav}
          pathname={pathname}
          userName={userDisplayName ?? userName}
          userInitial={userInitial}
          userAvatarUrl={userAvatarUrl}
          role={role}
          collapsed={false}
          onToggle={closeDrawer}
          onNavigate={closeDrawer}
        />
      </div>
      <BottomNav
        nav={visibleNav}
        pathname={pathname}
        onMore={() => setDrawerOpen(true)}
        drawerOpen={drawerOpen}
      />
    </div>
  );
}
