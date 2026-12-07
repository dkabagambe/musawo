/**
 * Account creation tests for A3 (admin.md).
 *
 * Tests the Admin's ability to create student accounts from applications,
 * including registration number generation, invitation management, and approval flow.
 */

import { describe, expect, it, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { createStudentWithNumber } from "@/lib/students";

describe("account creation from applications", () => {
  describe("student number generation", () => {
    it("generates unique sequential numbers per course per year", { timeout: 15000 }, async () => {
      const year = new Date().getFullYear();
      
      // Create first student for MHC
      const { studentNumber: num1 } = await createStudentWithNumber(
        {
          name: "Test Student 1",
          email: `test1-${Date.now()}@example.com`,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "MHC"
      );
      
      expect(num1).toMatch(new RegExp(`^${year}/MHC/\\d{3}$`));
      
      // Create second student for MHC
      const { studentNumber: num2 } = await createStudentWithNumber(
        {
          name: "Test Student 2",
          email: `test2-${Date.now()}@example.com`,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "MHC"
      );
      
      expect(num2).toMatch(new RegExp(`^${year}/MHC/\\d{3}$`));
      expect(num2).not.toBe(num1);
      
      // Extract sequence numbers and verify they're sequential
      const seq1 = parseInt(num1.split("/")[2], 10);
      const seq2 = parseInt(num2.split("/")[2], 10);
      expect(seq2).toBeGreaterThan(seq1);
    });

    it("maintains separate sequences per course", { timeout: 15000 }, async () => {
      const year = new Date().getFullYear();
      
      const { studentNumber: mhcNum } = await createStudentWithNumber(
        {
          name: "MHC Student",
          email: `mhc-${Date.now()}@example.com`,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "MHC"
      );
      
      const { studentNumber: bhcNum } = await createStudentWithNumber(
        {
          name: "BHC Student",
          email: `bhc-${Date.now()}@example.com`,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "BHC"
      );
      
      expect(mhcNum).toMatch(new RegExp(`^${year}/MHC/\\d{3}$`));
      expect(bhcNum).toMatch(new RegExp(`^${year}/BHC/\\d{3}$`));
    });

    it("prevents duplicate student numbers", async () => {
      const { user: student1, studentNumber } = await createStudentWithNumber(
        {
          name: "Unique Test",
          email: `unique-${Date.now()}@example.com`,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "MHC"
      );
      
      expect(student1.studentNumber).toBe(studentNumber);
      
      // Verify uniqueness in database
      const count = await db.user.count({
        where: { studentNumber },
      });
      expect(count).toBe(1);
    });
  });

  describe("duplicate prevention", () => {
    it("prevents duplicate email addresses", { timeout: 15000 }, async () => {
      const email = `duplicate-test-${Date.now()}@example.com`;
      
      await createStudentWithNumber(
        {
          name: "First Student",
          email,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "MHC"
      );
      
      // Second attempt with same email should fail
      await expect(
        createStudentWithNumber(
          {
            name: "Second Student",
            email,
            role: "STUDENT",
            status: "PENDING_ACCEPTANCE",
          },
          "MHC"
        )
      ).rejects.toThrow();
    });
  });

  describe("account status flow", () => {
    it("creates accounts with PENDING_ACCEPTANCE status", { timeout: 15000 }, async () => {
      const { user } = await createStudentWithNumber(
        {
          name: "Pending Student",
          email: `pending-${Date.now()}@example.com`,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "MHC"
      );
      
      expect(user.status).toBe("PENDING_ACCEPTANCE");
      expect(user.role).toBe("STUDENT");
    });

    it("assigns registration number at creation time", async () => {
      const { user, studentNumber } = await createStudentWithNumber(
        {
          name: "Registration Test",
          email: `regtest-${Date.now()}@example.com`,
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        "MHC"
      );
      
      expect(studentNumber).toBeTruthy();
      expect(user.studentNumber).toBe(studentNumber);
      expect(studentNumber).toMatch(/^\d{4}\/MHC\/\d{3}$/);
    });
  });
});
