import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaMoneyBillWave } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function AddFees() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    student_id: "",
    class_id: "",
    amount: "20000",
    balance_due: "5000",
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    status: "Pending",
    payment_date: new Date().toISOString().slice(0, 10),
    payment_method: "Bank Transfer",
    remarks: "Term 1 Tuition Fee",
  });

  useEffect(() => {
    Promise.all([
      api.get("/students/with-class").catch(() => ({ data: [] })),
      api.get("/classes").catch(() => ({ data: [] })),
    ]).then(([stuRes, clsRes]) => {
      if (Array.isArray(stuRes.data)) {
        setStudents(stuRes.data);
        if (stuRes.data.length > 0) {
          setForm((prev) => ({
            ...prev,
            student_id: stuRes.data[0].student_id,
            class_id: stuRes.data[0].class_id || "",
          }));
        }
      }
      if (Array.isArray(clsRes.data)) {
        setClasses(clsRes.data);
      }
    });
  }, []);

  const handleStudentChange = (e) => {
    const sId = Number(e.target.value);
    const chosen = students.find((s) => s.student_id === sId);
    setForm((prev) => ({
      ...prev,
      student_id: sId,
      class_id: chosen?.class_id || prev.class_id,
    }));
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.student_id) {
      setErrorMsg("Please select a student.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.post("/fees", {
        student_id: form.student_id,
        class_id: form.class_id,
        amount: Number(form.amount),
        total_fees: Number(form.amount),
        balance_due: Number(form.balance_due),
        due_date: form.due_date,
        status: Number(form.balance_due) <= 0 ? "Paid" : "Pending",
        payment_date: form.payment_date,
        payment_method: form.payment_method,
        remarks: form.remarks,
      });
      navigate("/fees");
    } catch (error) {
      console.error("Failed to add fee:", error);
      setErrorMsg(error.response?.data?.message || "Failed to record fee entry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-page">
      <div className="form-page-wrapper">
        <div className="form-header-bar">
          <button
            type="button"
            className="back-link-btn"
            onClick={() => navigate("/fees")}
          >
            <FaArrowLeft /> Back to Fees
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Financial Accounts</p>
            <h1>Record Fee Assessment</h1>
            <p>Generate fee ledger dues and assign to student accounts.</p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaMoneyBillWave size={18} />
            </span>
            <span>
              Fee Department
              <br />
              <strong>Session 2026-27</strong>
            </span>
          </div>
        </header>

        {errorMsg && (
          <div className="form-banner error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="form-card">
          <div className="form-card-header">
            <h2>Fee Assessment Form</h2>
            <p>Specify the fee heads, total fee, balance, and collection date.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="student_id">
                  Target Student <span className="required-star">*</span>
                </label>
                <select
                  id="student_id"
                  name="student_id"
                  value={form.student_id}
                  onChange={handleStudentChange}
                  required
                >
                  <option value="">-- Choose Student --</option>
                  {students.map((s) => (
                    <option key={s.student_id} value={s.student_id}>
                      {s.student_name} (#{s.student_id}) - {s.class_name || `Class ${s.class_id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="class_id">Class Allotment</label>
                <select
                  id="class_id"
                  name="class_id"
                  value={form.class_id}
                  onChange={handleChange}
                >
                  <option value="">-- Choose Class --</option>
                  {classes.map((c) => (
                    <option key={c.class_id} value={c.class_id}>
                      {c.class_name} {c.class_section ? `- Section ${c.class_section}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="amount">
                  Total Assessment Amount (₹) <span className="required-star">*</span>
                </label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="balance_due">
                  Balance Remaining (₹) <span className="required-star">*</span>
                </label>
                <input
                  id="balance_due"
                  name="balance_due"
                  type="number"
                  min="0"
                  value={form.balance_due}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="payment_date">Billing / Payment Date</label>
                <input
                  id="payment_date"
                  name="payment_date"
                  type="date"
                  value={form.payment_date}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="due_date">Final Due Date</label>
                <input
                  id="due_date"
                  name="due_date"
                  type="date"
                  value={form.due_date}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="payment_method">Payment Mode</label>
                <select
                  id="payment_method"
                  name="payment_method"
                  value={form.payment_method}
                  onChange={handleChange}
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Credit/Debit Card">Credit/Debit Card</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="remarks">Remarks / Fee Head</label>
                <input
                  id="remarks"
                  name="remarks"
                  type="text"
                  placeholder="e.g. Term 1 Tuition Fee"
                  value={form.remarks}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/fees")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Recording Fee..." : "Record Fee Entry"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
