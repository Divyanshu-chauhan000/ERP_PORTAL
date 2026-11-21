import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaCalendarCheck } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function AddAttendence() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    student_id: "",
    class_id: "",
    date: new Date().toISOString().slice(0, 10),
    attendence_status: "present",
    remarks: "",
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
      await api.post("/attendence", form);
      navigate("/attendences");
    } catch (error) {
      console.error("Failed to record attendance:", error);
      setErrorMsg(error.response?.data?.message || "Failed to save attendance.");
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
            onClick={() => navigate("/attendences")}
          >
            <FaArrowLeft /> Back to Attendance
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Daily Attendance</p>
            <h1>Record Student Attendance</h1>
            <p>Log single student daily attendance with status and remarks.</p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaCalendarCheck size={18} />
            </span>
            <span>
              Attendance Register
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
            <h2>Attendance Entry Form</h2>
            <p>Select student, target date, and attendance status.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="student_id">
                  Student <span className="required-star">*</span>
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
                <label htmlFor="class_id">Class Group</label>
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
                <label htmlFor="date">
                  Attendance Date <span className="required-star">*</span>
                </label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="attendence_status">
                  Attendance Status <span className="required-star">*</span>
                </label>
                <select
                  id="attendence_status"
                  name="attendence_status"
                  value={form.attendence_status}
                  onChange={handleChange}
                  required
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="leave">On Leave</option>
                  <option value="holiday">Holiday</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="remarks">Notes / Remarks</label>
                <input
                  id="remarks"
                  name="remarks"
                  type="text"
                  placeholder="e.g. Medical leave approved by principal"
                  value={form.remarks}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/attendences")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Recording Attendance..." : "Save Attendance"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
