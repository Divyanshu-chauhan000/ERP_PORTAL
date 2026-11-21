import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaBookOpen } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function AddSubject() {
  const navigate = useNavigate();
  const [subjectName, setSubjectName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subjectName.trim()) {
      setErrorMsg("Subject Name is required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.post("/subjects", { subject_name: subjectName });
      navigate("/subjects");
    } catch (error) {
      console.error("Failed to add subject:", error);
      setErrorMsg(error.response?.data?.message || "Failed to add subject.");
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
            onClick={() => navigate("/subjects")}
          >
            <FaArrowLeft /> Back to Subjects
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Curriculum Management</p>
            <h1>Add New Subject</h1>
            <p>Define a new academic course subject for the school syllabus.</p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaBookOpen size={18} />
            </span>
            <span>
              Curriculum Unit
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

        <div className="form-card" style={{ maxWidth: "600px", margin: "0 auto" }}>
          <div className="form-card-header">
            <h2>Subject Details</h2>
            <p>Enter the full official title of the subject.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: "20px" }}>
              <label htmlFor="subject_name">
                Subject Name <span className="required-star">*</span>
              </label>
              <input
                id="subject_name"
                name="subject_name"
                type="text"
                placeholder="e.g. Mathematics, Physical Science, Computer Science"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/subjects")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Adding Subject..." : "Add Subject"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
