import { Suspense } from "react";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import {
  DASHBOARD_WIDGETS,
  type DashboardTab,
  type DashboardWidgetDefinition,
} from "@/lib/dashboard/widgets";
import { Widget, WidgetSkeleton } from "@/components/ui/DashboardWidgets";
import { balanceDashboardColumns } from "@/lib/dashboard/format";
import {
  WIDGET_COMPONENTS,
  type WidgetBodyProps,
} from "@/components/dashboard/widget-bodies";
import type { UserRole } from "@prisma/client";

export interface MergedWidget extends DashboardWidgetDefinition {
  visible: boolean;
  column: number;
  columnPinned: boolean;
  position: number;
}

async function WidgetBodyAsync({
  widget,
  bodyProps,
}: {
  widget: MergedWidget;
  bodyProps: WidgetBodyProps;
}) {
  try {
    const Body = WIDGET_COMPONENTS[widget.component];
    if (!Body) {
      const errorMsg = `Widget component not found: ${widget.component} for widget ${widget.id}`;
      console.error(errorMsg);
      
      // Log to SystemLog
      await db.systemLog.create({
        data: {
          level: "ERROR",
          source: "dashboard-widget",
          message: errorMsg,
          metadata: {
            widgetId: widget.id,
            component: widget.component,
            role: bodyProps.role,
          },
        },
      }).catch(() => {
        // Non-fatal: never let logging break the flow
      });
      
      return (
        <Widget title={widget.title} href={widget.fullPageHref}>
          <p className="dashboard-widget-empty">Widget component not configured.</p>
        </Widget>
      );
    }
    
    const content = await Body(bodyProps);
    return (
      <Widget title={widget.title} href={widget.fullPageHref}>
        {content}
      </Widget>
    );
  } catch (error) {
    const errorMsg = `Error rendering widget ${widget.id} (${widget.component})`;
    const errorDetail = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    console.error(errorMsg, error);
    
    // Log to SystemLog with full error details
    await db.systemLog.create({
      data: {
        level: "ERROR",
        source: "dashboard-widget",
        message: `${errorMsg}: ${errorDetail}`,
        metadata: {
          widgetId: widget.id,
          component: widget.component,
          role: bodyProps.role,
          errorMessage: errorDetail,
          errorStack,
        },
      },
    }).catch(() => {
      // Non-fatal: never let logging break the flow
    });
    
    return (
      <Widget title={widget.title} href={widget.fullPageHref}>
        <p className="dashboard-widget-empty text-danger">
          Unable to load widget. Please refresh the page.
        </p>
      </Widget>
    );
  }
}

function WidgetWithSuspense({
  widget,
  bodyProps,
}: {
  widget: MergedWidget;
  bodyProps: WidgetBodyProps;
}) {
  return (
    <div>
      <Suspense fallback={<WidgetSkeleton rows={3} />}>
        {/* @ts-ignore async server component */}
        <WidgetBodyAsync widget={widget} bodyProps={bodyProps} />
      </Suspense>
    </div>
  );
}

export async function DashboardTabBody({
  userId,
  role,
  tab,
}: {
  userId: string;
  role: UserRole;
  tab: DashboardTab;
}) {
  const allowed = DASHBOARD_WIDGETS.filter(
    (w) =>
      w.defaultTab === tab &&
      (!w.roles || w.roles.includes(role)) &&
      can(role, w.requiredPermission),
  );

  const saved = await db.dashboardWidgetPreference.findMany({
    where: { userId, tab },
  });
  const savedById = new Map(saved.map((s) => [s.widgetId, s]));

  const widgets: MergedWidget[] = allowed.map((w, position) => {
    const pref = savedById.get(w.id);
    return {
      ...w,
      visible: pref?.visible ?? w.defaultVisible ?? true,
      column: pref?.column ?? w.defaultColumn,
      columnPinned: pref != null,
      position: pref?.position ?? position,
    };
  });

  const visibleWidgets = widgets
    .filter((w) => w.visible)
    .sort((a, b) => a.position - b.position);

  if (!visibleWidgets.length) {
    return (
      <div className="dashboard-tab-empty">
        <p>Nothing on this tab yet.</p>
      </div>
    );
  }

  const wideWidgets = visibleWidgets.filter((w) => (w.defaultSpan ?? 1) === 2);
  const halfWidgets = visibleWidgets.filter((w) => (w.defaultSpan ?? 1) !== 2);

  const halfEntries = halfWidgets.map((w) => ({
    widget: w,
    column: w.column,
    columnPinned: w.columnPinned,
  }));

  const [left, right] = balanceDashboardColumns(halfEntries, (entry) =>
    148 + Math.max(0, entry.widget.title.length - 24) * 0.5,
  );

  const bodyProps: WidgetBodyProps = { userId, role };

  return (
    <div className="dashboard-widget-grid">
      {wideWidgets.map((w) => (
        <div key={w.id} className="dashboard-widget-full">
          <WidgetWithSuspense
            widget={w}
            bodyProps={{ ...bodyProps, fullPageHref: w.fullPageHref }}
          />
        </div>
      ))}

      {halfWidgets.length > 0 && (
        <>
          <div className="dashboard-widget-column">
            {left.map((entry) => (
              <WidgetWithSuspense
                key={entry.widget.id}
                widget={entry.widget}
                bodyProps={{ ...bodyProps, fullPageHref: entry.widget.fullPageHref }}
              />
            ))}
          </div>
          <div className="dashboard-widget-column">
            {right.map((entry) => (
              <WidgetWithSuspense
                key={entry.widget.id}
                widget={entry.widget}
                bodyProps={{ ...bodyProps, fullPageHref: entry.widget.fullPageHref }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
