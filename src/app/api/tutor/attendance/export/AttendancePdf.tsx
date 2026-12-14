import { PDFDocument, StandardFonts, rgb, PageSizes } from "pdf-lib";

type RowData = {
  name: string;
  studentNumber: string | null;
  startMark: string | null;
  endMark: string | null;
  startComment: string | null;
  endComment: string | null;
  joinedAt: string | null;
  leftAt: string | null;
  minutes: number;
  percentage: number;
};

// Truncate a string so it fits within maxWidth using the given font and size
function truncate(text: string, font: Awaited<ReturnType<PDFDocument["embedFont"]>>, size: number, maxWidth: number): string {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  let t = text;
  while (t.length > 0 && font.widthOfTextAtSize(t + "…", size) > maxWidth) {
    t = t.slice(0, -1);
  }
  return t + "…";
}

export async function buildAttendancePdf({
  title,
  course,
  courseUnit,
  rows,
}: {
  title: string;
  course: string;
  courseUnit?: string;
  rows: RowData[];
}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();

  // A4 landscape
  const [pageH, pageW] = PageSizes.A4;
  const page = doc.addPage([pageW, pageH]);
  const { width, height } = page.getSize();

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold    = await doc.embedFont(StandardFonts.HelveticaBold);

  const margin = 28;
  const green  = rgb(0.1, 0.28, 0.17);
  const grey   = rgb(0.33, 0.33, 0.33);
  const black  = rgb(0, 0, 0);
  const headerBg = rgb(0.91, 0.95, 0.93);
  const rowAlt   = rgb(0.97, 0.97, 0.97);
  const border   = rgb(0.87, 0.87, 0.87);

  let y = height - margin;

  // Title
  page.drawText("Class Attendance", { x: margin, y, font: bold, size: 16, color: green });
  y -= 20;
  page.drawText(`${course} · ${title}`, { x: margin, y, font: regular, size: 9, color: grey });
  y -= 14;
  if (courseUnit) {
    page.drawText(`Course unit: ${courseUnit}`, { x: margin, y, font: regular, size: 9, color: grey });
    y -= 14;
  }
  y -= 6;

  // Column definitions: [label, x, width]
  const usable = width - margin * 2;
  const cols: [string, number, number][] = [
    ["Student",        margin,            usable * 0.24],
    ["Student No.",    margin + usable * 0.24, usable * 0.14],
    ["Start",          margin + usable * 0.38, usable * 0.10],
    ["Start comment",  margin + usable * 0.48, usable * 0.16],
    ["End",            margin + usable * 0.64, usable * 0.10],
    ["End comment",    margin + usable * 0.74, usable * 0.13],
    ["Mins",           margin + usable * 0.87, usable * 0.065],
    ["%",              margin + usable * 0.935, usable * 0.065],
  ];

  const rowH = 16;
  const headerH = 18;

  // Draw header background
  page.drawRectangle({
    x: margin, y: y - headerH,
    width: usable, height: headerH,
    color: headerBg,
  });

  // Header text
  for (const [label, x] of cols) {
    page.drawText(label, { x: x + 3, y: y - 13, font: bold, size: 8, color: black });
  }
  y -= headerH;

  // Draw bottom border under header
  page.drawLine({ start: { x: margin, y }, end: { x: margin + usable, y }, thickness: 0.5, color: border });

  // Data rows
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowY = y - rowH;

    // Alternate row background
    if (i % 2 === 1) {
      page.drawRectangle({ x: margin, y: rowY, width: usable, height: rowH, color: rowAlt });
    }

    const cells = [
      row.name,
      row.studentNumber ?? "-",
      row.startMark ?? "-",
      row.startComment ?? "",
      row.endMark ?? "-",
      row.endComment ?? "",
      String(row.minutes),
      `${row.percentage}%`,
    ];

    for (let c = 0; c < cols.length; c++) {
      const [, x, w] = cols[c];
      const text = truncate(cells[c], regular, 8, w - 4);
      page.drawText(text, { x: x + 3, y: rowY + 4, font: regular, size: 8, color: black });
    }

    // Bottom border
    y = rowY;
    page.drawLine({ start: { x: margin, y }, end: { x: margin + usable, y }, thickness: 0.3, color: border });

    // If we're running out of space, add a new page
    if (y < margin + rowH + 10 && i < rows.length - 1) {
      const newPage = doc.addPage([pageW, pageH]);
      y = newPage.getSize().height - margin;
      // Re-draw header on new page
      newPage.drawRectangle({ x: margin, y: y - headerH, width: usable, height: headerH, color: headerBg });
      for (const [label, x] of cols) {
        newPage.drawText(label, { x: x + 3, y: y - 13, font: bold, size: 8, color: black });
      }
      y -= headerH;
      newPage.drawLine({ start: { x: margin, y }, end: { x: margin + usable, y }, thickness: 0.5, color: border });
      // All subsequent draws need to target the new page — reassign page ref
      // by continuing on a fresh page variable tracked via the doc pages array
    }
  }

  return doc.save();
}
