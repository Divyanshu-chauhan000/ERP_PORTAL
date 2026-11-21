const { getDB } = require("./../configs/db");

const getFees = async (req, res, next) => {
  try {
    const db = getDB();
    const studentId =
      req.user.role === "student" ? req.user.student_id : req.query.student_id;
    if (req.user.role === "student" && !studentId) {
      return res.status(403).json({ message: "Student account is not linked" });
    }

    let query = `
      SELECT 
        f.fees_id, f.class_id, f.student_id, f.total_fees, f.date_of_payment, f.balance_due,
        s.student_name, s.roll_number, s.admission_number,
        c.class_name, c.class_section
      FROM fees f
      LEFT JOIN students s ON f.student_id = s.student_id
      LEFT JOIN classes c ON f.class_id = c.class_id
    `;
    const params = [];

    if (studentId) {
      query += " WHERE f.student_id = ?";
      params.push(studentId);
    }
    query += " ORDER BY f.date_of_payment DESC, f.fees_id DESC";

    const [fees] = await db.query(query, params);
    res.json(fees);
  } catch (error) {
    next(error);
  }
};

const addfees = async (req, res, next) => {
  try {
    const db = getDB();
    const dateOfPayment =
      req.body.date_of_payment || new Date().toISOString().slice(0, 10);
    const balanceDue = req.body.balance_due !== undefined ? req.body.balance_due : 0;
    const query =
      "INSERT INTO fees (class_id, student_id, total_fees, date_of_payment, balance_due) VALUES (?, ?, ?, ?, ?)";
    const [result] = await db.query(query, [
      req.body.class_id,
      req.body.student_id,
      req.body.total_fees,
      dateOfPayment,
      balanceDue,
    ]);

    res.status(201).json({ fees_id: result.insertId, message: "Fee record created successfully" });
  } catch (error) {
    next(error);
  }
};

const updatefees = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "UPDATE fees SET class_id = ?, student_id = ?, total_fees = ?, date_of_payment = ?, balance_due = ? WHERE fees_id = ?";
    const [fees] = await db.query(query, [
      req.body.class_id,
      req.body.student_id,
      req.body.total_fees,
      req.body.date_of_payment,
      req.body.balance_due,
      req.params.id,
    ]);
    if (!fees.affectedRows)
      return res.status(404).json({ message: "Fee record not found" });
    res.json({ message: "Fee record updated successfully" });
  } catch (error) {
    next(error);
  }
};

const deletefees = async (req, res, next) => {
  try {
    const db = getDB();
    const query = "DELETE FROM fees WHERE fees_id = ?";
    const [fees] = await db.query(query, [req.params.id]);
    if (!fees.affectedRows)
      return res.status(404).json({ message: "Fee record not found" });
    res.json({ message: "Fee record deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const totalFeesCollected = async (req, res, next) => {
  try {
    const db = getDB();
    const query =
      "SELECT COALESCE(SUM(total_fees - balance_due), 0) as total_collected_fees FROM fees";
    const [totalcollectedFees] = await db.query(query);
    res.json(totalcollectedFees);
  } catch (error) {
    next(error);
  }
};

const balance_due = async (req, res, next) => {
  try {
    const db = getDB();
    const studentId =
      req.user.role === "student" ? req.user.student_id : req.query.student_id;
    if (req.user.role === "student" && !studentId) {
      return res.status(403).json({ message: "Student account is not linked" });
    }
    const query = studentId
      ? "SELECT COALESCE(SUM(balance_due), 0) as balance_fees FROM fees WHERE student_id = ?"
      : "SELECT COALESCE(SUM(balance_due), 0) as balance_fees FROM fees";
    const [balance] = await db.query(query, studentId ? [studentId] : []);
    res.json(balance);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFees,
  addfees,
  updatefees,
  deletefees,
  totalFeesCollected,
  balance_due,
};