-- Run this against the database named by DB_NAME before starting the API.
-- This schema is for a new installation; back up and migrate existing data separately.

CREATE TABLE IF NOT EXISTS classes (
  class_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  class_name VARCHAR(50) NOT NULL,
  class_section VARCHAR(20) NOT NULL,
  numberOfstudents INT UNSIGNED NOT NULL DEFAULT 0,
  room VARCHAR(100) NULL,
  capacity INT UNSIGNED NULL,
  PRIMARY KEY (class_id),
  UNIQUE KEY uq_classes_name_section (class_name, class_section)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS students (
  student_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_name VARCHAR(150) NOT NULL,
  student_dob DATE NOT NULL,
  student_gender VARCHAR(30) NOT NULL,
  student_address TEXT NOT NULL,
  student_contact VARCHAR(30) NOT NULL,
  student_admission_date DATE NOT NULL,
  class_id INT UNSIGNED NULL,
  student_email VARCHAR(254) NULL,
  blood_group VARCHAR(10) NULL,
  nationality VARCHAR(80) NULL,
  religion VARCHAR(80) NULL,
  category VARCHAR(80) NULL,
  birthplace VARCHAR(150) NULL,
  mother_tongue VARCHAR(80) NULL,
  identification_mark VARCHAR(255) NULL,
  admission_number VARCHAR(50) NULL,
  roll_number VARCHAR(30) NULL,
  house VARCHAR(80) NULL,
  stream VARCHAR(80) NULL,
  previous_school VARCHAR(200) NULL,
  medium VARCHAR(80) NULL,
  board VARCHAR(80) NULL,
  student_status VARCHAR(30) NOT NULL DEFAULT 'Regular',
  permanent_address TEXT NULL,
  current_address TEXT NULL,
  photo_url VARCHAR(1000) NULL,
  PRIMARY KEY (student_id),
  UNIQUE KEY uq_students_admission_number (admission_number),
  KEY idx_students_class (class_id),
  CONSTRAINT fk_students_class FOREIGN KEY (class_id) REFERENCES classes (class_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS teachers (
  teacher_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teacher_name VARCHAR(150) NOT NULL,
  teacher_contact VARCHAR(30) NOT NULL,
  teacher_subject_specialisation VARCHAR(150) NOT NULL,
  teacher_joining_date DATE NOT NULL,
  teacher_email VARCHAR(254) NULL,
  department VARCHAR(100) NULL,
  qualification VARCHAR(150) NULL,
  monthly_salary DECIMAL(12,2) NULL,
  employment_status VARCHAR(30) NOT NULL DEFAULT 'Active',
  PRIMARY KEY (teacher_id),
  UNIQUE KEY uq_teachers_email (teacher_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS users (
  user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(80) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'teacher', 'student') NOT NULL,
  student_id INT UNSIGNED NULL,
  teacher_id INT UNSIGNED NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_student (student_id),
  UNIQUE KEY uq_users_teacher (teacher_id),
  CONSTRAINT fk_users_student FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_users_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (teacher_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS academic_sessions (
  session_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_name VARCHAR(30) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (session_id),
  UNIQUE KEY uq_academic_sessions_name (session_name),
  CONSTRAINT chk_academic_session_dates CHECK (end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS student_enrollments (
  enrollment_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id INT UNSIGNED NOT NULL,
  class_id INT UNSIGNED NOT NULL,
  session_id INT UNSIGNED NOT NULL,
  roll_number VARCHAR(30) NULL,
  board VARCHAR(80) NULL,
  medium VARCHAR(80) NULL,
  stream VARCHAR(80) NULL,
  house VARCHAR(80) NULL,
  previous_school VARCHAR(200) NULL,
  enrollment_status VARCHAR(30) NOT NULL DEFAULT 'Active',
  PRIMARY KEY (enrollment_id),
  UNIQUE KEY uq_enrollment_student_session (student_id, session_id),
  UNIQUE KEY uq_enrollment_roll_session (class_id, session_id, roll_number),
  CONSTRAINT fk_enrollments_student FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_enrollments_class FOREIGN KEY (class_id) REFERENCES classes (class_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_enrollments_session FOREIGN KEY (session_id) REFERENCES academic_sessions (session_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS guardians (
  guardian_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(150) NOT NULL,
  relationship VARCHAR(50) NOT NULL,
  occupation VARCHAR(120) NULL,
  mobile VARCHAR(30) NOT NULL,
  email VARCHAR(254) NULL,
  PRIMARY KEY (guardian_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS student_guardians (
  student_id INT UNSIGNED NOT NULL,
  guardian_id INT UNSIGNED NOT NULL,
  is_emergency_contact BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (student_id, guardian_id),
  CONSTRAINT fk_student_guardians_student FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_student_guardians_guardian FOREIGN KEY (guardian_id) REFERENCES guardians (guardian_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS subjects (
  subject_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  subject_name VARCHAR(120) NOT NULL,
  PRIMARY KEY (subject_id),
  UNIQUE KEY uq_subjects_name (subject_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS teacher_subjects (
  teacher_subject_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teacher_id INT UNSIGNED NOT NULL,
  subject_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (teacher_subject_id),
  UNIQUE KEY uq_teacher_subject (teacher_id, subject_id),
  CONSTRAINT fk_teacher_subjects_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (teacher_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_teacher_subjects_subject FOREIGN KEY (subject_id) REFERENCES subjects (subject_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS teaching_assignments (
  teaching_assignment_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teacher_id INT UNSIGNED NOT NULL,
  class_id INT UNSIGNED NOT NULL,
  subject_id INT UNSIGNED NOT NULL,
  session_id INT UNSIGNED NOT NULL,
  is_class_teacher BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (teaching_assignment_id),
  UNIQUE KEY uq_teaching_assignment (teacher_id, class_id, subject_id, session_id),
  CONSTRAINT fk_teaching_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (teacher_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_teaching_class FOREIGN KEY (class_id) REFERENCES classes (class_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_teaching_subject FOREIGN KEY (subject_id) REFERENCES subjects (subject_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_teaching_session FOREIGN KEY (session_id) REFERENCES academic_sessions (session_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS attendences (
  attendence_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  class_id INT UNSIGNED NOT NULL,
  student_id INT UNSIGNED NOT NULL,
  teacher_id INT UNSIGNED NULL,
  date DATE NOT NULL,
  attendence_status ENUM('present', 'absent', 'leave', 'holiday') NOT NULL,
  remarks VARCHAR(500) NULL,
  PRIMARY KEY (attendence_id),
  UNIQUE KEY uq_attendence_student_date (student_id, date),
  KEY idx_attendence_date (date),
  CONSTRAINT fk_attendences_class FOREIGN KEY (class_id) REFERENCES classes (class_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_attendences_student FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_attendences_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (teacher_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS exams (
  exam_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  exam_type VARCHAR(80) NOT NULL,
  class_id INT UNSIGNED NOT NULL,
  student_id INT UNSIGNED NOT NULL,
  subject_id INT UNSIGNED NOT NULL,
  marks DECIMAL(7,2) NOT NULL,
  max_marks DECIMAL(7,2) NOT NULL,
  exam_date DATE NOT NULL,
  exam_time VARCHAR(80) NULL,
  syllabus TEXT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (exam_id),
  KEY idx_exams_student_date (student_id, exam_date),
  CONSTRAINT chk_exam_marks CHECK (marks >= 0 AND max_marks > 0 AND marks <= max_marks),
  CONSTRAINT fk_exams_class FOREIGN KEY (class_id) REFERENCES classes (class_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_exams_student FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_exams_subject FOREIGN KEY (subject_id) REFERENCES subjects (subject_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS assessments (
  assessment_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teaching_assignment_id INT UNSIGNED NOT NULL,
  exam_type VARCHAR(80) NOT NULL,
  exam_date DATE NOT NULL,
  exam_time VARCHAR(80) NULL,
  syllabus TEXT NULL,
  max_marks DECIMAL(7,2) NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (assessment_id),
  CONSTRAINT chk_assessment_max_marks CHECK (max_marks > 0),
  CONSTRAINT fk_assessments_assignment FOREIGN KEY (teaching_assignment_id)
    REFERENCES teaching_assignments (teaching_assignment_id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS exam_results (
  result_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  assessment_id INT UNSIGNED NOT NULL,
  enrollment_id INT UNSIGNED NOT NULL,
  marks_obtained DECIMAL(7,2) NOT NULL,
  grade VARCHAR(10) NULL,
  result_status VARCHAR(20) NULL,
  PRIMARY KEY (result_id),
  UNIQUE KEY uq_exam_result (assessment_id, enrollment_id),
  CONSTRAINT fk_results_assessment FOREIGN KEY (assessment_id) REFERENCES assessments (assessment_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_results_enrollment FOREIGN KEY (enrollment_id) REFERENCES student_enrollments (enrollment_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fees (
  fees_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  class_id INT UNSIGNED NOT NULL,
  student_id INT UNSIGNED NOT NULL,
  total_fees DECIMAL(12,2) NOT NULL,
  date_of_payment DATE NOT NULL,
  balance_due DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (fees_id),
  KEY idx_fees_student (student_id),
  CONSTRAINT chk_fee_balance CHECK (total_fees >= 0 AND balance_due >= 0 AND balance_due <= total_fees),
  CONSTRAINT fk_fees_class FOREIGN KEY (class_id) REFERENCES classes (class_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_fees_student FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fee_charges (
  fee_charge_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  enrollment_id INT UNSIGNED NOT NULL,
  fee_head VARCHAR(100) NOT NULL,
  fee_month VARCHAR(20) NULL,
  amount DECIMAL(12,2) NOT NULL,
  due_date DATE NOT NULL,
  discount DECIMAL(12,2) NOT NULL DEFAULT 0,
  late_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (fee_charge_id),
  KEY idx_fee_charges_enrollment_due (enrollment_id, due_date),
  CONSTRAINT chk_fee_charge_amount CHECK (amount >= 0 AND discount >= 0 AND late_fee >= 0),
  CONSTRAINT fk_fee_charges_enrollment FOREIGN KEY (enrollment_id) REFERENCES student_enrollments (enrollment_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payments (
  payment_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  enrollment_id INT UNSIGNED NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  payment_mode VARCHAR(40) NOT NULL,
  receipt_number VARCHAR(80) NOT NULL,
  transaction_reference VARCHAR(150) NULL,
  status ENUM('pending', 'completed', 'refunded', 'failed') NOT NULL DEFAULT 'completed',
  PRIMARY KEY (payment_id),
  UNIQUE KEY uq_payments_receipt (receipt_number),
  KEY idx_payments_enrollment_date (enrollment_id, payment_date),
  CONSTRAINT chk_payment_amount CHECK (amount > 0),
  CONSTRAINT fk_payments_enrollment FOREIGN KEY (enrollment_id) REFERENCES student_enrollments (enrollment_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payment_allocations (
  payment_id INT UNSIGNED NOT NULL,
  fee_charge_id INT UNSIGNED NOT NULL,
  amount_applied DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (payment_id, fee_charge_id),
  CONSTRAINT chk_payment_allocation CHECK (amount_applied > 0),
  CONSTRAINT fk_allocations_payment FOREIGN KEY (payment_id) REFERENCES payments (payment_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_allocations_charge FOREIGN KEY (fee_charge_id) REFERENCES fee_charges (fee_charge_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS assignments (
  assignment_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teaching_assignment_id INT UNSIGNED NULL,
  title VARCHAR(180) NOT NULL,
  assignment_type VARCHAR(40) NOT NULL,
  assigned_date DATE NOT NULL,
  due_date DATE NOT NULL,
  description TEXT NULL,
  notes TEXT NULL,
  resource VARCHAR(1000) NULL,
  PRIMARY KEY (assignment_id),
  KEY idx_assignments_due (due_date),
  CONSTRAINT fk_assignments_teaching FOREIGN KEY (teaching_assignment_id)
    REFERENCES teaching_assignments (teaching_assignment_id) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notices (
  notice_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  author_user_id INT UNSIGNED NULL,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(50) NOT NULL,
  notice_date DATE NOT NULL,
  details TEXT NOT NULL,
  audience_scope ENUM('school', 'class', 'staff') NOT NULL DEFAULT 'school',
  PRIMARY KEY (notice_id),
  KEY idx_notices_date (notice_date),
  CONSTRAINT fk_notices_author FOREIGN KEY (author_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notice_classes (
  notice_id INT UNSIGNED NOT NULL,
  class_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (notice_id, class_id),
  CONSTRAINT fk_notice_classes_notice FOREIGN KEY (notice_id) REFERENCES notices (notice_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_notice_classes_class FOREIGN KEY (class_id) REFERENCES classes (class_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS timetable_entries (
  timetable_entry_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teaching_assignment_id INT UNSIGNED NOT NULL,
  weekday ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
  period_number TINYINT UNSIGNED NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room VARCHAR(100) NULL,
  PRIMARY KEY (timetable_entry_id),
  UNIQUE KEY uq_timetable_assignment_slot (teaching_assignment_id, weekday, period_number),
  CONSTRAINT chk_timetable_period CHECK (end_time > start_time),
  CONSTRAINT fk_timetable_assignment FOREIGN KEY (teaching_assignment_id)
    REFERENCES teaching_assignments (teaching_assignment_id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS student_documents (
  student_document_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id INT UNSIGNED NOT NULL,
  name VARCHAR(180) NOT NULL,
  category VARCHAR(50) NOT NULL,
  file_url VARCHAR(1000) NULL,
  added_date DATE NOT NULL,
  verification_status ENUM('Pending', 'Verified', 'Rejected') NOT NULL DEFAULT 'Pending',
  description VARCHAR(500) NULL,
  PRIMARY KEY (student_document_id),
  CONSTRAINT fk_student_documents_student FOREIGN KEY (student_id) REFERENCES students (student_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS teacher_documents (
  teacher_document_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teacher_id INT UNSIGNED NOT NULL,
  name VARCHAR(180) NOT NULL,
  category VARCHAR(50) NOT NULL,
  file_url VARCHAR(1000) NULL,
  added_date DATE NOT NULL,
  verification_status ENUM('Pending', 'Verified', 'Rejected') NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (teacher_document_id),
  CONSTRAINT fk_teacher_documents_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (teacher_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payslips (
  payslip_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  teacher_id INT UNSIGNED NOT NULL,
  pay_period VARCHAR(20) NOT NULL,
  basic_and_allowances DECIMAL(12,2) NOT NULL,
  deductions DECIMAL(12,2) NOT NULL DEFAULT 0,
  net_salary DECIMAL(12,2) NOT NULL,
  paid_date DATE NULL,
  status ENUM('Pending', 'Paid', 'On Hold') NOT NULL DEFAULT 'Pending',
  file_url VARCHAR(1000) NULL,
  PRIMARY KEY (payslip_id),
  UNIQUE KEY uq_payslip_teacher_period (teacher_id, pay_period),
  CONSTRAINT chk_payslip_amounts CHECK (basic_and_allowances >= 0 AND deductions >= 0 AND net_salary >= 0),
  CONSTRAINT fk_payslips_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (teacher_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
