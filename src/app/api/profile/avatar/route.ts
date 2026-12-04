import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import type { Sharp } from "sharp";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sharp = require("sharp") as (input: Buffer) => Sharp;

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const AVATAR_SIZE = 256; // px — square
const THUMB_SIZE = 64;   // px — square thumbnail
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Could not parse form data" }, { status: 400 });
  }

  const file = formData.get("avatar");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "Only JPEG, PNG, WebP or GIF images are accepted." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be 5 MB or smaller." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Validate file contents (not just extension) by attempting to parse with sharp
  let sharpInstance: Sharp;
  try {
    sharpInstance = sharp(buffer);
    const metadata = await sharpInstance.metadata();
    if (!metadata.format || !["jpeg", "png", "webp", "gif"].includes(metadata.format)) {
      return NextResponse.json({ error: "Invalid image file. Please upload a valid JPEG, PNG, WebP, or GIF." }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid image file. Please upload a valid image." }, { status: 400 });
  }

  // Process: auto-rotate, centre-crop square, resize to 256x256, convert to WebP, strip metadata
  let processedFull: Buffer;
  let processedThumb: Buffer;
  try {
    processedFull = await sharp(buffer)
      .rotate() // auto-rotate based on EXIF orientation
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover", position: "centre" })
      .webp({ quality: 85 })
      .toBuffer();

    processedThumb = await sharp(buffer)
      .rotate()
      .resize(THUMB_SIZE, THUMB_SIZE, { fit: "cover", position: "centre" })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    return NextResponse.json({ error: "Image could not be processed. Please try a different file." }, { status: 400 });
  }

  const avatarUrl = `/api/avatar/${session.user.id}?v=${Date.now()}`;

  try {
    await db.$transaction(async (transaction) => {
      await transaction.userAvatar.upsert({
        where: { userId: session.user.id },
        create: {
          userId: session.user.id,
          contentType: "image/webp",
          bytes: processedFull,
          thumbBytes: processedThumb,
          sizeBytes: processedFull.length + processedThumb.length,
        },
        update: {
          contentType: "image/webp",
          bytes: processedFull,
          thumbBytes: processedThumb,
          sizeBytes: processedFull.length + processedThumb.length,
          updatedAt: new Date(),
        },
      });
      await transaction.user.update({
        where: { id: session.user.id },
        data: { avatarUrl },
      });
    });
  } catch (err) {
    console.error("Avatar save transaction failed:", err);
    return NextResponse.json({ error: "Failed to save avatar. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ avatarUrl });
}

export async function DELETE(_req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await db.$transaction([
      db.userAvatar.deleteMany({ where: { userId: session.user.id } }),
      db.user.update({
        where: { id: session.user.id },
        data: { avatarUrl: null },
      }),
    ]);
  } catch (error) {
    console.error("Avatar removal failed:", error);
    return NextResponse.json({ error: "Failed to remove avatar. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

