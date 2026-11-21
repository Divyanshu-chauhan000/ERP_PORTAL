export const DEMO_STUDENT_CLASS = "8-A";
export const DEMO_STUDENT_ID = "S0801";
export const TEACHER_NOTICE_KEY = "erpDemoTeacherNotices";
export const TEACHER_ASSIGNMENT_KEY = "erpDemoTeacherAssignments";
export const TEACHER_RESULT_KEY = "erpDemoTeacherResults";

export const teacherClasses = [
  {
    id: "8-A",
    subject: "Mathematics",
    subjects: ["Mathematics", "Statistics"],
    students: 35,
    room: "Room 204",
    classTeacher: true,
  },
  {
    id: "7-B",
    subject: "Mathematics",
    subjects: ["Mathematics"],
    students: 30,
    room: "Room 105",
    classTeacher: false,
  },
  {
    id: "8-C",
    subject: "Mathematics",
    subjects: ["Mathematics"],
    students: 35,
    room: "Room 206",
    classTeacher: false,
  },
];

export const teacherRosters = {
  "8-A": [
    { id: "S0801", name: "Aarav Sharma", roll: 1, status: "Present" },
    { id: "S0802", name: "Anaya Mehta", roll: 2, status: "Present" },
    { id: "S0803", name: "Dev Patel", roll: 3, status: "Absent" },
    { id: "S0804", name: "Isha Verma", roll: 4, status: "Present" },
    { id: "S0805", name: "Kabir Singh", roll: 5, status: "Leave" },
    { id: "S0806", name: "Meera Joshi", roll: 6, status: "Present" },
  ],
  "7-B": [
    { id: "S0701", name: "Aditya Rao", roll: 1, status: "Present" },
    { id: "S0702", name: "Diya Shah", roll: 2, status: "Present" },
    { id: "S0703", name: "Rohan Das", roll: 3, status: "Absent" },
    { id: "S0704", name: "Sara Khan", roll: 4, status: "Present" },
  ],
  "8-C": [
    { id: "S0811", name: "Arjun Nair", roll: 1, status: "Present" },
    { id: "S0812", name: "Myra Kapoor", roll: 2, status: "Present" },
    { id: "S0813", name: "Reyansh Gupta", roll: 3, status: "Present" },
    { id: "S0814", name: "Tara Iyer", roll: 4, status: "Absent" },
  ],
};

export const teacherSchedule = [
  {
    time: "08:30 AM",
    classId: "8-A",
    subject: "Mathematics",
    room: "Room 204",
    kind: "Theory Lecture",
  },
  {
    time: "09:20 AM",
    classId: "7-B",
    subject: "Mathematics",
    room: "Room 105",
    kind: "Exercise Session",
  },
  {
    time: "10:30 AM",
    classId: "",
    subject: "Staff Room / Office Hours",
    room: "Faculty Room 12",
    kind: "Planning & Prep",
  },
  {
    time: "11:20 AM",
    classId: "8-C",
    subject: "Mathematics",
    room: "Room 206",
    kind: "Problem Solving",
  },
  {
    time: "01:00 PM",
    classId: "8-A",
    subject: "Doubt Clearing Session",
    room: "Room 204",
    kind: "Class Teacher Period",
  },
];

export const teacherPeriodTimes = [
  "08:30 - 09:15",
  "09:20 - 10:05",
  "10:20 - 11:05",
  "11:10 - 11:55",
  "12:30 - 01:15",
  "01:20 - 02:05",
];

export const teacherTimetable = [
  {
    day: "Monday",
    periods: ["Class 8-A", "Class 7-B", "—", "Class 8-C", "Office Hours", "—"],
  },
  {
    day: "Tuesday",
    periods: ["Class 7-B", "Class 8-A", "Class 8-C", "—", "Doubt Clearing", "—"],
  },
  {
    day: "Wednesday",
    periods: ["—", "Class 8-A", "Class 7-B", "Class 8-C", "Lab / Activity", "—"],
  },
  {
    day: "Thursday",
    periods: ["Class 8-C", "—", "Class 8-A", "Class 7-B", "Staff Meeting", "—"],
  },
  {
    day: "Friday",
    periods: ["Class 8-A", "Class 7-B", "—", "Class 8-C", "Remedial", "—"],
  },
];

export const teacherNotices = [
  {
    id: "N101",
    title: "Mathematics Unit Test 2",
    category: "Class Test",
    classId: "8-A",
    date: "2026-10-27",
    detail: "Linear Equations Unit Test for Class 8-A on Monday. Please revise exercise 4.1 to 4.3.",
    author: "Aditi Verma",
  },
  {
    id: "N102",
    title: "Graph Paper & Geometry Kit",
    category: "Homework",
    classId: "7-B",
    date: "2026-10-26",
    detail: "All students of 7-B must bring graph paper and full geometry box for tomorrow's class.",
    author: "Aditi Verma",
  },
  {
    id: "N103",
    title: "Parent-Teacher Meeting Preparation",
    category: "Schedule",
    classId: "All assigned",
    date: "2026-10-25",
    detail: "Class 8-A students should ensure their test notebooks are signed by Friday.",
    author: "Aditi Verma",
  },
];

export const initialAssignments = [
  {
    id: "ASSIGN-101",
    title: "Linear Equations Practice Set",
    type: "Homework",
    classId: "8-A",
    subject: "Mathematics",
    teacher: "Aditi Verma",
    dueDate: "2026-11-02",
    description: "Complete problems 1 to 15 from Chapter 4 Exercise 4.2 in your homework notebook.",
    notes: "Pay special attention to question 8 and 12.",
    resource: "NCERT Textbook Chapter 4",
  },
  {
    id: "ASSIGN-102",
    title: "Fractions & Decimals Revision",
    type: "Classwork",
    classId: "7-B",
    subject: "Mathematics",
    teacher: "Aditi Verma",
    dueDate: "2026-10-31",
    description: "Solve worksheet distributed in class and paste it in your class notebook.",
    notes: "Show all calculation steps clearly.",
    resource: "Worksheet Set 3",
  },
];

export const assessmentStudents = [
  { studentId: "S0801", name: "Aarav Sharma", marks: 85 },
  { studentId: "S0802", name: "Anaya Mehta", marks: 91 },
  { studentId: "S0803", name: "Dev Patel", marks: 74 },
  { studentId: "S0804", name: "Isha Verma", marks: 80 },
  { studentId: "S0805", name: "Kabir Singh", marks: 68 },
  { studentId: "S0806", name: "Meera Joshi", marks: 88 },
];

export function readDemoList(key, fallback = []) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function writeDemoList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
