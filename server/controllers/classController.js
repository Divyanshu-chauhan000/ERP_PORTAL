const { getDB } = require("./../configs/db");

const getclass = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "SELECT * FROM classes ORDER BY class_name, class_section";
    const [classes] = await db.query(query);
    res.json(classes);
  } catch (error) {
    next(error);
  }
};

const addclass = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "INSERT INTO classes (class_name, class_section, numberOfstudents, room, capacity) VALUES (?, ?, ?, ?, ?)";
    const [classes] = await db.query(query, [
      req.body.class_name,
      req.body.class_section,
      req.body.numberOfstudents || 0,
      req.body.room || null,
      req.body.capacity || null,
    ]);
    res.status(201).json({ class_id: classes.insertId, ...req.body });
  } catch (error) {
    next(error);
  }
};

const updateclass = async (req, res, next) => {
  try {
    const db = getDB();
    const classId = req.params.class_id || req.params.id;
    const query =
      "UPDATE classes SET class_name = ?, class_section = ?, numberOfstudents = ?, room = COALESCE(?, room), capacity = COALESCE(?, capacity) WHERE class_id = ?";
    const [classes] = await db.query(query, [
      req.body.class_name,
      req.body.class_section,
      req.body.numberOfstudents || 0,
      req.body.room || null,
      req.body.capacity || null,
      classId,
    ]);

    if (!classes.affectedRows)
      return res.status(404).json({ message: "Class not found" });
    res.json({ message: "Class updated successfully" });
  } catch (error) {
    next(error);
  }
};

const deleteclass = async (req, res, next) => {
  try {
    const db = getDB();
    const classId = req.params.class_id || req.params.id;
    const query = "DELETE FROM classes WHERE class_id = ?";
    const [classes] = await db.query(query, [classId]);
    if (!classes.affectedRows)
      return res.status(404).json({ message: "Class not found" });
    res.json({ message: "Class deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getclass, addclass, updateclass, deleteclass };