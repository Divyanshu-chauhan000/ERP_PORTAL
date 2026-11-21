const { getDB } = require("../configs/db");

const getAssignments = async (req, res, next) => {
  try {
    const db = getDB();
    let query = "SELECT * FROM assignments";
    const params = [];
    if (req.query.class_id) {
      query += " WHERE class_id = ?";
      params.push(req.query.class_id);
    }
    query += " ORDER BY assigned_date DESC, assignment_id DESC";
    const [assignments] = await db.query(query, params);
    res.json(assignments);
  } catch (error) {
    next(error);
  }
};

const addAssignment = async (req, res, next) => {
  try {
    const db = getDB();
    const assignedDate =
      req.body.assigned_date || new Date().toISOString().slice(0, 10);
    const dueDate = req.body.due_date || req.body.dueDate || assignedDate;
    const teacher = req.body.teacher || "Teacher";

    const query = `
      INSERT INTO assignments (
        title, assignment_type, class_id, subject, teacher, assigned_date, due_date, description, notes, resource
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [
      req.body.title,
      req.body.type || req.body.assignment_type || "Homework",
      req.body.classId || req.body.class_id,
      req.body.subject,
      teacher,
      assignedDate,
      dueDate,
      req.body.description || "",
      req.body.notes || null,
      req.body.resource || null,
    ]);

    res.status(201).json({
      assignment_id: result.insertId,
      message: "Assignment created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteAssignment = async (req, res, next) => {
  try {
    const db = getDB();
    const [result] = await db.query(
      "DELETE FROM assignments WHERE assignment_id = ?",
      [req.params.id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    res.json({ message: "Assignment deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAssignments, addAssignment, deleteAssignment };
