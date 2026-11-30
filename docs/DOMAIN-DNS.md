# DNS Configuration for mtc.ac.ug

This document provides the exact DNS records needed for mtc.ac.ug deployment on Vercel.

## DNS Records to Add

Add these records to your domain registrar's DNS control panel for `mtc.ac.ug`:

### Apex Domain (mtc.ac.ug)

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | mtc.ac.ug | 76.76.19.21 | 3600 |
| AAAA | mtc.ac.ug | 2606:4700:4700::1111 | 3600 |
| CAA | mtc.ac.ug | 0 issue "letsencrypt.org" | 3600 |
| CAA | mtc.ac.ug | 0 issuewild "letsencrypt.org" | 3600 |

### WWW Subdomain (www.mtc.ac.ug)

| Type | Name | Value | TTL |
|------|------|-------|-----|
| CNAME | www | cname.vercel-dns.com | 3600 |

## Verification Commands

### Verify Apex Domain (A Record)

```bash
dig mtc.ac.ug A +short
nslookup -type=A mtc.ac.ug
```

Expected output: Should return `76.76.19.21`

### Verify AAAA Record

```bash
dig mtc.ac.ug AAAA +short
nslookup -type=AAAA mtc.ac.ug
```

Expected output: Should return `2606:4700:4700::1111`

### Verify CNAME for WWW

```bash
dig www.mtc.ac.ug CNAME +short
nslookup -type=CNAME www.mtc.ac.ug
```

Expected output: Should return `cname.vercel-dns.com`

### Verify HTTPS/SSL Certificate

```bash
curl -I https://mtc.ac.ug
```

Expected output:
- HTTP/2 200
- Content-Security-Policy headers present
- Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
- Server certificate should be issued by Let's Encrypt

### Check HSTS Header

```bash
curl -I https://mtc.ac.ug | grep -i "strict-transport"
```

Expected: `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

### Verify Redirect from www to apex

```bash
curl -I https://www.mtc.ac.ug
```

Expected: HTTP/1.1 301 Moved Permanently or similar, with Location: https://mtc.ac.ug

### Verify HTTP to HTTPS Redirect

```bash
curl -I http://mtc.ac.ug
```

Expected: HTTP/1.1 301 Moved Permanently, with Location: https://mtc.ac.ug

### Test Session Cookie Flags

```bash
curl -v https://mtc.ac.ug/login 2>&1 | grep -i "set-cookie"
```

Expected: Cookie should have flags like `; Secure; HttpOnly; SameSite=Lax`

## DNS Propagation

After adding records:
1. DNS propagation typically takes 15-30 minutes globally
2. Use `dnschecker.org` to monitor propagation across nameservers
3. Wait for all nameservers to show the correct records before testing

## Configuration Files Updated

After DNS verification, the following files are updated:

- `.env.vercel` - NEXTAUTH_URL, AUTH_URL set to https://mtc.ac.ug
- `next.config.mjs` - CSP, remotePatterns updated for mtc.ac.ug
- Redirect middleware configured for www and http
- Email templates use https://mtc.ac.ug/verify/ for certificate links

## Notes

- Vercel automatically provisions SSL certificates via Let's Encrypt
- HSTS is set to 63,072,000 seconds (2 years) with preload
- All HTTP traffic is upgraded to HTTPS
- www.mtc.ac.ug redirects to https://mtc.ac.ug (apex canonical)
- CSP allows images from musawo.ug subdomains for backward compatibility during transition
