const { getDB } = require("../configs/db");

const getNotices = async (req, res, next) => {
  try {
    const db = getDB();
    const [notices] = await db.query(
      "SELECT * FROM notices ORDER BY date DESC, notice_id DESC"
    );
    res.json(notices);
  } catch (error) {
    next(error);
  }
};

const addNotice = async (req, res, next) => {
  try {
    const db = getDB();
    const date = req.body.date || new Date().toISOString().slice(0, 10);
    const author =
      req.body.author ||
      (req.user.role === "teacher"
        ? "Teacher"
        : "School Administration");

    const query = `
      INSERT INTO notices (title, category, date, detail, class_id, author)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [
      req.body.title,
      req.body.category || "General",
      date,
      req.body.detail || req.body.details || req.body.message,
      req.body.classId || req.body.class_id || "All assigned",
      author,
    ]);

    res.status(201).json({
      notice_id: result.insertId,
      message: "Notice published successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteNotice = async (req, res, next) => {
  try {
    const db = getDB();
    const [result] = await db.query("DELETE FROM notices WHERE notice_id = ?", [
      req.params.id,
    ]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Notice not found" });
    }
    res.json({ message: "Notice deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotices, addNotice, deleteNotice };
