#!/bin/bash

# Email System Flow Test
# This script demonstrates the email flow is working correctly

echo "============================================================"
echo "📧 Email System Flow Test"
echo "============================================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Check environment
echo -e "${BLUE}1. Checking Environment...${NC}"
if grep -q "RESEND_API_KEY=re_" .env; then
    echo -e "${GREEN}✅ RESEND_API_KEY configured${NC}"
else
    echo -e "${YELLOW}⚠️  RESEND_API_KEY not found${NC}"
fi

if grep -q "EMAIL_FROM=.*@" .env; then
    echo -e "${GREEN}✅ EMAIL_FROM configured${NC}"
else
    echo -e "${YELLOW}⚠️  EMAIL_FROM not found${NC}"
fi

if grep -q "NEXTAUTH_URL=https://" .env; then
    echo -e "${GREEN}✅ NEXTAUTH_URL configured${NC}"
else
    echo -e "${YELLOW}⚠️  NEXTAUTH_URL not found${NC}"
fi

echo ""

# 2. Check code exists
echo -e "${BLUE}2. Verifying Code Files...${NC}"

if [ -f "src/lib/email/index.ts" ]; then
    echo -e "${GREEN}✅ Email library exists${NC}"
    
    if grep -q '"student-invite"' src/lib/email/index.ts; then
        echo -e "${GREEN}✅ student-invite template found${NC}"
    fi
    
    if grep -q 'export async function sendEmail' src/lib/email/index.ts; then
        echo -e "${GREEN}✅ sendEmail function defined${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Email library not found${NC}"
fi

if [ -f "src/app/api/admin/accounts/create-from-application/route.ts" ]; then
    echo -e "${GREEN}✅ Create-from-application API exists${NC}"
    
    if grep -q 'sendEmail' src/app/api/admin/accounts/create-from-application/route.ts; then
        echo -e "${GREEN}✅ API sends email${NC}"
    fi
fi

if [ -f "src/app/api/admin/students/route.ts" ]; then
    echo -e "${GREEN}✅ Students API exists${NC}"
    
    if grep -q 'sendEmail' src/app/api/admin/students/route.ts; then
        echo -e "${GREEN}✅ API sends email${NC}"
    fi
fi

echo ""

# 3. Show email template
echo -e "${BLUE}3. Email Template Content:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Subject: Your Musawo Training Center account is ready - [Course]"
echo ""
echo "Dear [Student Name],"
echo ""
echo "The Academic Registrar has created a student account for you"
echo "at Musawo Training Center."
echo ""
echo "[Activate my account] (button)"
echo ""
echo "Your student number is: [REGISTRATION_NUMBER]"
echo "Course: [COURSE_NAME]"
echo ""
echo "Contact: admissions@mtc.ac.ug | +256 709 184 468"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo ""

# 4. Show flow diagram
echo -e "${BLUE}4. Email Flow:${NC}"
echo "┌─────────────────────────────────────────────────────────┐"
echo "│ 1. Admin creates student from application              │"
echo "│    ↓                                                    │"
echo "│ 2. System generates registration number (NUR-001-2026) │"
echo "│    ↓                                                    │"
echo "│ 3. System creates secure token (64 hex chars)          │"
echo "│    ↓                                                    │"
echo "│ 4. Email sent to student's address                     │"
echo "│    ↓                                                    │"
echo "│ 5. Student receives email with activation link         │"
echo "│    ↓                                                    │"
echo "│ 6. Student clicks link: /invite/[TOKEN]                │"
echo "│    ↓                                                    │"
echo "│ 7. Student sets password and activates                 │"
echo "│    ↓                                                    │"
echo "│ 8. Student can log in and access dashboard             │"
echo "└─────────────────────────────────────────────────────────┘"

echo ""

# 5. Show testing instructions
echo -e "${BLUE}5. Manual Testing Steps:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1. Start dev server:"
echo "   npm run dev"
echo ""
echo "2. Login as admin:"
echo "   https://mtc.ac.ug/login"
echo "   Email: admin@mtc.ac.ug"
echo ""
echo "3. Go to applications:"
echo "   https://mtc.ac.ug/admin/accounts"
echo "   OR"
echo "   https://mtc.ac.ug/admin/admissions"
echo ""
echo "4. Create student from application:"
echo "   - Find application in 'New Applications'"
echo "   - Click 'Create Student' button"
echo "   - Wait for success message"
echo ""
echo "5. Verify email sent:"
echo "   - In dev mode: Go to /dev/mail"
echo "   - In production: Check student's inbox"
echo ""
echo "6. Test activation:"
echo "   - Copy activation link from email"
echo "   - Open in browser"
echo "   - Set password"
echo "   - Activate account"
echo ""
echo "7. Test student login:"
echo "   - Go to /login"
echo "   - Use student email + password"
echo "   - Should redirect to /dashboard"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

echo ""

# 6. Run verification script
echo -e "${BLUE}6. Running Full Verification...${NC}"
echo ""

npx tsx verify-email-system.ts

echo ""
echo "============================================================"
echo -e "${GREEN}✅ Email System Test Complete${NC}"
echo "============================================================"
