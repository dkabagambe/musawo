# Attendance Tracking Guide for Tutors

## Overview
Your system already has a **comprehensive attendance tracking system** that tutors can use during and after classes!

---

## 🎯 What Tutors Can Do

### **1. Roll Call (During or After Class)**
Tutors can mark attendance at two points:
- ✅ **Start Roll Call** - Mark who was present at the beginning
- ✅ **End Roll Call** - Mark who stayed until the end

### **2. Attendance Statuses**
For each student, tutors can mark:
- **Present** - Student attended
- **Late** - Student arrived late
- **Absent** - Student didn't attend
- **Excused** - Student had valid excuse

### **3. Comments**
- Tutors can add optional comments for each student
- Useful for notes like "Left early due to emergency"

### **4. Quick Actions**
- **Mark All Present** - Quick button to mark everyone present
- **Mark All Absent** - Quick button to mark everyone absent

### **5. Waiting Room (During Live Classes)**
- See students requesting to join
- Admit individual students or all enrolled students
- See who raised their hand

### **6. Student Presence Tracking**
Real-time view of:
- **Online** - Students connected to platform
- **In Class** - Students actively in the class
- **Offline** - Students not connected
- Updates every 30 seconds automatically

### **7. Microphone Controls (Live Classes)**
- Allow individual students to speak
- Mute/unmute all students
- Grant presenter rights to students
- See who requested to speak

### **8. Export Attendance**
- **Download CSV** - Excel-compatible format
- **Download PDF** - Printable attendance sheet

---

## 📍 How to Access

### **Method 1: From Classes Page**
1. Go to **Tutor Portal** → **Live Classes**
2. Find your class
3. Click **"Roll call"** button

### **Method 2: Direct Navigation**
1. Go to **Tutor Portal** → **Attendance**
2. Select the class from dropdown
3. Mark attendance

### **URL:**
```
/tutor/attendance?classId={your-class-id}
```

---

## 🔄 Workflow Example

### **Before Class:**
1. Create class and start it
2. Students request to join
3. Admit all enrolled students

### **During Class:**
1. Take **Start Roll Call**
2. Mark who is present/late/absent
3. Add comments if needed
4. Click **"Save attendance"**

### **At End of Class:**
1. Switch to **End Roll Call**
2. Mark who stayed until end
3. Save attendance again

### **After Class:**
1. Download **CSV** or **PDF**
2. Submit to administration if needed
3. Records are saved permanently

---

## 💡 Features Breakdown

### **Automatic Features:**
✅ Student list auto-populated from enrolled students  
✅ Real-time presence tracking  
✅ Waiting room for admission control  
✅ Microphone/presenter controls for live classes  
✅ Auto-refresh every 10 seconds  

### **Manual Actions Required:**
📝 Mark attendance status (Present/Late/Absent/Excused)  
📝 Add optional comments  
📝 Save attendance (click button)  
📝 Admit students from waiting room  
📝 Export attendance records  

---

## 📊 Attendance Data Captured

For each student, the system tracks:
- **Student Name**
- **Student Number**
- **Start Mark** (Present/Late/Absent/Excused)
- **End Mark** (Present/Late/Absent/Excused)
- **Start Comment** (optional notes)
- **End Comment** (optional notes)
- **Admission Time** (when admitted to class)
- **Join Time** (when actually joined)
- **Leave Time** (when left class)
- **Self Check-in** (if student checked in themselves)
- **Hand Raised** (if student requested to speak)
- **Speaking Status** (Listen Only / Requested / Can Speak)

---

## 🎨 User Interface

### **Main Sections:**

#### **1. Class Selector**
```
[Dropdown: Select Class]
Course Name · Class Title · Date
```

#### **2. Roll Call Controls**
```
[Start/End Roll Call Dropdown]
[Mark All Present] [Mark All Absent]
[Allow All Microphones] [Mute All]
```

#### **3. Student List**
```
Student Name           Student# [Status ▼] [Comment____]
John Doe              MTC001   [Present ▼] [Optional___]
Jane Smith            MTC002   [Late    ▼] [Arrived 10m]
...
                            [Save Attendance Button]
```

#### **4. Waiting Room** (During Live Classes)
```
Waiting Room - 3 students waiting for entry

John Doe       MTC001  [Admit]
Jane Smith     MTC002  [Admit]
...
              [Admit Requests] [Admit All Enrolled]
```

#### **5. Raised Hands** (During Live Classes)
```
Raised Hands

Jane Smith     [Allow to Speak]
John Doe       [Allow to Speak]
```

#### **6. Student Presence**
```
5 online · 3 in class · 20 enrolled

🟢 John Doe        in class · 10:30 AM
🟡 Jane Smith      online · 10:28 AM  
⚪ Bob Johnson     offline
```

#### **7. Export Options**
```
[Download Attendance CSV] [Download Attendance PDF]
```

---

## 📥 Export Formats

### **CSV Format** (Excel-Compatible)
```csv
Class,Course,Date,Student,Student#,Status,Comment
Block 1,Medical Care,2026-12-12,John Doe,MTC001,Present,
Block 1,Medical Care,2026-12-12,Jane Smith,MTC002,Late,Arrived 10 min late
```

### **PDF Format** (Printable)
```
ATTENDANCE REPORT
Class: Block 1 Live Session
Course: Medical Home Care
Date: December 12, 2026

Student Name    Student#    Status    Comment
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
John Doe        MTC001      Present   
Jane Smith      MTC002      Late      Arrived 10 min late
Bob Johnson     MTC003      Absent    
```

---

## 🔐 Permissions

### **Who Can Do What:**

**Tutors (INSTRUCTOR role):**
- ✅ View attendance
- ✅ Mark attendance  
- ✅ Add comments
- ✅ Admit students
- ✅ Control microphones
- ✅ Export attendance

**Admins:**
- ✅ All tutor permissions
- ✅ View all classes
- ✅ Override attendance

**Students:**
- ✅ Request admission
- ✅ Self check-in (if enabled)
- ✅ Raise hand
- ❌ Cannot mark attendance

---

## 🚀 Best Practices

### **For Accuracy:**
1. Take attendance at **start** and **end** of class
2. Use **Late** status for students who arrive after 10 minutes
3. Add **comments** for unusual situations
4. Use **Excused** for pre-approved absences

### **For Efficiency:**
1. Use **"Admit All Enrolled"** at class start
2. Use **"Mark All Present"** then adjust exceptions
3. Enable **Self Check-in** for large classes
4. Download reports weekly for records

### **For Live Classes:**
1. Admit students from waiting room promptly
2. Mute all by default, allow speak on request
3. Monitor raised hands section
4. Use presenter role for student presentations

---

## 🐛 Troubleshooting

### **Student not in list?**
- Check if student is enrolled in course
- Verify course has active/paid status
- Refresh the page

### **Can't save attendance?**
- Check internet connection
- Ensure you have permission
- Try refreshing and re-marking

### **Presence shows offline but student is in class?**
- Presence updates every 30 seconds
- Ask student to refresh their page
- Check their internet connection

### **Export not working?**
- Try the other format (CSV/PDF)
- Check if class has any enrolled students
- Ensure browser allows downloads

---

## 📝 Common Scenarios

### **Scenario 1: Small Class (5-10 students)**
1. Start class → Admit all enrolled
2. During class → Take start roll call
3. Manual mark each student (easy with small numbers)
4. End of class → Take end roll call
5. Export PDF for records

### **Scenario 2: Large Class (30+ students)**
1. Enable self check-in when creating class
2. Start class → Admit all enrolled
3. Use "Mark All Present"
4. Manually adjust absent/late students
5. Students can self check-in
6. Export CSV for records

### **Scenario 3: Workshop/Lab (Hands-on)**
1. Admit students as they arrive
2. Use raised hands for questions
3. Grant presenter rights for demonstrations
4. Take attendance at multiple points
5. Add comments about participation

---

## ✅ Summary

You already have a **fully functional attendance tracking system** with:

**Core Features:**
- ✅ Roll call at start and end
- ✅ Multiple attendance statuses
- ✅ Optional comments
- ✅ Quick mark all actions

**Live Class Features:**
- ✅ Waiting room with admission
- ✅ Real-time presence tracking
- ✅ Microphone controls
- ✅ Raised hands queue
- ✅ Presenter permissions

**Export Features:**
- ✅ CSV download
- ✅ PDF download
- ✅ Permanent records

**Everything is ready to use!** No additional setup needed. 🎉

---

## 🔗 Related Links

- **Tutor Attendance Page**: `/tutor/attendance`
- **Class Management**: `/tutor/classes`
- **Student List**: `/tutor/students`

---

**Last Updated**: December 12, 2026  
**Status**: ✅ Fully Operational
