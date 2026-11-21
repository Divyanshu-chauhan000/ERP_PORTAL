const { getDB } = require("../configs/db");
const { validationResult } = require("express-validator");

const getPagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(query.limit, 10) || 100));
  return { limit, offset: (page - 1) * limit };
};

const getAllstudents = async (req, res, next) => {
  try {
    const { limit, offset } = getPagination(req.query);
    const db = getDB();
    const [students] = await db.query(
      "SELECT * FROM students ORDER BY student_id DESC LIMIT ? OFFSET ?",
      [limit, offset]
    );
    res.json(students);
  } catch (error) {
    next(error);
  }
};

const addAllstudents = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const db = getDB();
    const query = `
      INSERT INTO students (
        student_name, student_dob, student_gender, student_address, student_contact, student_admission_date, class_id,
        student_email, admission_number, roll_number, student_status, father_name, father_phone, mother_name, mother_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [
      req.body.student_name,
      req.body.student_dob,
      req.body.student_gender,
      req.body.student_address,
      req.body.student_contact,
      req.body.student_admission_date,
      req.body.class_id,
      req.body.student_email || null,
      req.body.admission_number || null,
      req.body.roll_number || null,
      req.body.student_status || "Regular",
      req.body.father_name || null,
      req.body.father_phone || null,
      req.body.mother_name || null,
      req.body.mother_phone || null,
    ]);
    res.status(201).json({
      student_id: result.insertId,
      message: "Student enrolled successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const db = getDB();
    const id = req.params.id;

    // Fetch existing student to preserve unchanged fields
    const [existing] = await db.query("SELECT * FROM students WHERE student_id = ?", [id]);
    if (!existing.length) {
      return res.status(404).json({ message: "Student not found" });
    }

    const current = existing[0];
    const b = req.body;

    const query = `
      UPDATE students SET 
        student_name = COALESCE(?, student_name),
        student_dob = COALESCE(?, student_dob),
        student_gender = COALESCE(?, student_gender),
        student_address = COALESCE(?, student_address),
        student_contact = COALESCE(?, student_contact),
        student_admission_date = COALESCE(?, student_admission_date),
        class_id = COALESCE(?, class_id),
        student_email = COALESCE(?, student_email),
        student_blood_group = COALESCE(?, student_blood_group),
        student_religion = COALESCE(?, student_religion),
        student_category = COALESCE(?, student_category),
        student_nationality = COALESCE(?, student_nationality),
        student_mother_tongue = COALESCE(?, student_mother_tongue),
        student_birth_place = COALESCE(?, student_birth_place),
        student_aadhaar = COALESCE(?, student_aadhaar),
        student_identification_mark = COALESCE(?, student_identification_mark),
        admission_number = COALESCE(?, admission_number),
        roll_number = COALESCE(?, roll_number),
        student_house = COALESCE(?, student_house),
        student_stream = COALESCE(?, student_stream),
        previous_school = COALESCE(?, previous_school),
        student_medium = COALESCE(?, student_medium),
        student_board = COALESCE(?, student_board),
        academic_year = COALESCE(?, academic_year),
        student_status = COALESCE(?, student_status),
        permanent_address = COALESCE(?, permanent_address),
        current_address = COALESCE(?, current_address),
        father_name = COALESCE(?, father_name),
        father_occupation = COALESCE(?, father_occupation),
        father_phone = COALESCE(?, father_phone),
        mother_name = COALESCE(?, mother_name),
        mother_occupation = COALESCE(?, mother_occupation),
        mother_phone = COALESCE(?, mother_phone),
        emergency_contact_name = COALESCE(?, emergency_contact_name),
        emergency_contact_phone = COALESCE(?, emergency_contact_phone)
      WHERE student_id = ?
    `;

    await db.query(query, [
      b.student_name,
      b.student_dob,
      b.student_gender,
      b.student_address,
      b.student_contact,
      b.student_admission_date,
      b.class_id,
      b.student_email,
      b.student_blood_group || b.blood_group,
      b.student_religion || b.religion,
      b.student_category || b.category,
      b.student_nationality || b.nationality,
      b.student_mother_tongue || b.mother_tongue,
      b.student_birth_place || b.birth_place,
      b.student_aadhaar || b.aadhaar,
      b.student_identification_mark || b.identification_mark,
      b.admission_number,
      b.roll_number,
      b.student_house || b.house,
      b.student_stream || b.stream,
      b.previous_school,
      b.student_medium || b.medium,
      b.student_board || b.board,
      b.academic_year,
      b.student_status || b.status,
      b.permanent_address,
      b.current_address,
      b.father_name,
      b.father_occupation,
      b.father_phone,
      b.mother_name,
      b.mother_occupation,
      b.mother_phone,
      b.emergency_contact_name,
      b.emergency_contact_phone,
      id,
    ]);

    const [updated] = await db.query(
      `SELECT students.*, classes.class_name, classes.class_section 
       FROM students LEFT JOIN classes ON students.class_id = classes.class_id 
       WHERE students.student_id = ?`,
      [id]
    );

    res.json(updated[0]);
  } catch (error) {
    next(error);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "DELETE FROM students WHERE student_id = ?";
    const [student] = await db.query(query, [req.params.id]);
    if (!student.affectedRows)
      return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// Students with class details
const getStudentwithClass = async (req, res, next) => {
  try {
    const { limit, offset } = getPagination(req.query);
    const db = getDB();
    const query = `
      SELECT 
        students.*,
        classes.class_name, 
        classes.class_section 
      FROM students 
      LEFT JOIN classes ON students.class_id = classes.class_id 
      ORDER BY students.student_id DESC 
      LIMIT ? OFFSET ?
    `;
    const [studentWithClass] = await db.query(query, [limit, offset]);
    res.json(studentWithClass);
  } catch (error) {
    next(error);
  }
};

// student total count class wise
const getStudentclasswise = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "SELECT class_id, COUNT(*) as total_students FROM students GROUP BY class_id";
    const [studentclasswise] = await db.query(query);
    res.json(studentclasswise);
  } catch (error) {
    next(error);
  }
};

// Total count of students
const getTotalStudents = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "SELECT COUNT(*) as total_students FROM students";
    const [TotalStudents] = await db.query(query);
    res.json(TotalStudents);
  } catch (error) {
    next(error);
  }
};

// get students Profile info By ID
const getStudentProfile = async (req, res, next) => {
  try {
    const db = getDB();
    const query = `
      SELECT students.*, classes.class_name, classes.class_section
      FROM students
      LEFT JOIN classes ON students.class_id = classes.class_id
      WHERE students.student_id = ?
    `;
    const [studentProfile] = await db.query(query, [req.params.id]);

    if (studentProfile.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(studentProfile);
  } catch (error) {
    next(error);
  }
};

const getMyProfile = (req, res, next) => {
  if (req.user.role !== "student" || !req.user.student_id) {
    return res.status(403).json({ message: "Student account is not linked" });
  }
  req.params.id = req.user.student_id;
  return getStudentProfile(req, res, next);
};

module.exports = {
  getAllstudents,
  addAllstudents,
  updateStudent,
  deleteStudent,
  getStudentwithClass,
  getStudentclasswise,
  getTotalStudents,
  getStudentProfile,
  getMyProfile,
};