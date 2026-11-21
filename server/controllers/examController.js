const { getDB } = require("./../configs/db");

const getExams = async (req, res, next) => {
  try {
    const db = getDB();
    const query = `
      SELECT 
        e.*,
        s.student_name, s.roll_number, s.admission_number,
        c.class_name, c.class_section,
        sub.subject_name
      FROM exams e
      LEFT JOIN students s ON e.student_id = s.student_id
      LEFT JOIN classes c ON e.class_id = c.class_id
      LEFT JOIN subjects sub ON e.subject_id = sub.subject_id
      ORDER BY e.exam_date DESC, e.exam_id DESC
    `;
    const [exams] = await db.query(query);
    res.json(exams);
  } catch (error) {
    next(error);
  }
};

const addExams = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "INSERT INTO exams (exam_type, class_id, student_id, subject_id, marks, max_marks, exam_date) VALUES (?, ?, ?, ?, ?, ?, ?)";

    const [result] = await db.query(query, [
      req.body.exam_type,
      req.body.class_id,
      req.body.student_id,
      req.body.subject_id,
      req.body.marks,
      req.body.max_marks,
      req.body.exam_date,
    ]);
    res.status(201).json({ exam_id: result.insertId, message: "Exam record created successfully" });
  } catch (error) {
    next(error);
  }
};

const updateExams = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "UPDATE exams SET exam_type = ?, class_id = ?, student_id = ?, subject_id = ?, marks = ?, max_marks = ?, exam_date = ? WHERE exam_id = ?";
    const [result] = await db.query(query, [
      req.body.exam_type,
      req.body.class_id,
      req.body.student_id,
      req.body.subject_id,
      req.body.marks,
      req.body.max_marks,
      req.body.exam_date,
      req.params.id,
    ]);

    if (!result.affectedRows)
      return res.status(404).json({ message: "Exam result not found" });
    res.json({ message: "Exam updated successfully" });
  } catch (error) {
    next(error);
  }
};

const deleteExams = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "DELETE FROM exams WHERE exam_id = ?";
    const [result] = await db.query(query, [req.params.id]);
    if (!result.affectedRows)
      return res.status(404).json({ message: "Exam result not found" });
    res.json({ message: "Exam deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const myExams = async (req, res, next) => {
  try {
    const studentId =
      req.user.role === "student" ? req.user.student_id : req.params.id;
    if (
      !studentId ||
      (req.user.role === "student" && Number(studentId) !== Number(req.params.id))
    ) {
      return res.status(403).json({ message: "Access denied" });
    }
    const db = getDB();
    const query = `
      SELECT 
        exams.*, 
        subjects.subject_name,
        classes.class_name,
        classes.class_section
      FROM exams 
      LEFT JOIN subjects ON exams.subject_id = subjects.subject_id 
      LEFT JOIN classes ON exams.class_id = classes.class_id
      WHERE exams.student_id = ? 
      ORDER BY exams.exam_date DESC
    `;
    const [myexams] = await db.query(query, [studentId]);
    res.json(myexams);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExams,
  addExams,
  updateExams,
  deleteExams,
  myExams,
};
