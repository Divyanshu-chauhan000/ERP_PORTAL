const { getDB } = require("./../configs/db");

const getAllteachers = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "SELECT * FROM teachers ORDER BY teacher_name";
    const [teachers] = await db.query(query);
    res.json(teachers);
  } catch (error) {
    next(error);
  }
};

const getTeacherById = async (req, res, next) => {
  try {
    const db = getDB();
    const [teachers] = await db.query(
      "SELECT * FROM teachers WHERE teacher_id = ?",
      [req.params.id]
    );
    if (!teachers.length) {
      return res.status(404).json({ message: "Teacher not found" });
    }
    res.json(teachers[0]);
  } catch (error) {
    next(error);
  }
};

const getMyTeacherProfile = async (req, res, next) => {
  try {
    const teacherId = req.user.teacher_id;
    if (req.user.role !== "teacher" || !teacherId) {
      return res.status(403).json({ message: "Teacher account is not linked" });
    }
    req.params.id = teacherId;
    return getTeacherById(req, res, next);
  } catch (error) {
    next(error);
  }
};

const addTeacher = async (req, res, next) => {
  try {
    const db = getDB();
    const query = `
      INSERT INTO teachers (
        teacher_name, teacher_contact, teacher_subject_specialisation, teacher_joining_date,
        teacher_email, department, qualification, monthly_salary, employment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [teacher] = await db.query(query, [
      req.body.teacher_name,
      req.body.teacher_contact,
      req.body.teacher_subject_specialisation,
      req.body.teacher_joining_date,
      req.body.teacher_email || null,
      req.body.department || null,
      req.body.qualification || null,
      req.body.monthly_salary || 50000.00,
      req.body.employment_status || "Active",
    ]);

    res.status(201).json({ teacher_id: teacher.insertId, message: "Teacher added successfully" });
  } catch (error) {
    next(error);
  }
};

const updateTeacher = async (req, res, next) => {
  try {
    const db = getDB();
    const query = `
      UPDATE teachers SET 
        teacher_name = ?, 
        teacher_contact = ?, 
        teacher_subject_specialisation = ?, 
        teacher_joining_date = ?,
        teacher_email = COALESCE(?, teacher_email),
        department = COALESCE(?, department),
        qualification = COALESCE(?, qualification),
        monthly_salary = COALESCE(?, monthly_salary),
        employment_status = COALESCE(?, employment_status)
      WHERE teacher_id = ?
    `;

    const [teacher] = await db.query(query, [
      req.body.teacher_name,
      req.body.teacher_contact,
      req.body.teacher_subject_specialisation,
      req.body.teacher_joining_date,
      req.body.teacher_email || null,
      req.body.department || null,
      req.body.qualification || null,
      req.body.monthly_salary || null,
      req.body.employment_status || null,
      req.params.id,
    ]);

    if (!teacher.affectedRows)
      return res.status(404).json({ message: "Teacher not found" });
    res.json({ message: "Teacher updated successfully" });
  } catch (error) {
    next(error);
  }
};

const deleteteacher = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "DELETE FROM teachers WHERE teacher_id = ?";
    const [teacher] = await db.query(query, [req.params.id]);
    if (!teacher.affectedRows)
      return res.status(404).json({ message: "Teacher not found" });
    res.json({ message: "Teacher deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const getTotalTeachers = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "SELECT COUNT(*) as total_teacher FROM teachers";
    const [TotalTeachers] = await db.query(query);
    res.json(TotalTeachers);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllteachers,
  getTeacherById,
  getMyTeacherProfile,
  addTeacher,
  updateTeacher,
  deleteteacher,
  getTotalTeachers,
};