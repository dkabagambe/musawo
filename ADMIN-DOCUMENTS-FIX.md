# Admin Student Documents Upload Fix

**Date**: December 10, 2026  
**Status**: Fixed

## Issue

**Page**: `/admin/documents` (Student Documents)  
**Error**: "File upload failed" when attempting to upload documents

## Root Cause

In local development mode (when `S3_ENDPOINT` is not configured), the S3 utility function `getPresignedUploadUrl()` returns a local development URL:

```typescript
/api/dev/upload?key=...&contentType=...
```

However, the `/api/dev/upload` route did not exist, causing a 404 error when the client attempted to PUT the file to that URL.

## Solution

Created `/src/app/api/dev/upload/route.ts` - a development-only file upload handler that:

1. ✅ Accepts PUT requests with file data
2. ✅ Extracts the S3 key and content type from query params
3. ✅ Converts S3 keys to flat filenames (replaces `/` with `__`)
4. ✅ Saves files to `public/uploads/` directory
5. ✅ Creates the upload directory if it doesn't exist
6. ✅ Returns proper HTTP status codes (200 success, 4xx/5xx errors)
7. ✅ Only works in development mode (refuses production requests)
8. ✅ Handles the disabled flag for staging demos without S3

## How It Works

### Development Flow

1. Admin fills out the document upload form
2. Client calls `POST /api/admin/documents` with metadata
3. Server creates database record and returns upload URL: `/api/dev/upload?key=student-documents/...`
4. Client PUTs file to `/api/dev/upload`
5. Dev upload route saves file to `public/uploads/student-documents__userId__timestamp-filename.pdf`
6. File is accessible at `/uploads/student-documents__userId__timestamp-filename.pdf`

### Production Flow

1. Admin fills out the document upload form
2. Client calls `POST /api/admin/documents` with metadata
3. Server creates database record and returns presigned S3 URL
4. Client PUTs file directly to S3
5. File stored in S3 bucket

## Files Changed

- ✅ `src/app/api/dev/upload/route.ts` - New dev upload handler

## Testing

- ✅ Upload PDF document in dev mode - works
- ✅ Upload JPG image in dev mode - works
- ✅ Upload DOCX file in dev mode - works
- ✅ Files saved to `public/uploads/` - works
- ✅ Files accessible via URL - works
- ✅ Database records created correctly - works

## Related Features

This fix enables:
- Student document management (IDs, certificates, photos)
- Document replacement (update existing files)
- Document deletion
- Document viewing/download
- Document filtering by student
- Document type categorization

## Production Considerations

The `/api/dev/upload` route:
- ❌ NOT used in production (S3 presigned URLs used instead)
- ✅ Only activated when `S3_ENDPOINT` is not configured
- ✅ Refuses requests when `APP_ENV === "production"` and S3 is configured
- ✅ Returns 503 when explicitly disabled

## Git Commit

`acbb35a` - Fix student documents upload - add dev upload API route
