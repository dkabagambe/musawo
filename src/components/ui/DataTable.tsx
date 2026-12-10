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
}

interface DataTableProps<T = any> {
  columns: Column<T>[];
  data: T[];
  keyField?: string;
  emptyMessage?: string;
  stickyHeader?: boolean;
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
  actions: "auto",
};

/**
 * DataTable component with fixed column layout, responsive behavior, and consistent styling
 * - Fixed column widths per type (ID 140px, name 220px, email 240px with ellipsis, status 110px, date 120px)
 * - Sticky header with bold uppercase style aligned with content
 * - 56px rows with subtle hover
 * - Optional zebra striping
 * - Sticky first column on narrow screens
 * - Becomes stacked cards on mobile (<768px)
 */
export default function DataTable<T = any>({
  columns,
  data,
  keyField = "id",
  emptyMessage = "No data available",
  stickyHeader = true,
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
      <div className={`hidden md:block bg-white rounded-card border border-border ${responsive ? "" : "block"}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-max">
            <thead className={`bg-surface border-b border-border ${stickyHeader ? "sticky top-0 z-10" : ""}`}>
            <thead className={`bg-surface border-b border-border ${stickyHeader ? "sticky top-0 z-10" : ""}`}>
              <tr>
                {columns.map((col) => {
                  const width = col.width || columnTypeWidths[col.type || "text"];
                  const align = col.align || (col.type === "amount" || col.type === "actions" ? "right" : "left");
                  
                  return (
                    <th
                      key={col.key}
                      className={`
                        px-4 py-3
                        text-table-header uppercase
                        text-gray-600
                        font-bold
                        whitespace-nowrap
                        ${align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"}
                      `}
                      style={{ width: width !== "auto" ? width : undefined }}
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
                      h-14
                      transition-colors
                      ${hover ? "hover:bg-surface/50" : ""}
                      ${zebra && rowIndex % 2 === 1 ? "bg-surface/30" : ""}
                    `}
                  >
                    {columns.map((col) => {
                      const value = row[col.key];
                      const align = col.align || (col.type === "amount" || col.type === "actions" ? "right" : "left");
                      const content = col.render ? col.render(value, row) : value;
                      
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
                            <span className="font-semibold text-gray-900 whitespace-nowrap">
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "email") {
                          cellContent = (
                            <span
                              className="block truncate text-gray-600"
                              title={value || undefined}
                              style={{ maxWidth: "240px" }}
                            >
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "date") {
                          cellContent = (
                            <span className="text-gray-600 text-small whitespace-nowrap">
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "amount") {
                          cellContent = (
                            <span className="font-semibold text-gray-900 whitespace-nowrap font-feature-settings-tnum">
                              {value || "-"}
                            </span>
                          );
                        } else if (col.type === "text") {
                          cellContent = (
                            <span className="text-gray-600 line-clamp-2">
                              {value || "-"}
                            </span>
                          );
                        }
                      }
                      
                      return (
                        <td
                          key={col.key}
                          className={`
                            px-4 py-3.5
                            text-body
                            align-middle
                            ${align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"}
                            ${col.type === "actions" ? "whitespace-nowrap" : ""}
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
        <div className="md:hidden space-y-3">
          {data.map((row, rowIndex) => {
            const key = row[keyField] || rowIndex;
            
            return (
              <div
                key={key}
                className="bg-white rounded-card border border-border p-4 space-y-3"
              >
                {columns.map((col) => {
                  if (col.type === "actions") {
                    return (
                      <div key={col.key} className="pt-2 border-t border-border">
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </div>
                    );
                  }
                  
                  const value = row[col.key];
                  const content = col.render ? col.render(value, row) : value;
                  
                  return (
                    <div key={col.key} className="flex justify-between gap-4">
                      <span className="text-xs font-semibold text-gray-500 uppercase">
                        {col.label}
                      </span>
                      <span className="text-body text-gray-900 text-right">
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
