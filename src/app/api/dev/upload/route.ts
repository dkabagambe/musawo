/**
 * Local development file upload handler
 * Saves uploaded files to public/uploads/ when S3 is not configured
 */

import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function PUT(req: NextRequest) {
  // Only allow in development
  if (process.env.APP_ENV === "production" && process.env.S3_ENDPOINT) {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  const url = new URL(req.url);
  const key = url.searchParams.get("key");
  const contentType = url.searchParams.get("contentType");
  const disabled = url.searchParams.get("disabled");

  if (disabled === "1") {
    return NextResponse.json(
      { error: "File uploads are disabled (S3 not configured)" },
      { status: 503 }
    );
  }

  if (!key) {
    return NextResponse.json({ error: "Missing key parameter" }, { status: 400 });
  }

  try {
    // Convert key to local filesystem path
    // On serverless (Vercel), process.cwd() is read-only, so use /tmp
    const isServerless = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME;
    const uploadDir = isServerless
      ? join("/tmp", "public", "uploads")
      : join(process.cwd(), "public", "uploads");
    const fileName = key.replace(/\//g, "__");
    const filePath = join(uploadDir, fileName);

    // Ensure upload directory exists
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Read the request body as a buffer
    const buffer = await req.arrayBuffer();
    const fileBuffer = Buffer.from(buffer);

    // Write file to disk
    await writeFile(filePath, fileBuffer);

    console.log(`[dev-upload] Saved file: ${filePath} (${fileBuffer.length} bytes)`);

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("[dev-upload] Upload failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}
