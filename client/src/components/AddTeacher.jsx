import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaChalkboardTeacher, FaGraduationCap, FaBriefcase } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function AddTeacher() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    teacher_name: "",
    teacher_contact: "",
    teacher_email: "",
    teacher_subject_specialisation: "",
    department: "Mathematics",
    qualification: "",
    teacher_joining_date: new Date().toISOString().slice(0, 10),
    monthly_salary: "",
    employment_status: "Active",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.teacher_name.trim()) {
      setErrorMsg("Teacher Name is required.");
      return;
    }
    if (!form.teacher_contact.trim()) {
      setErrorMsg("Contact number is required.");
      return;
    }
    if (!form.teacher_subject_specialisation.trim()) {
      setErrorMsg("Subject specialisation is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/teachers", form);
      navigate("/teachers");
    } catch (error) {
      console.error("Failed to add teacher:", error);
      const msg =
        error.response?.data?.message ||
        "Failed to onboard teacher. Please check details and try again.";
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
            <p className="admin-eyebrow">Faculty Management</p>
            <h1>Add New Teacher</h1>
            <p>Onboard a new faculty member and configure employment records.</p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaChalkboardTeacher size={18} />
            </span>
            <span>
              Staff Directory
              <br />
              <strong>Academic Year 2026-27</strong>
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
            <h2>Faculty Registration Form</h2>
            <p>Please enter verified staff credentials and contact details.</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Personal & Contact */}
            <div className="form-section-title">
              <FaChalkboardTeacher /> 1. Personal & Contact Details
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
                  placeholder="e.g. Aditi Verma"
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
                  placeholder="e.g. +91 98765 43210"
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
                  placeholder="e.g. aditi.verma@school.edu"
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
                  placeholder="e.g. Mathematics, Science, English"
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
                  placeholder="e.g. M.Sc. Mathematics, B.Ed."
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
                  placeholder="e.g. 54000"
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
                {isSubmitting ? "Registering Faculty..." : "Register Faculty"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
