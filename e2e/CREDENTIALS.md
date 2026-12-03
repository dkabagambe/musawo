# Test Credentials for E2E Testing

## Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Director | director@mtc.ac.ug | Director@2026 |
| Principal | principal@mtc.ac.ug | Principal@2026 |
| Admin | admin@mtc.ac.ug | Admin@2026 |
| IT Admin | itadmin@mtc.ac.ug | Makeit@2026 |
| Tutor | tutor@mtc.ac.ug | Joelm@2026 |
| Tutor 1 | tutor1@mtc.ac.ug | Tutor@2026 |
| Student 1 | student1@mtc.ac.ug | Default@2026 |
| Student 2 | student2@mtc.ac.ug | Default@2027 |
| Student 3 | student3@mtc.ac.ug | Default@2028 |
| Student 4 | student4@mtc.ac.ug | Default@2029 |

## Usage in Tests

```typescript
// Set in environment for Playwright tests
export PRESENTATION_PASSWORD='{"director@mtc.ac.ug":"Director@2026","principal@mtc.ac.ug":"Principal@2026","admin@mtc.ac.ug":"Admin@2026","itadmin@mtc.ac.ug":"Makeit@2026","tutor@mtc.ac.ug":"Joelm@2026","tutor1@mtc.ac.ug":"Tutor@2026","student1@mtc.ac.ug":"Default@2026","student2@mtc.ac.ug":"Default@2027","student3@mtc.ac.ug":"Default@2028","student4@mtc.ac.ug":"Default@2029"}'
```

## Running Tests

```bash
# Run all role tabs verification
PRESENTATION_PASSWORD='{"director@mtc.ac.ug":"Director@2026","principal@mtc.ac.ug":"Principal@2026","admin@mtc.ac.ug":"Admin@2026","itadmin@mtc.ac.ug":"Makeit@2026","tutor@mtc.ac.ug":"Joelm@2026","tutor1@mtc.ac.ug":"Tutor@2026","student1@mtc.ac.ug":"Default@2026","student2@mtc.ac.ug":"Default@2027","student3@mtc.ac.ug":"Default@2028","student4@mtc.ac.ug":"Default@2029"}' npx playwright test e2e/all-roles-tabs-verification.spec.ts

# Run student tests
PRESENTATION_PASSWORD='{"student1@mtc.ac.ug":"Default@2026"}' npx playwright test e2e/student-*.spec.ts

# Run tutor tests
PRESENTATION_PASSWORD='{"tutor@mtc.ac.ug":"Joelm@2026"}' npx playwright test e2e/tutor-*.spec.ts
```
