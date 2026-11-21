import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaFileAlt } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function UpdateExam() {
  const location = useLocation();
  const exam = location.state || {};
  const navigate = useNavigate();

  const [form, setForm] = useState({
    exam_type: exam.exam_type || "Mid Term",
    marks: exam.marks ?? "",
    max_marks: exam.max_marks || "100",
    exam_date: exam.exam_date
      ? String(exam.exam_date).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!exam.exam_id) {
      setErrorMsg("Exam ID is missing. Please return to the exam list.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.put(`/exams/${exam.exam_id}`, form);
      navigate("/exams");
    } catch (error) {
      console.error("Failed to update exam:", error);
      setErrorMsg(error.response?.data?.message || "Failed to update exam record.");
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
            <h1>Update Exam Record</h1>
            <p>
              Modifying assessment for <strong>{exam.subject_name || "Subject"}</strong> (Record #{exam.exam_id || "N/A"})
            </p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaFileAlt size={18} />
            </span>
            <span>
              Evaluation Board
              <br />
              <strong>ID #{exam.exam_id || "—"}</strong>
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
            <h2>Edit Exam Details</h2>
            <p>Update assessment scores, type, and examination date.</p>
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
                {isSubmitting ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
