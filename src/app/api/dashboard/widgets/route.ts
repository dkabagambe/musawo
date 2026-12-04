import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { DASHBOARD_WIDGETS, type DashboardTab } from "@/lib/dashboard/widgets";

const TABS = new Set<DashboardTab>([
  "general",
  "overview",
  "studies",
  "finance",
  "classes",
  "teaching",
  "students",
  "assessment",
  "communication",
  "support",
  "timetable",
  "materials",
  "learning",
  "admissions",
  "academics",
  "operations",
  "approvals",
  "reports",
  "payments",
  "reconciliation",
  "staff",
  "leave",
  "settings",
  "audit",
  "system",
  "logs",
  "policies",
]);

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const tabValue = new URL(request.url).searchParams.get("tab") ?? "general";
  if (!TABS.has(tabValue as DashboardTab))
    return NextResponse.json({ error: "Invalid tab" }, { status: 400 });
  const tab = tabValue as DashboardTab;
  const allowed = DASHBOARD_WIDGETS.filter(
    (widget) =>
      widget.defaultTab === tab &&
      (!widget.roles || widget.roles.includes(session.user.role)) &&
      can(session.user.role, widget.requiredPermission),
  );
  const saved = await db.dashboardWidgetPreference.findMany({
    where: { userId: session.user.id, tab },
  });
  const preferences = saved.map((item) => [item.widgetId, item] as const);
  const savedById = new Map(preferences);
  const widgetList = allowed.map((widget, position) => {
    const preference = savedById.get(widget.id);
    return {
      ...widget,
      visible: preference?.visible ?? widget.defaultVisible ?? true,
      column: preference?.column ?? widget.defaultColumn,
      // If the user has any saved preference, honour the column choice exactly
      columnPinned: preference != null,
      position: preference?.position ?? position,
    };
  });
  // Sort by saved position so the customizer and dashboard render in user-defined order
  widgetList.sort((a, b) => a.position - b.position);
  return NextResponse.json({ widgets: widgetList });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as {
    tab?: string;
    widgets?: Array<{
      id?: string;
      visible?: boolean;
      column?: number;
      position?: number;
    }>;
  } | null;
  if (
    !body ||
    !TABS.has(body.tab as DashboardTab) ||
    !Array.isArray(body.widgets) ||
    body.widgets.length > 40
  ) {
    return NextResponse.json(
      { error: "Invalid widget preferences" },
      { status: 400 },
    );
  }
  const tab = body.tab as DashboardTab;
  const allowed = DASHBOARD_WIDGETS.filter(
    (widget) =>
      widget.defaultTab === tab &&
      (!widget.roles || widget.roles.includes(session.user.role)) &&
      can(session.user.role, widget.requiredPermission),
  );
  const allowedById = new Map(allowed.map((widget) => [widget.id, widget]));
  const normalized = body.widgets
    .map((item, index) => {
      const widget = item.id ? allowedById.get(item.id) : undefined;
      if (!widget) {
        console.warn(`Unknown widget ID: ${item.id}`);
        return null;
      }
      if (typeof item.visible !== "boolean") {
        console.warn(`Invalid visible value for widget ${item.id}`);
        return null;
      }
      if (!Number.isInteger(item.column) || item.column! < 0 || item.column! > 1) {
        console.warn(`Invalid column value for widget ${item.id}: ${item.column}`);
        return null;
      }
      const position = Number.isInteger(item.position)
        ? Math.max(0, Math.min(100, item.position!))
        : index;
      return {
        widgetId: widget.id,
        visible: item.visible,
        column: item.column!,
        position,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Check for duplicates
  const uniqueIds = new Set(normalized.map((item) => item.widgetId));
  if (uniqueIds.size !== normalized.length) {
    console.error("Duplicate widget IDs detected");
    return NextResponse.json(
      { error: "Duplicate widgets detected" },
      { status: 400 },
    );
  }

  // Allow partial updates - only update widgets that were sent
  if (normalized.length === 0) {
    return NextResponse.json(
      { error: "No valid widgets to update" },
      { status: 400 },
    );
  }
  await db.$transaction(
    normalized.map((item) =>
      db.dashboardWidgetPreference.upsert({
        where: {
          userId_tab_widgetId: {
            userId: session.user.id,
            tab,
            widgetId: item.widgetId,
          },
        },
        create: { userId: session.user.id, tab, ...item },
        update: {
          visible: item.visible,
          column: item.column,
          position: item.position,
        },
      }),
    ),
  );
  // Invalidate the cached page render for every dashboard route so
  // router.refresh() gets fresh widget order from the database.
  revalidatePath("/dashboard", "page");
  revalidatePath("/tutor", "page");
  revalidatePath("/admin", "page");
  revalidatePath("/director", "page");
  revalidatePath("/principal", "page");
  revalidatePath("/registrar", "page");
  revalidatePath("/system", "page");
  return NextResponse.json({ ok: true });
}
