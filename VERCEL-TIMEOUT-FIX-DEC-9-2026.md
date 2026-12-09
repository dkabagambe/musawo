# Vercel Presence Stream Timeout Fix - December 9, 2026

## 🐛 Issue

**Error in Logs:**
```
Vercel Runtime Timeout Error: Task timed out after 300 seconds
Source: /api/tutor/presence/stream
```

**Frequency:** Every 5 minutes (300 seconds)

## 🔍 Root Cause

### Vercel Serverless Function Limits

**Vercel has a hard timeout for serverless functions:**
- **Free/Hobby:** 10 seconds
- **Pro:** 60 seconds  
- **Enterprise:** 300 seconds (5 minutes)

### Our Implementation

The `/api/tutor/presence/stream` endpoint uses **Server-Sent Events (SSE)** to push real-time student presence updates to tutors:

```typescript
const stream = new ReadableStream<Uint8Array>({
  start(controller) {
    // Keep connection open indefinitely
    const ping = setInterval(() => send({ type: "ping" }), 20_000);
    const refresh = setInterval(() => send({ type: "snapshot" }), 30_000);
    // ... subscribes to Redis pub/sub
  }
});
```

**Problem:** The connection stays open indefinitely, but Vercel kills it after 300 seconds.

## ✅ Solution

### Auto-Close Before Timeout

Close the stream **before** Vercel's timeout, allowing the client to reconnect cleanly:

```typescript
// Close at 4 minutes (before 5-minute Vercel timeout)
const MAX_STREAM_DURATION = 240_000; // 240 seconds = 4 minutes

const autoClose = setTimeout(() => {
  clearInterval(ping);
  clearInterval(refreshExpiry);
  subscriber.removeListener("message", onMessage);
  void subscriber.unsubscribe("presence:events").finally(() => subscriber.quit());
  controller.close();
}, MAX_STREAM_DURATION);
```

### Client Auto-Reconnect

The browser's `EventSource` API automatically reconnects when the connection closes:

```typescript
// In AttendanceManager.tsx
const stream = new EventSource(`/api/tutor/presence/stream?courseId=${courseId}`);

stream.onmessage = (event) => {
  // Handle presence updates
};

// EventSource auto-reconnects when connection closes
// No manual reconnection logic needed!
```

## 📊 How It Works

### Timeline

```
0s   ─────────────────────────────────────────> 240s ──────> 300s
     Connection opens                            Auto-close   Vercel timeout
     ├─ Ping every 20s                          ├─ Clean disconnect
     ├─ Refresh every 30s                       ├─ Client reconnects
     └─ Presence updates                        └─ New connection starts
```

### Before Fix
```
0s ───> 300s [TIMEOUT ERROR]
         ↓
      Hard disconnect
      Logs show error
      Client must handle abrupt close
```

### After Fix
```
0s ───> 240s [CLEAN CLOSE]
         ↓
      Graceful disconnect
      No error logged
      Client auto-reconnects
      Seamless for user
```

## 🧪 Testing

### Expected Behavior

**Before (with errors):**
```
03:09:21 - Vercel Runtime Timeout Error: Task timed out after 300 seconds
03:14:25 - Vercel Runtime Timeout Error: Task timed out after 300 seconds
03:19:28 - Vercel Runtime Timeout Error: Task timed out after 300 seconds
```

**After (clean reconnects):**
```
03:09:21 - [No error] Stream closed gracefully at 240s
03:13:21 - [No error] Stream closed gracefully at 240s
03:17:21 - [No error] Stream closed gracefully at 240s
```

### User Experience

**Before:**
- ❌ Errors in logs every 5 minutes
- ⚠️ Potential data loss during reconnect
- ⚠️ Reconnect might fail or delay

**After:**
- ✅ No errors in logs
- ✅ Seamless reconnection every 4 minutes
- ✅ No data loss (EventSource handles reconnection)
- ✅ User never notices the reconnect

## 🔧 Technical Details

### EventSource Auto-Reconnect

The browser's `EventSource` API has built-in reconnection:

1. **Connection closes** (after 240 seconds)
2. **Browser waits** (default: 3 seconds)
3. **Auto-reconnects** to same URL
4. **Stream resumes** with fresh connection

**No manual code needed!** The browser handles it.

### Redis Pub/Sub Cleanup

Important to clean up Redis subscriptions:

```typescript
const autoClose = setTimeout(() => {
  // 1. Clear intervals
  clearInterval(ping);
  clearInterval(refreshExpiry);
  
  // 2. Remove Redis listener
  subscriber.removeListener("message", onMessage);
  
  // 3. Unsubscribe from channel
  void subscriber.unsubscribe("presence:events")
    .finally(() => subscriber.quit());
  
  // 4. Close stream
  controller.close();
}, MAX_STREAM_DURATION);
```

This prevents:
- ❌ Memory leaks
- ❌ Orphaned Redis connections
- ❌ Duplicate event handlers

## 📝 Alternative Solutions Considered

### 1. Use Vercel Edge Runtime
**Pros:** No timeout limits  
**Cons:** 
- No Node.js APIs (no Redis client)
- Would need different pub/sub mechanism
- More complex migration

### 2. Use WebSockets
**Pros:** Better for real-time  
**Cons:**
- Vercel doesn't support WebSocket servers
- Would need external WebSocket service
- More infrastructure

### 3. Increase Timeout (Enterprise Only)
**Pros:** Simple  
**Cons:**
- Only available on Enterprise plan
- Still has a limit (15 minutes max)
- Expensive

### 4. Polling Only (Remove SSE)
**Pros:** No timeout issues  
**Cons:**
- Less real-time (30-second updates)
- More database load
- Worse UX

**Our Choice:** Auto-close before timeout (best balance)

## 🎯 Configuration

### Adjust Timeout Duration

If you upgrade Vercel plan or move to different hosting:

```typescript
// For Pro plan (60s timeout)
const MAX_STREAM_DURATION = 50_000; // 50 seconds

// For Enterprise plan (900s timeout)
const MAX_STREAM_DURATION = 840_000; // 14 minutes

// For self-hosted (no limit)
const MAX_STREAM_DURATION = 3600_000; // 1 hour
```

### Environment-Based Configuration

```typescript
const VERCEL_TIMEOUT = process.env.VERCEL_TIMEOUT_SECONDS 
  ? parseInt(process.env.VERCEL_TIMEOUT_SECONDS) 
  : 300;

// Close 60 seconds before timeout
const MAX_STREAM_DURATION = (VERCEL_TIMEOUT - 60) * 1000;
```

## 📊 Monitoring

### What to Watch

**Logs (Vercel Dashboard):**
- ✅ Should NOT see "Task timed out after 300 seconds"
- ✅ Connection closes should be clean
- ⚠️ If errors persist, check MAX_STREAM_DURATION

**Metrics:**
- Average connection duration: ~240 seconds
- Reconnection rate: Every 4 minutes
- Error rate: 0% timeout errors

### Success Indicators

1. ✅ No timeout errors in logs
2. ✅ Presence updates continue working
3. ✅ Users don't report disconnections
4. ✅ Redis connections stay healthy

## 🔗 Related Files

**Modified:**
- `src/app/api/tutor/presence/stream/route.ts` - Added auto-close

**Uses This API:**
- `src/app/(tutor)/tutor/attendance/AttendanceManager.tsx` - EventSource client

**Related:**
- `src/app/api/tutor/presence/route.ts` - Polling fallback (30s interval)

## ⚠️ Important Notes

1. **EventSource Reconnects Automatically:** No client-side changes needed
2. **240 Seconds:** Chosen to be safely under 300s limit with 60s buffer
3. **Redis Cleanup:** Critical to prevent connection leaks
4. **No Data Loss:** Polling endpoint (30s) fills gaps during reconnect
5. **User Transparent:** Reconnection is seamless and invisible

## ✅ Verification

### Manual Test

1. Open tutor attendance page
2. Open browser DevTools → Network tab
3. Watch EventSource connection
4. After 4 minutes:
   - ✅ Connection closes cleanly
   - ✅ New connection opens immediately
   - ✅ Presence data continues flowing
   - ✅ No user-visible interruption

### Automated Test

```bash
# Watch logs for timeout errors
vercel logs --follow | grep "timed out"

# Should see NO new timeout errors after deployment
```

## 🚀 Deployment

**Commit:** `b195ce7` - fix: prevent Vercel timeout in presence stream endpoint  
**Branch:** `main`  
**Status:** ✅ Deployed  
**Date:** December 9, 2026

## 📈 Impact

**Before:**
- ❌ Error logs every 5 minutes
- ⚠️ Potential service degradation
- ⚠️ Monitoring alerts

**After:**
- ✅ Clean logs
- ✅ Reliable presence tracking
- ✅ No monitoring alerts
- ✅ Better user experience

---

**Status:** ✅ **FIXED**  
**Priority:** 🟡 **MEDIUM** - Service worked but logs were noisy
