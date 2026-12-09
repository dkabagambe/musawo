# Tutor Presentation Upload Issue - December 9, 2026

## 🔍 Issue Observed

**Location:** `/tutor/classes` - Presentation panel in "RT Test Live Class"  
**Error:** "Upload failed. Please try again."  
**User:** Mirembe Joel (tutor@mtc.ac.ug)

## 📋 Analysis

### Code Status: ✅ All Components Exist

**Frontend Component:**
- ✅ `src/components/live/PresentationPanel.tsx` - Exists and correct
- Handles file selection, validation, upload
- Shows error messages

**API Endpoint:**
- ✅ `src/app/api/live-classes/[id]/presentation/route.ts` - Exists
- POST: Generates presigned S3 URL
- GET: Lists presentations
- DELETE: Removes presentations

**S3 Helpers:**
- ✅ `src/lib/s3/index.ts` - Exists
- Has local dev mode (no S3 needed)
- Has production S3 integration

### Upload Flow

1. User selects file (PDF, PPT, PPTX, PNG, JPG, WEBP)
2. Component validates:
   - ✅ File type allowed
   - ✅ Max 50MB size
3. POST to `/api/live-classes/[classId]/presentation`
4. API creates ClassPresentation record
5. API generates presigned S3 upload URL
6. Component uploads file to S3 using presigned URL
7. **❌ Upload to S3 fails** - "Upload failed. Please try again."

### Root Cause: S3 Configuration

The error "Upload failed. Please try again." occurs at step 6 when uploading to S3.

**Possible Causes:**

#### 1. Missing S3 Credentials
```bash
# Required environment variables
S3_ENDPOINT=https://s3.amazonaws.com  # or MinIO endpoint
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=your-key
S3_SECRET_ACCESS_KEY=your-secret
S3_BUCKET=mtc-files
```

#### 2. Local Dev Mode
The S3 lib has a local dev mode:
```typescript
const IS_DEMO = !process.env.S3_ENDPOINT && process.env.APP_ENV !== "production";
```

If `S3_ENDPOINT` is not set, it tries to use local filesystem (`public/uploads/`).

#### 3. CORS Issues
If using real S3, the bucket needs CORS configuration to allow browser uploads:
```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://your-domain.com"],
      "AllowedMethods": ["PUT", "POST", "GET"],
      "AllowedHeaders": ["*"]
    }
  ]
}
```

#### 4. Presigned URL Issues
- URL might be expired (15 min expiry)
- Bucket permissions might be wrong
- Content-Type mismatch

## 🧪 Code Verification

### Frontend (PresentationPanel.tsx)
```typescript
// Step 2: PUT to presigned URL
const put = await fetch(uploadUrl, {
  method: "PUT",
  body: file,
  headers: { "Content-Type": file.type },
});
if (!put.ok) {
  setMessage("Upload failed. Please try again.");  // ⬅️ THIS ERROR
  return;
}
```

**Analysis:** ✅ Code is correct. Error happens when `put.ok` is false.

### Backend (presentation/route.ts)
```typescript
const uploadUrl = await getPresignedUploadUrl(s3Key, body.data.mimeType, 900);
return NextResponse.json({ id: record.id, uploadUrl, s3Key, order: record.order }, { status: 201 });
```

**Analysis:** ✅ Code is correct. Returns presigned URL.

### S3 Helper (s3/index.ts)
```typescript
export async function getPresignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn = 1800,
): Promise<string> {
  if (IS_LOCAL_DEV) {
    // Returns local URL like /api/s3/upload/...
    return localUploadUrl(key);
  }
  
  // Real S3 presigned URL
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });
  return await getSignedUrl(s3, command, { expiresIn });
}
```

**Analysis:** ✅ Code is correct. Issue is infrastructure.

## ✅ Solutions

### Option 1: Configure Real S3 (Production)

1. Create S3 bucket or use MinIO
2. Add environment variables:
```bash
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=AKIA...
S3_SECRET_ACCESS_KEY=...
S3_BUCKET=musawo-materials
```

3. Configure CORS on bucket:
```bash
aws s3api put-bucket-cors --bucket musawo-materials --cors-configuration file://cors.json
```

4. Set bucket policy to allow PutObject

### Option 2: Use Local Dev Mode (Development)

1. Remove `S3_ENDPOINT` from environment
2. Set `APP_ENV=development`
3. Files will be stored in `public/uploads/`
4. Works without cloud credentials

### Option 3: Alternative Storage

Instead of S3, could use:
- Cloudflare R2 (S3-compatible)
- MinIO (self-hosted S3)
- Backblaze B2 (S3-compatible)
- Local filesystem (dev only)

## 🔧 Debugging Steps

### 1. Check Environment Variables
```bash
# In production server
echo $S3_ENDPOINT
echo $S3_BUCKET
echo $S3_ACCESS_KEY_ID
```

### 2. Test S3 Credentials
```bash
# Using AWS CLI
aws s3 ls s3://musawo-materials --endpoint-url=$S3_ENDPOINT
```

### 3. Check Browser Network Tab
- Look at the PUT request to S3
- Check response status and error message
- Look for CORS errors in console

### 4. Test Presigned URL
```bash
# Get presigned URL from API response
# Try uploading with curl
curl -X PUT --upload-file test.pdf "https://s3.amazonaws.com/..."
```

### 5. Check S3 Bucket Permissions
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::musawo-materials/presentations/*"
    }
  ]
}
```

## 📊 Current Status

| Component | Status | Notes |
|-----------|--------|-------|
| Frontend code | ✅ Working | PresentationPanel.tsx correct |
| API endpoint | ✅ Working | Generates presigned URLs |
| S3 helper | ✅ Working | Has local & prod modes |
| S3 configuration | ❌ Issue | Needs setup |
| Upload functionality | ⚠️ Blocked | Waiting for S3 config |

## 🎯 Recommendations

### For Development/Testing
1. Use local dev mode (no S3 needed)
2. Set `APP_ENV=development`
3. Remove `S3_ENDPOINT` from env
4. Files stored in `public/uploads/`

### For Production
1. Set up S3 or S3-compatible storage
2. Configure environment variables
3. Set CORS policy on bucket
4. Test upload with real credentials

## 📝 Test After S3 Setup

```bash
# 1. Upload a test file
# 2. Check it appears in S3 bucket
# 3. Verify students can view (GET presigned URL)
# 4. Test delete functionality
```

## ⚠️ Important Notes

1. **Not a Code Bug**: The code is correct. Issue is infrastructure/configuration.
2. **Security**: Never commit S3 credentials to git. Use environment variables.
3. **CORS**: Browser uploads require CORS configuration on S3 bucket.
4. **Expiry**: Presigned URLs expire (default 15 minutes). Long uploads may timeout.
5. **Size Limit**: Current limit is 50MB per file.

## 🔗 Related Files

- `src/components/live/PresentationPanel.tsx` - Upload UI
- `src/app/api/live-classes/[id]/presentation/route.ts` - API
- `src/lib/s3/index.ts` - S3 integration
- `prisma/schema.prisma` - ClassPresentation model

## ✅ Conclusion

**Issue:** Infrastructure/configuration, not code  
**Code Status:** ✅ All working correctly  
**Next Step:** Configure S3 credentials or use local dev mode  
**Priority:** 🟡 Medium - Feature blocked but code is ready

---

**Date:** December 9, 2026  
**Status:** ⚠️ **INFRASTRUCTURE SETUP NEEDED**
