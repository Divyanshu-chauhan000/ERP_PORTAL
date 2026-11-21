const { getDB } = require("./../configs/db");

const getattendence = async (req, res, next) => {
  try {
    const db = getDB();
    const studentId =
      req.user.role === "student" ? req.user.student_id : req.query.student_id;
    if (req.user.role === "student" && !studentId) {
      return res.status(403).json({ message: "Student account is not linked" });
    }

    let query = `
      SELECT 
        a.attendence_id, a.class_id, a.student_id, a.teacher_id, a.date, a.attendence_status, a.remarks,
        s.student_name, s.roll_number, s.admission_number,
        c.class_name, c.class_section
      FROM attendences a
      LEFT JOIN students s ON a.student_id = s.student_id
      LEFT JOIN classes c ON a.class_id = c.class_id
    `;
    const params = [];
    const conditions = [];

    if (studentId) {
      conditions.push("a.student_id = ?");
      params.push(studentId);
    }
    if (req.query.date) {
      conditions.push("a.date = ?");
      params.push(req.query.date);
    }
    if (req.query.class_id) {
      conditions.push("a.class_id = ?");
      params.push(req.query.class_id);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }
    query += " ORDER BY a.date DESC, a.attendence_id DESC";

    const [attendences] = await db.query(query, params);
    res.json(attendences);
  } catch (error) {
    next(error);
  }
};

const addattendence = async (req, res, next) => {
  try {
    const db = getDB();
    const teacherId =
      req.body.teacher_id || (req.user.role === "teacher" ? req.user.teacher_id : null);
    const date = req.body.date || new Date().toISOString().slice(0, 10);
    const status = (req.body.attendence_status || "present").toLowerCase();
    const remarks = req.body.remarks || null;

    // Check if duplicate entry exists for student & date, if so update it
    const [existing] = await db.query(
      "SELECT attendence_id FROM attendences WHERE student_id = ? AND date = ?",
      [req.body.student_id, date]
    );

    if (existing.length > 0) {
      await db.query(
        "UPDATE attendences SET attendence_status = ?, class_id = ?, teacher_id = COALESCE(?, teacher_id), remarks = ? WHERE attendence_id = ?",
        [status, req.body.class_id, teacherId, remarks, existing[0].attendence_id]
      );
      return res.json({
        message: "Attendance updated",
        attendence_id: existing[0].attendence_id,
        attendence_status: status,
      });
    }

    const query =
      "INSERT INTO attendences (class_id, student_id, teacher_id, date, attendence_status, remarks) VALUES (?, ?, ?, ?, ?, ?)";
    const [result] = await db.query(query, [
      req.body.class_id,
      req.body.student_id,
      teacherId,
      date,
      status,
      remarks,
    ]);

    res.status(201).json({
      attendence_id: result.insertId,
      message: "Attendance recorded successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateattendence = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "UPDATE attendences SET class_id = ?, student_id = ?, teacher_id = ?, date = ?, attendence_status = ?, remarks = ? WHERE attendence_id = ?";
    const [result] = await db.query(query, [
      req.body.class_id,
      req.body.student_id,
      req.body.teacher_id,
      req.body.date,
      (req.body.attendence_status || "present").toLowerCase(),
      req.body.remarks || null,
      req.params.id,
    ]);

    if (!result.affectedRows)
      return res.status(404).json({ message: "Attendance record not found" });
    res.json({ message: "Attendance updated successfully" });
  } catch (error) {
    next(error);
  }
};

const deleteattendence = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "DELETE FROM attendences WHERE attendence_id = ?";
    const [result] = await db.query(query, [req.params.id]);
    if (!result.affectedRows)
      return res.status(404).json({ message: "Attendance record not found" });
    res.json({ message: "Attendance deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const getMyAttendence = async (req, res, next) => {
  try {
    const db = getDB();
    if (req.user.role !== "student" || !req.user.student_id) {
      return res.status(403).json({ message: "Student account is not linked" });
    }
    const query =
      "SELECT * FROM attendences WHERE student_id = ? ORDER BY date DESC";
    const [myattendence] = await db.query(query, [req.user.student_id]);
    res.json(myattendence);
  } catch (error) {
    next(error);
  }
};

const getOverallattendence = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "SELECT COALESCE(ROUND(COUNT(CASE WHEN LOWER(attendence_status) = 'present' THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0), 1), 0) as attendence_percentage FROM attendences";
    const [overallattendence] = await db.query(query);
    res.json(overallattendence);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getattendence,
  addattendence,
  updateattendence,
  deleteattendence,
  getMyAttendence,
  getOverallattendence,
};