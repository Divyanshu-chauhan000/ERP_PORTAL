import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaFileAlt } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function AddExam() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    exam_type: "Mid Term",
    class_id: "",
    subject_id: "",
    student_id: "",
    marks: "80",
    max_marks: "100",
    exam_date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    Promise.all([
      api.get("/classes").catch(() => ({ data: [] })),
      api.get("/subjects").catch(() => ({ data: [] })),
      api.get("/students/with-class").catch(() => ({ data: [] })),
    ]).then(([clsRes, subRes, stuRes]) => {
      if (Array.isArray(clsRes.data)) {
        setClasses(clsRes.data);
        if (clsRes.data.length > 0) {
          setForm((prev) => ({ ...prev, class_id: clsRes.data[0].class_id }));
        }
      }
      if (Array.isArray(subRes.data)) {
        setSubjects(subRes.data);
        if (subRes.data.length > 0) {
          setForm((prev) => ({ ...prev, subject_id: subRes.data[0].subject_id }));
        }
      }
      if (Array.isArray(stuRes.data)) {
        setStudents(stuRes.data);
        if (stuRes.data.length > 0) {
          setForm((prev) => ({ ...prev, student_id: stuRes.data[0].student_id }));
        }
      }
    });
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.student_id || !form.subject_id || !form.class_id) {
      setErrorMsg("Please select student, subject, and class.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.post("/exams", form);
      navigate("/exams");
    } catch (error) {
      console.error("Failed to add exam:", error);
      setErrorMsg(error.response?.data?.message || "Failed to schedule exam entry.");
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
            onClick={() => navigate("/exams")}
          >
            <FaArrowLeft /> Back to Exams
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Academic Examinations</p>
            <h1>Schedule Exam Assessment</h1>
            <p>Enter assessment type, class allotment, and grading marks.</p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaFileAlt size={18} />
            </span>
            <span>
              Examination Board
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
            <h2>Exam Entry Form</h2>
            <p>Assign assessment date, subject, and scoring parameters.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="exam_type">
                  Exam Type <span className="required-star">*</span>
                </label>
                <select
                  id="exam_type"
                  name="exam_type"
                  value={form.exam_type}
                  onChange={handleChange}
                  required
                >
                  <option value="Mid Term">Mid Term Examination</option>
                  <option value="Final Exam">Final Examination</option>
                  <option value="Unit Test">Unit Test</option>
                  <option value="PT 1">Periodic Test 1 (PT 1)</option>
                  <option value="PT 2">Periodic Test 2 (PT 2)</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="exam_date">
                  Examination Date <span className="required-star">*</span>
                </label>
                <input
                  id="exam_date"
                  name="exam_date"
                  type="date"
                  value={form.exam_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="class_id">
                  Target Class <span className="required-star">*</span>
                </label>
                <select
                  id="class_id"
                  name="class_id"
                  value={form.class_id}
                  onChange={handleChange}
                  required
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
                <label htmlFor="subject_id">
                  Subject <span className="required-star">*</span>
                </label>
                <select
                  id="subject_id"
                  name="subject_id"
                  value={form.subject_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Choose Subject --</option>
                  {subjects.map((s) => (
                    <option key={s.subject_id} value={s.subject_id}>
                      {s.subject_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="student_id">
                  Candidate Student <span className="required-star">*</span>
                </label>
                <select
                  id="student_id"
                  name="student_id"
                  value={form.student_id}
                  onChange={handleChange}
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
                <label htmlFor="marks">Marks Obtained</label>
                <input
                  id="marks"
                  name="marks"
                  type="number"
                  min="0"
                  max={form.max_marks || 100}
                  value={form.marks}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="max_marks">Maximum Marks</label>
                <input
                  id="max_marks"
                  name="max_marks"
                  type="number"
                  min="1"
                  value={form.max_marks}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/exams")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving Assessment..." : "Schedule Exam"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
