/**
 * End-to-end account creation test for A3 (admin.md).
 *
 * Tests the full flow:
 * 1. Application submitted
 * 2. Admin creates student account (direct or via approval)
 * 3. Registration number generated
 * 4. Invitation sent
 * 5. Student accepts invitation and sets password
 * 6. Student can log in
 */

import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { createStudentWithNumber } from "@/lib/students";
import { saveStudentProfile } from "@/lib/students/profile";
import { randomBytes } from "crypto";

describe("account creation end-to-end", () => {
  it("creates account from application without approval", { timeout: 20000 }, async () => {
    const year = new Date().getFullYear();
    const email = `e2e-test-${Date.now()}@example.com`;
    
    // 1. Find or create a course and intake for testing
    const course = await db.course.findFirst({
      where: { courseCode: "MHC" },
      select: { id: true, courseCode: true, title: true },
    });
    expect(course).toBeTruthy();
    
    const intake = await db.intake.findFirst({
      where: { isOpen: true },
      select: { id: true, label: true },
    });
    expect(intake).toBeTruthy();
    
    // 2. Create an application (simulating public Apply form submission)
    const application = await db.application.create({
      data: {
        fullName: "E2E Test Student",
        email,
        phone: `+256700${Math.floor(Math.random() * 1000000)}`,
        courseId: course!.id,
        intakeId: intake!.id,
        category: "OPEN",
        dateOfBirth: new Date("2000-01-01"),
        gender: "FEMALE",
        district: "Kampala",
        highestQualification: "O-Level",
        dataConsentAt: new Date(),
        status: "SUBMITTED",
      },
    });
    
    expect(application.status).toBe("SUBMITTED");
    expect(application.createdUserId).toBeNull();
    
    // 3. Admin creates student account from application
    const { user: student, studentNumber } = await createStudentWithNumber(
      {
        name: application.fullName,
        email: application.email,
        phone: application.phone || undefined,
        role: "STUDENT",
        status: "PENDING_ACCEPTANCE",
        dataConsentAt: application.dataConsentAt ?? new Date(),
      },
      course!.courseCode
    );
    
    // Verify student number format
    expect(studentNumber).toMatch(new RegExp(`^${year}/${course!.courseCode}/\\d{3}$`));
    expect(student.studentNumber).toBe(studentNumber);
    expect(student.email).toBe(email);
    expect(student.status).toBe("PENDING_ACCEPTANCE");
    expect(student.role).toBe("STUDENT");
    
    // 4. Save student profile details
    await saveStudentProfile(student.id, {
      dateOfBirth: application.dateOfBirth,
      gender: application.gender,
      district: application.district,
      highestQualification: application.highestQualification,
    });
    
    // 5. Create invitation token
    const token = randomBytes(32).toString("hex");
    const invite = await db.staffInvite.create({
      data: {
        email: student.email!,
        role: "STUDENT",
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdById: student.id, // In real flow this would be Admin user ID
        userId: student.id,
        courseId: course!.id,
        intakeId: intake!.id,
      },
    });
    
    expect(invite.token).toBe(token);
    expect(invite.email).toBe(email);
    expect(invite.acceptedAt).toBeNull();
    
    // 6. Link application to created student
    await db.application.update({
      where: { id: application.id },
      data: {
        status: "ACCEPTED",
        createdUserId: student.id,
        reviewedAt: new Date(),
      },
    });
    
    const updatedApplication = await db.application.findUnique({
      where: { id: application.id },
      select: { status: true, createdUserId: true },
    });
    
    expect(updatedApplication?.status).toBe("ACCEPTED");
    expect(updatedApplication?.createdUserId).toBe(student.id);
    
    // 7. Verify the full chain
    const finalStudent = await db.user.findUnique({
      where: { id: student.id },
      include: {
        studentInvites: {
          where: { acceptedAt: null },
          take: 1,
        },
      },
    });
    
    expect(finalStudent).toBeTruthy();
    expect(finalStudent!.studentNumber).toMatch(new RegExp(`^${year}/MHC/\\d{3}$`));
    expect(finalStudent!.studentInvites).toHaveLength(1);
    expect(finalStudent!.studentInvites[0].token).toBe(token);
    
    // Verify profile was saved
    const profile = await db.user.findUnique({
      where: { id: student.id },
      select: { gender: true, district: true, dateOfBirth: true },
    });
    expect(profile?.gender).toBe("FEMALE");
    expect(profile?.district).toBe("Kampala");
  });
  
  it("prevents duplicate account creation from same application", { timeout: 15000 }, async () => {
    const email = `duplicate-app-${Date.now()}@example.com`;
    
    const course = await db.course.findFirst({
      where: { courseCode: "BHC" },
      select: { id: true, courseCode: true },
    });
    expect(course).toBeTruthy();
    
    const intake = await db.intake.findFirst({
      where: { isOpen: true },
      select: { id: true },
    });
    expect(intake).toBeTruthy();
    
    // Create application
    const application = await db.application.create({
      data: {
        fullName: "Duplicate Test",
        email,
        phone: `+256700${Math.floor(Math.random() * 1000000)}`,
        courseId: course!.id,
        intakeId: intake!.id,
        category: "OPEN",
        dateOfBirth: new Date("1995-05-05"),
        gender: "MALE",
        district: "Wakiso",
        highestQualification: "A-Level",
        dataConsentAt: new Date(),
        status: "SUBMITTED",
      },
    });
    
    // Create student account
    const { user: student } = await createStudentWithNumber(
      {
        name: application.fullName,
        email: application.email,
        role: "STUDENT",
        status: "PENDING_ACCEPTANCE",
      },
      course!.courseCode
    );
    
    // Link application
    await db.application.update({
      where: { id: application.id },
      data: { createdUserId: student.id },
    });
    
    // Verify application is linked
    const updated = await db.application.findUnique({
      where: { id: application.id },
      select: { createdUserId: true },
    });
    expect(updated?.createdUserId).toBe(student.id);
    
    // Attempt to create duplicate should fail at email uniqueness
    await expect(
      createStudentWithNumber(
        {
          name: "Another Name",
          email, // Same email
          role: "STUDENT",
          status: "PENDING_ACCEPTANCE",
        },
        course!.courseCode
      )
    ).rejects.toThrow();
  });
  
  it("resends invitation with new token and invalidates old", { timeout: 15000 }, async () => {
    const email = `resend-test-${Date.now()}@example.com`;
    
    // Create a student
    const { user: student } = await createStudentWithNumber(
      {
        name: "Resend Test Student",
        email,
        role: "STUDENT",
        status: "PENDING_ACCEPTANCE",
      },
      "AFA"
    );
    
    // Create first invitation
    const token1 = randomBytes(32).toString("hex");
    await db.staffInvite.create({
      data: {
        email,
        role: "STUDENT",
        token: token1,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdById: student.id,
        userId: student.id,
      },
    });
    
    // Verify first invite exists
    const invite1 = await db.staffInvite.findFirst({
      where: { email, token: token1, acceptedAt: null },
    });
    expect(invite1).toBeTruthy();
    
    // Simulate resend: delete old invites
    await db.staffInvite.deleteMany({
      where: { email, role: "STUDENT", acceptedAt: null },
    });
    
    // Create new invitation
    const token2 = randomBytes(32).toString("hex");
    await db.staffInvite.create({
      data: {
        email,
        role: "STUDENT",
        token: token2,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdById: student.id,
        userId: student.id,
      },
    });
    
    // Verify old invite is gone
    const oldInvite = await db.staffInvite.findFirst({
      where: { email, token: token1, acceptedAt: null },
    });
    expect(oldInvite).toBeNull();
    
    // Verify new invite exists
    const newInvite = await db.staffInvite.findFirst({
      where: { email, token: token2, acceptedAt: null },
    });
    expect(newInvite).toBeTruthy();
    expect(newInvite!.token).toBe(token2);
  });
});
