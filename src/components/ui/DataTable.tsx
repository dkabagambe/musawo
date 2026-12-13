"use client";

import { ReactNode } from "react";

export type ColumnType = "id" | "name" | "email" | "status" | "date" | "amount" | "text" | "actions";

export interface Column<T = any> {
  key: string;
  label: string;
  type?: ColumnType;
  width?: string;
  render?: (value: any, row: T) => ReactNode;
  align?: "left" | "center" | "right";
  sticky?: boolean;
}

interface DataTableProps<T = any> {
  columns: Column<T>[];
  data: T[];
  keyField?: string;
  emptyMessage?: string;
  stickyHeader?: boolean;
  stickyActions?: boolean;
  zebra?: boolean;
  hover?: boolean;
  responsive?: boolean;
}

const columnTypeWidths: Record<ColumnType, string> = {
  id: "140px",
  name: "220px",
  email: "240px",
  status: "110px",
  date: "120px",
  amount: "140px",
  text: "auto",
  actions: "160px",
};

/**
 * DataTable component with fixed column layout, responsive behavior, and consistent styling
 * - Sensible column widths with wrap support for long text
 * - Sticky header with bold uppercase style
 * - Sticky actions column on the right (always visible)
 * - 56px rows with subtle hover
 * - Becomes stacked cards below 768px
 */
export default function DataTable<T = any>({
  columns,
  data,
  keyField = "id",
  emptyMessage = "No data available",
  stickyHeader = true,
  stickyActions = true,
  zebra = false,
  hover = true,
  responsive = true,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-card border border-border p-16 text-center">
        <p className="text-gray-400 text-small">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table (768px and up) */}
      <div className={`hidden md:block bg-white dark:bg-gray-800 rounded-card border border-border ${responsive ? "" : "block"}`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={`bg-surface dark:bg-gray-900 border-b border-border ${stickyHeader ? "sticky top-0 z-20" : ""}`}>
              <tr>
                {columns.map((col, index) => {
                  const width = col.width || columnTypeWidths[col.type || "text"];
                  const align = col.align || (col.type === "amount" || col.type === "actions" ? "right" : "left");
                  const isActionsCol = col.type === "actions";
                  
                  return (
                    <th
                      key={col.key}
                      className={`
                        px-4 py-3
                        text-xs uppercase tracking-wide
                        text-gray-700 dark:text-gray-300
                        font-bold
                        whitespace-nowrap
                        ${align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"}
                        ${isActionsCol && stickyActions ? "sticky right-0 bg-surface dark:bg-gray-900 z-10" : ""}
                      `}
                      style={{ width: width !== "auto" ? width : undefined, minWidth: width !== "auto" ? width : undefined }}
                    >
                      {col.label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((row, rowIndex) => {
                const key = row[keyField] || rowIndex;
                
                return (
                  <tr
                    key={key}
                    className={`
                      transition-colors
                      ${hover ? "hover:bg-surface/50 dark:hover:bg-gray-700/50" : ""}
                      ${zebra && rowIndex % 2 === 1 ? "bg-surface/30 dark:bg-gray-800/30" : ""}
                    `}
                  >
                    {columns.map((col) => {
                      const value = row[col.key];
                      const align = col.align || (col.type === "amount" || col.type === "actions" ? "right" : "left");
                      const content = col.render ? col.render(value, row) : value;
                      const isActionsCol = col.type === "actions";
                      
                      let cellContent = content;
                      
                      // Apply type-specific formatting
                      if (!col.render) {
                        if (col.type === "id") {
                          cellContent = (
                            <span className="font-mono text-xs font-semibold text-primary whitespace-nowrap">
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "name") {
                          cellContent = (
                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "email") {
                          cellContent = (
                            <span
                              className="block truncate text-gray-600 dark:text-gray-400"
                              title={value || undefined}
                              style={{ maxWidth: "240px" }}
                            >
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "date") {
                          cellContent = (
                            <span className="text-gray-600 dark:text-gray-400 text-sm whitespace-nowrap">
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "amount") {
                          cellContent = (
                            <span className="font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap tabular-nums">
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "text") {
                          cellContent = (
                            <span className="text-gray-700 dark:text-gray-300">
                              {value || "-"}
                            </span>
                          );
                        }
                      }
                      
                      return (
                        <td
                          key={col.key}
                          className={`
                            px-4 py-4
                            text-sm
                            align-middle
                            ${align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"}
                            ${isActionsCol ? "whitespace-nowrap" : ""}
                            ${isActionsCol && stickyActions ? "sticky right-0 bg-white dark:bg-gray-800 z-10 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.1)]" : ""}
                          `}
                        >
                          {cellContent}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards (below 768px) */}
      {responsive && (
        <div className="md:hidden space-y-4">
          {data.map((row, rowIndex) => {
            const key = row[keyField] || rowIndex;
            
            return (
              <div
                key={key}
                className="bg-white dark:bg-gray-800 rounded-card border border-border p-6 space-y-4"
              >
                {columns.map((col) => {
                  if (col.type === "actions") {
                    return (
                      <div key={col.key} className="pt-4 border-t border-border flex justify-end">
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </div>
                    );
                  }
                  
                  const value = row[col.key];
                  const content = col.render ? col.render(value, row) : value;
                  
                  return (
                    <div key={col.key} className="flex justify-between items-start gap-4">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex-shrink-0">
                        {col.label}
                      </span>
                      <span className="text-sm text-gray-900 dark:text-gray-100 text-right">
                        {content || "-"}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
