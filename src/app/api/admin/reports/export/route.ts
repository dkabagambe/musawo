import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can, canVia } from "@/lib/rbac";
import { audit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.user.role, "reports.operational"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // TODO: This endpoint needs refactoring - schema has changed
  // Student model doesn't exist anymore, Intake has no year/semester, Course.code is Course.courseCode
  return NextResponse.json(
    { error: "Report export is temporarily unavailable. Please use the dashboard views." },
    { status: 503 }
  );
}

function generateCSV(headers: string[], data: unknown[]): string {
  const rows = [headers.join(",")];
  
  for (const item of data) {
    const row = headers.map((header) => {
      const key = header.toLowerCase().replace(/ /g, "");
      const value = (item as Record<string, unknown>)[key] ?? "";
      return `"${String(value).replace(/"/g, '""')}"`;
    });
    rows.push(row.join(","));
  }

  return rows.join("\n");
}

function generatePlainText(reportType: string, headers: string[], data: unknown[]): string {
  let text = `${reportType.toUpperCase()} REPORT\n`;
  text += `Generated: ${new Date().toLocaleString("en-UG")}\n`;
  text += "=".repeat(60) + "\n\n";

  for (const item of data) {
    for (const header of headers) {
      const key = header.toLowerCase().replace(/ /g, "");
      const value = (item as Record<string, unknown>)[key] ?? "";
      text += `${header}: ${value}\n`;
    }
    text += "\n";
  }

  return text;
}
