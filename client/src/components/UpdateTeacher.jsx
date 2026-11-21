import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaUserEdit, FaGraduationCap, FaBriefcase } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function UpdateTeacher() {
  const location = useLocation();
  const navigate = useNavigate();
  const teacher = location.state || {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    teacher_name: teacher.teacher_name || "",
    teacher_contact: teacher.teacher_contact || "",
    teacher_email: teacher.teacher_email || "",
    teacher_subject_specialisation:
      teacher.teacher_subject_specialisation || "",
    department: teacher.department || "Mathematics",
    qualification: teacher.qualification || "",
    teacher_joining_date: teacher.teacher_joining_date
      ? String(teacher.teacher_joining_date).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    monthly_salary: teacher.monthly_salary || "",
    employment_status: teacher.employment_status || "Active",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!teacher.teacher_id) {
      setErrorMsg("Teacher ID is missing. Please go back to the directory.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.put(`/teachers/${teacher.teacher_id}`, form);
      navigate("/teachers");
    } catch (error) {
      console.error("Failed to update teacher:", error);
      const msg =
        error.response?.data?.message ||
        "Failed to update teacher record. Please try again.";
      setErrorMsg(msg);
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
            onClick={() => navigate("/teachers")}
          >
            <FaArrowLeft /> Back to Teachers
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Faculty Directory</p>
            <h1>Update Teacher Profile</h1>
            <p>
              Editing credentials for{" "}
              <strong>{form.teacher_name || "Faculty Member"}</strong> (ID: #{teacher.teacher_id || "N/A"})
            </p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaUserEdit size={18} />
            </span>
            <span>
              Faculty Record
              <br />
              <strong>ID #{teacher.teacher_id || "—"}</strong>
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
            <h2>Faculty Information</h2>
            <p>Modify contact, subject assignment, or employment terms.</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Personal & Contact */}
            <div className="form-section-title">
              <FaUserEdit /> 1. Personal & Contact Details
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="teacher_name">
                  Full Name <span className="required-star">*</span>
                </label>
                <input
                  id="teacher_name"
                  type="text"
                  name="teacher_name"
                  value={form.teacher_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="teacher_contact">
                  Contact Phone <span className="required-star">*</span>
                </label>
                <input
                  id="teacher_contact"
                  type="tel"
                  name="teacher_contact"
                  value={form.teacher_contact}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="teacher_email">Official / School Email</label>
                <input
                  id="teacher_email"
                  type="email"
                  name="teacher_email"
                  value={form.teacher_email}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Section 2: Academic & Department */}
            <div className="form-section-title">
              <FaGraduationCap /> 2. Academic & Department Specialization
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="teacher_subject_specialisation">
                  Subject Specialization <span className="required-star">*</span>
                </label>
                <input
                  id="teacher_subject_specialisation"
                  type="text"
                  name="teacher_subject_specialisation"
                  value={form.teacher_subject_specialisation}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="department">Department</label>
                <select
                  id="department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="Languages">Languages</option>
                  <option value="Social Studies">Social Studies</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Physical Education">Physical Education</option>
                  <option value="Arts & Music">Arts & Music</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="qualification">Highest Educational Qualification</label>
                <input
                  id="qualification"
                  type="text"
                  name="qualification"
                  value={form.qualification}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Section 3: Employment & Joining */}
            <div className="form-section-title">
              <FaBriefcase /> 3. Employment & Payroll Information
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="teacher_joining_date">
                  Joining Date <span className="required-star">*</span>
                </label>
                <input
                  id="teacher_joining_date"
                  type="date"
                  name="teacher_joining_date"
                  value={form.teacher_joining_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="monthly_salary">Monthly Salary (₹)</label>
                <input
                  id="monthly_salary"
                  type="number"
                  name="monthly_salary"
                  value={form.monthly_salary}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="employment_status">Employment Status</label>
                <select
                  id="employment_status"
                  name="employment_status"
                  value={form.employment_status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="On Probation">On Probation</option>
                  <option value="Contractual">Contractual</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/teachers")}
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
