const { connectDB, getDB } = require("../configs/db");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
dotenv.config();

async function run() {
  await connectDB();
  const db = getDB();
  console.log("Starting Migration and Seeding...");

  // 1. Schema adjustments
  try {
    await db.query(
      "ALTER TABLE fees CHANGE COLUMN fee_id fees_id INT AUTO_INCREMENT"
    );
    console.log("Updated fees table column fee_id -> fees_id");
  } catch (err) {
    // Already renamed or not existing
  }

  try {
    await db.query("RENAME TABLE exam TO exams");
    console.log("Renamed table exam -> exams");
  } catch (err) {
    // Already named exams
  }

  try {
    await db.query("CREATE OR REPLACE VIEW exam AS SELECT * FROM exams");
    console.log("Created view exam -> exams");
  } catch (err) {
    console.log("View error:", err.message);
  }

  try {
    await db.query(
      "ALTER TABLE attendences MODIFY COLUMN attendence_status VARCHAR(30) NOT NULL"
    );
  } catch (err) {}

  try {
    await db.query("ALTER TABLE attendences ADD COLUMN remarks VARCHAR(255) NULL");
  } catch (err) {}

  try {
    await db.query("ALTER TABLE classes ADD COLUMN room VARCHAR(100) NULL");
  } catch (err) {}

  try {
    await db.query("ALTER TABLE classes ADD COLUMN capacity INT NULL");
  } catch (err) {}

  try {
    await db.query(
      "ALTER TABLE teachers ADD COLUMN teacher_email VARCHAR(254) NULL"
    );
  } catch (err) {}

  try {
    await db.query(
      "ALTER TABLE teachers ADD COLUMN department VARCHAR(100) NULL"
    );
  } catch (err) {}

  try {
    await db.query(
      "ALTER TABLE teachers ADD COLUMN qualification VARCHAR(150) NULL"
    );
  } catch (err) {}

  try {
    await db.query(
      "ALTER TABLE teachers ADD COLUMN monthly_salary DECIMAL(12,2) NULL"
    );
  } catch (err) {}

  try {
    await db.query(
      "ALTER TABLE teachers ADD COLUMN employment_status VARCHAR(30) DEFAULT 'Active'"
    );
  } catch (err) {}

  // 2. Create notices and assignments tables if not existing
  await db.query(`
    CREATE TABLE IF NOT EXISTS notices (
      notice_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(180) NOT NULL,
      category VARCHAR(50) NOT NULL,
      date DATE NOT NULL,
      detail TEXT NOT NULL,
      class_id VARCHAR(50) DEFAULT 'All assigned',
      author VARCHAR(100) DEFAULT 'School Administration'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS assignments (
      assignment_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(180) NOT NULL,
      assignment_type VARCHAR(50) NOT NULL,
      class_id VARCHAR(50) NOT NULL,
      subject VARCHAR(100) NOT NULL,
      teacher VARCHAR(100) DEFAULT 'Teacher',
      assigned_date DATE NOT NULL,
      due_date DATE NOT NULL,
      description TEXT,
      notes TEXT,
      resource VARCHAR(255)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Check if data is already seeded
  const [classCount] = await db.query("SELECT COUNT(*) as count FROM classes");
  if (classCount[0].count === 0) {
    console.log("Seeding classes...");
    await db.query(`
      INSERT INTO classes (class_id, class_name, class_section, numberOfstudents, room, capacity) VALUES
      (1, '8', 'A', 6, 'Room 204', 35),
      (2, '7', 'B', 4, 'Room 105', 30),
      (3, '8', 'C', 4, 'Room 206', 35),
      (4, '10', 'A', 5, 'Room 301', 40),
      (5, 'Nursery', 'A', 4, 'Room 001', 25)
    `);
  }

  const [subjectCount] = await db.query("SELECT COUNT(*) as count FROM subjects");
  if (subjectCount[0].count === 0) {
    console.log("Seeding subjects...");
    await db.query(`
      INSERT INTO subjects (subject_id, subject_name) VALUES
      (1, 'Mathematics'),
      (2, 'Science'),
      (3, 'English'),
      (4, 'Hindi'),
      (5, 'Computer Science'),
      (6, 'Social Studies')
    `);
  }

  const [teacherCount] = await db.query("SELECT COUNT(*) as count FROM teachers");
  if (teacherCount[0].count === 0) {
    console.log("Seeding teachers...");
    await db.query(`
      INSERT INTO teachers (teacher_id, teacher_name, teacher_contact, teacher_subject_specialisation, teacher_joining_date, teacher_email, department, qualification, monthly_salary, employment_status) VALUES
      (1, 'Aditi Verma', '9876543201', 'Mathematics', '2021-04-01', 'aditi.verma@school.edu', 'Middle School Mathematics', 'M.Sc. Mathematics · B.Ed.', 54200.00, 'Active'),
      (2, 'Rajesh Kumar', '9876543202', 'Science', '2020-07-15', 'rajesh.kumar@school.edu', 'Science Department', 'M.Sc. Physics · B.Ed.', 52000.00, 'Active'),
      (3, 'Sunita Sharma', '9876543203', 'English', '2022-01-10', 'sunita.sharma@school.edu', 'Language Department', 'M.A. English · B.Ed.', 48000.00, 'Active'),
      (4, 'Vikram Malhotra', '9876543204', 'Computer Science', '2021-08-01', 'vikram.malhotra@school.edu', 'Computer Department', 'MCA · B.Tech CS', 56000.00, 'Active')
    `);

    await db.query(`
      INSERT INTO teacher_subjects (teacher_id, subject_id) VALUES
      (1, 1),
      (2, 2),
      (3, 3),
      (4, 5)
    `);
  }

  const [studentCount] = await db.query("SELECT COUNT(*) as count FROM students");
  if (studentCount[0].count === 0) {
    console.log("Seeding students...");
    await db.query(`
      INSERT INTO students (
        student_id, student_name, student_dob, student_gender, student_address, student_contact, student_admission_date, class_id,
        student_email, student_blood_group, student_religion, student_category, student_nationality, student_mother_tongue,
        student_birth_place, student_aadhaar, student_identification_mark, admission_number, roll_number, student_house,
        student_stream, previous_school, student_medium, student_board, academic_year, student_status, permanent_address,
        current_address, city, state, pincode, father_name, father_occupation, father_phone, mother_name, mother_occupation,
        mother_phone, emergency_contact_name, emergency_contact_phone, student_profile_pic
      ) VALUES
      (
        1, 'Aarav Sharma', '2012-08-12', 'Male', '123, Rose Villa, Sector 4, Rohini, Delhi', '9876543210', '2024-04-01', 1,
        'aarav.sharma@student.com', 'B+', 'Hindu', 'General', 'Indian', 'Hindi',
        'Delhi', '**** **** 1234', 'Mole on left cheek', '2024001', 1, 'Red House',
        'N/A', 'Kidzee Pre-School', 'English', 'CBSE', '2026-27', 'Regular', '123, Rose Villa, Sector 4, Rohini, Delhi - 110085',
        'Same as Permanent', 'Delhi', 'Delhi', '110085', 'Rajesh Sharma', 'Software Engineer', '9876543210', 'Neha Sharma', 'Teacher',
        '9876543211', 'Rajesh Sharma (Father)', '9876543210', 'https://img.magnific.com/premium-photo/cute-indian-little-school-boy-standing-school_130568-376.jpg'
      ),
      (
        2, 'Anaya Mehta', '2012-05-15', 'Female', '45, Palm Avenue, Delhi', '9876543212', '2024-04-01', 1,
        'anaya.mehta@student.com', 'O+', 'Hindu', 'General', 'Indian', 'Hindi',
        'Delhi', '**** **** 2345', 'None', '2024002', 2, 'Blue House',
        'N/A', 'St. Xavier School', 'English', 'CBSE', '2026-27', 'Regular', '45, Palm Avenue, Delhi',
        'Same as Permanent', 'Delhi', 'Delhi', '110001', 'Sanjay Mehta', 'Doctor', '9876543212', 'Kavita Mehta', 'Homemaker',
        '9876543213', 'Sanjay Mehta', '9876543212', ''
      ),
      (
        3, 'Dev Patel', '2012-11-20', 'Male', '78, Green Park, Delhi', '9876543214', '2024-04-01', 1,
        'dev.patel@student.com', 'A+', 'Hindu', 'General', 'Indian', 'Gujarati',
        'Ahmedabad', '**** **** 3456', 'Scar on forehead', '2024003', 3, 'Green House',
        'N/A', 'Delhi Public School', 'English', 'CBSE', '2026-27', 'Regular', '78, Green Park, Delhi',
        'Same as Permanent', 'Delhi', 'Delhi', '110016', 'Kiran Patel', 'Businessman', '9876543214', 'Bhavna Patel', 'Business',
        '9876543215', 'Kiran Patel', '9876543214', ''
      ),
      (
        4, 'Isha Verma', '2012-09-08', 'Female', '12, Model Town, Delhi', '9876543216', '2024-04-02', 1,
        'isha.verma@student.com', 'AB+', 'Hindu', 'General', 'Indian', 'Hindi',
        'Delhi', '**** **** 4567', 'None', '2024004', 4, 'Yellow House',
        'N/A', 'Modern School', 'English', 'CBSE', '2026-27', 'Regular', '12, Model Town, Delhi',
        'Same as Permanent', 'Delhi', 'Delhi', '110009', 'Alok Verma', 'Architect', '9876543216', 'Ritu Verma', 'Designer',
        '9876543217', 'Alok Verma', '9876543216', ''
      ),
      (
        5, 'Kabir Singh', '2012-03-30', 'Male', '99, Civil Lines, Delhi', '9876543218', '2024-04-02', 1,
        'kabir.singh@student.com', 'B-', 'Sikh', 'General', 'Indian', 'Punjabi',
        'Chandigarh', '**** **** 5678', 'None', '2024005', 5, 'Red House',
        'N/A', 'St. Columbus', 'English', 'CBSE', '2026-27', 'Regular', '99, Civil Lines, Delhi',
        'Same as Permanent', 'Delhi', 'Delhi', '110054', 'Harpreet Singh', 'Lawyer', '9876543218', 'Simran Kaur', 'Banker',
        '9876543219', 'Harpreet Singh', '9876543218', ''
      ),
      (
        6, 'Meera Joshi', '2012-07-22', 'Female', '67, Mayur Vihar, Delhi', '9876543220', '2024-04-03', 1,
        'meera.joshi@student.com', 'O-', 'Hindu', 'General', 'Indian', 'Hindi',
        'Jaipur', '**** **** 6789', 'Mole on chin', '2024006', 6, 'Blue House',
        'N/A', 'Ryan International', 'English', 'CBSE', '2026-27', 'Regular', '67, Mayur Vihar, Delhi',
        'Same as Permanent', 'Delhi', 'Delhi', '110091', 'Prakash Joshi', 'Professor', '9876543220', 'Anu Joshi', 'Lecturer',
        '9876543221', 'Prakash Joshi', '9876543220', ''
      ),
      (
        7, 'Aditya Rao', '2013-04-10', 'Male', '23, Vasant Kunj, Delhi', '9876543222', '2024-04-01', 2,
        'aditya.rao@student.com', 'A+', 'Hindu', 'General', 'Indian', 'Kannada',
        'Bangalore', '**** **** 7890', 'None', '2024007', 1, 'Green House',
        'N/A', 'Bishop Cotton', 'English', 'CBSE', '2026-27', 'Regular', '23, Vasant Kunj, Delhi',
        'Same as Permanent', 'Delhi', 'Delhi', '110070', 'Ramesh Rao', 'Executive', '9876543222', 'Deepa Rao', 'Homemaker',
        '9876543223', 'Ramesh Rao', '9876543222', ''
      ),
      (
        8, 'Diya Shah', '2013-06-18', 'Female', '56, Hauz Khas, Delhi', '9876543224', '2024-04-01', 2,
        'diya.shah@student.com', 'B+', 'Jain', 'General', 'Indian', 'Gujarati',
        'Delhi', '**** **** 8901', 'None', '2024008', 2, 'Yellow House',
        'N/A', 'Heritage School', 'English', 'CBSE', '2026-27', 'Regular', '56, Hauz Khas, Delhi',
        'Same as Permanent', 'Delhi', 'Delhi', '110016', 'Amit Shah', 'Chartered Accountant', '9876543224', 'Nidhi Shah', 'Accountant',
        '9876543225', 'Amit Shah', '9876543224', ''
      )
    `);
  }

  // Fees seeding
  const [feesCount] = await db.query("SELECT COUNT(*) as count FROM fees");
  if (feesCount[0].count === 0) {
    console.log("Seeding fees...");
    await db.query(`
      INSERT INTO fees (class_id, student_id, total_fees, date_of_payment, balance_due) VALUES
      (1, 1, 28600.00, '2026-05-08', 0.00),
      (1, 2, 28600.00, '2026-05-10', 0.00),
      (1, 3, 28600.00, '2026-04-15', 14300.00),
      (1, 4, 28600.00, '2026-04-12', 0.00),
      (1, 5, 28600.00, '2026-04-10', 14300.00),
      (1, 6, 28600.00, '2026-05-05', 0.00),
      (2, 7, 26000.00, '2026-05-01', 0.00),
      (2, 8, 26000.00, '2026-04-18', 13000.00)
    `);
  }

  // Exams seeding
  const [examsCount] = await db.query("SELECT COUNT(*) as count FROM exams");
  if (examsCount[0].count === 0) {
    console.log("Seeding exams...");
    await db.query(`
      INSERT INTO exams (exam_type, class_id, student_id, subject_id, marks, max_marks, exam_date) VALUES
      ('Mid Term', 1, 1, 1, 85.00, 100.00, '2026-10-14'),
      ('Mid Term', 1, 1, 2, 88.00, 100.00, '2026-10-16'),
      ('Mid Term', 1, 1, 3, 92.00, 100.00, '2026-10-18'),
      ('PT 1', 1, 1, 1, 42.00, 50.00, '2026-08-20'),
      ('PT 1', 1, 1, 2, 45.00, 50.00, '2026-08-22'),
      ('Mid Term', 1, 2, 1, 91.00, 100.00, '2026-10-14'),
      ('Mid Term', 1, 2, 2, 89.00, 100.00, '2026-10-16'),
      ('Mid Term', 1, 3, 1, 74.00, 100.00, '2026-10-14'),
      ('Mid Term', 1, 4, 1, 80.00, 100.00, '2026-10-14'),
      ('Mid Term', 1, 5, 1, 68.00, 100.00, '2026-10-14'),
      ('Mid Term', 1, 6, 1, 88.00, 100.00, '2026-10-14'),
      ('Mid Term', 2, 7, 1, 79.00, 100.00, '2026-10-14'),
      ('Mid Term', 2, 8, 1, 83.00, 100.00, '2026-10-14')
    `);
  }

  // Attendance seeding
  const [attendCount] = await db.query(
    "SELECT COUNT(*) as count FROM attendences"
  );
  if (attendCount[0].count === 0) {
    console.log("Seeding attendance records...");
    const today = new Date().toISOString().slice(0, 10);
    await db.query(`
      INSERT INTO attendences (class_id, student_id, teacher_id, date, attendence_status, remarks) VALUES
      (1, 1, 1, '${today}', 'present', 'On time'),
      (1, 2, 1, '${today}', 'present', 'On time'),
      (1, 3, 1, '${today}', 'absent', 'Informed absence'),
      (1, 4, 1, '${today}', 'present', 'On time'),
      (1, 5, 1, '${today}', 'leave', 'Medical leave'),
      (1, 6, 1, '${today}', 'present', 'On time'),
      (2, 7, 1, '${today}', 'present', 'On time'),
      (2, 8, 1, '${today}', 'present', 'On time'),
      (1, 1, 1, '2026-10-25', 'present', 'On time'),
      (1, 1, 1, '2026-10-26', 'present', 'On time'),
      (1, 1, 1, '2026-10-27', 'present', 'On time')
    `);
  }

  // Notices seeding
  const [noticeCount] = await db.query("SELECT COUNT(*) as count FROM notices");
  if (noticeCount[0].count === 0) {
    console.log("Seeding notices...");
    await db.query(`
      INSERT INTO notices (title, category, date, detail, class_id, author) VALUES
      ('Parent-Teacher Meeting (PTM)', 'Important', '2026-10-29', 'PTM will be conducted this Saturday from 9:00 AM to 12:30 PM. Parents are requested to adhere to the given time slots.', 'All assigned', 'Principal Office'),
      ('Diwali Break & Holidays', 'Holiday', '2026-10-28', 'The school will remain closed for Diwali break starting next week. Holiday assignments have been distributed.', 'All assigned', 'Administration'),
      ('Mathematics Unit Test 2', 'Class Test', '2026-10-27', 'Class 8-A Mathematics Unit Test on Linear Equations will be held on Monday.', '8-A', 'Aditi Verma'),
      ('Science Exhibition 2026', 'Activities', '2026-10-26', 'Annual Science Exhibition project submissions are now open. Interested students contact Mr. Rajesh Kumar.', 'All assigned', 'Science Dept')
    `);
  }

  // Assignments seeding
  const [assignCount] = await db.query(
    "SELECT COUNT(*) as count FROM assignments"
  );
  if (assignCount[0].count === 0) {
    console.log("Seeding assignments...");
    await db.query(`
      INSERT INTO assignments (title, assignment_type, class_id, subject, teacher, assigned_date, due_date, description, notes, resource) VALUES
      ('Linear Equations Problem Set', 'Homework', '8-A', 'Mathematics', 'Aditi Verma', '2026-10-25', '2026-11-02', 'Solve questions 1 through 15 from Chapter 4 Exercise 4.2 in your homework notebook.', 'Focus on word problems in part B', 'NCERT Textbook Chapter 4'),
      ('Light & Optics Lab Report', 'Classwork', '8-A', 'Science', 'Rajesh Kumar', '2026-10-26', '2026-11-04', 'Write down the experiment observation table for reflection of light using plane mirrors.', 'Diagrams must be neatly labelled', 'Lab Manual Experiment 3'),
      ('Formal Letter Writing', 'Homework', '8-A', 'English', 'Sunita Sharma', '2026-10-24', '2026-10-31', 'Write a letter to the Municipal Commissioner requesting better street lighting in your area.', 'Strictly follow CBSE format', 'English Grammar Workbook')
    `);
  }

  // User credentials update:
  // Ensure standard, convenient logins:
  // admin / admin123
  // teacher / teacher123
  // student / student123
  // And keep admin1 / S001 / T001 with these standard passwords
  console.log("Configuring standard user credentials...");
  const adminHash = await bcrypt.hash("admin123", 10);
  const teacherHash = await bcrypt.hash("teacher123", 10);
  const studentHash = await bcrypt.hash("student123", 10);

  // Update existing users
  await db.query(
    "UPDATE users SET password = ? WHERE username = 'admin1' OR username = 'admin'",
    [adminHash]
  );
  await db.query(
    "UPDATE users SET password = ?, teacher_id = 1 WHERE username = 'T001' OR username = 'teacher'",
    [teacherHash]
  );
  await db.query(
    "UPDATE users SET password = ?, student_id = 1 WHERE username = 'S001' OR username = 'student'",
    [studentHash]
  );

  // Insert standard fallback accounts if not existing
  const [adminUser] = await db.query(
    "SELECT * FROM users WHERE username = 'admin'"
  );
  if (adminUser.length === 0) {
    await db.query(
      "INSERT INTO users (username, password, role, student_id, teacher_id) VALUES (?, ?, 'admin', NULL, NULL)",
      ["admin", adminHash]
    );
  }

  const [studentUser] = await db.query(
    "SELECT * FROM users WHERE username = 'student'"
  );
  if (studentUser.length === 0) {
    await db.query(
      "INSERT INTO users (username, password, role, student_id, teacher_id) VALUES (?, ?, 'student', 1, NULL)",
      ["student", studentHash]
    );
  }

  const [teacherUser] = await db.query(
    "SELECT * FROM users WHERE username = 'teacher'"
  );
  if (teacherUser.length === 0) {
    await db.query(
      "INSERT INTO users (username, password, role, student_id, teacher_id) VALUES (?, ?, 'teacher', NULL, 1)",
      ["teacher", teacherHash]
    );
  }

  console.log("All migrations and seeding completed successfully!");
  process.exit(0);
}

run().catch((err) => {
  console.error("Migration/Seed error:", err);
  process.exit(1);
});
