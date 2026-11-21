import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaUserEdit, FaSchool, FaUsers } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function UpdateStudent() {
  const location = useLocation();
  const navigate = useNavigate();
  const student = location.state || {};

  const [classes, setClasses] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    student_name: student.student_name || "",
    student_dob: student.student_dob ? String(student.student_dob).slice(0, 10) : "",
    student_gender: student.student_gender || "Male",
    student_contact: student.student_contact || "",
    student_email: student.student_email || "",
    student_address: student.student_address || "",
    class_id: student.class_id || "",
    roll_number: student.roll_number || "",
    admission_number: student.admission_number || "",
    student_admission_date: student.student_admission_date
      ? String(student.student_admission_date).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    student_status: student.student_status || "Regular",
    blood_group: student.blood_group || "",
    father_name: student.father_name || "",
    father_phone: student.father_phone || "",
    mother_name: student.mother_name || "",
    mother_phone: student.mother_phone || "",
  });

  useEffect(() => {
    api
      .get("/classes")
      .then((res) => {
        if (Array.isArray(res.data)) {
          setClasses(res.data);
          if (!formData.class_id && res.data.length > 0) {
            setFormData((prev) => ({ ...prev, class_id: res.data[0].class_id }));
          }
        }
      })
      .catch((err) => console.error("Error fetching classes", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!student.student_id) {
      setErrorMsg("Student ID is missing. Please go back and select a student.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.put(`/students/${student.student_id}`, formData);
      navigate("/students");
    } catch (error) {
      console.error("Update failed:", error);
      const msg =
        error.response?.data?.message ||
        "Failed to update student details. Please try again.";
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
            onClick={() => navigate("/students")}
          >
            <FaArrowLeft /> Back to Students
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Student Directory</p>
            <h1>Update Student Profile</h1>
            <p>
              Editing record for{" "}
              <strong>{formData.student_name || "Student"}</strong> (ID: #{student.student_id || "N/A"})
            </p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaUserEdit size={18} />
            </span>
            <span>
              Profile Editor
              <br />
              <strong>ID #{student.student_id || "—"}</strong>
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
            <h2>Edit Student Information</h2>
            <p>Update personal, academic, or parental contact details.</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Personal Details */}
            <div className="form-section-title">
              <FaUserEdit /> 1. Personal Information
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="student_name">
                  Full Name <span className="required-star">*</span>
                </label>
                <input
                  id="student_name"
                  type="text"
                  name="student_name"
                  value={formData.student_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student_dob">
                  Date of Birth <span className="required-star">*</span>
                </label>
                <input
                  id="student_dob"
                  type="date"
                  name="student_dob"
                  value={formData.student_dob}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student_gender">
                  Gender <span className="required-star">*</span>
                </label>
                <select
                  id="student_gender"
                  name="student_gender"
                  value={formData.student_gender}
                  onChange={handleChange}
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="blood_group">Blood Group</label>
                <select
                  id="blood_group"
                  name="blood_group"
                  value={formData.blood_group}
                  onChange={handleChange}
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="student_contact">
                  Student / Contact Phone <span className="required-star">*</span>
                </label>
                <input
                  id="student_contact"
                  type="tel"
                  name="student_contact"
                  value={formData.student_contact}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student_email">Student Email Address</label>
                <input
                  id="student_email"
                  type="email"
                  name="student_email"
                  value={formData.student_email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="student_address">
                  Residential Address <span className="required-star">*</span>
                </label>
                <textarea
                  id="student_address"
                  name="student_address"
                  rows={2}
                  value={formData.student_address}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Section 2: Academic & Class */}
            <div className="form-section-title">
              <FaSchool /> 2. Academic Enrollment
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="class_id">
                  Assigned Class <span className="required-star">*</span>
                </label>
                <select
                  id="class_id"
                  name="class_id"
                  value={formData.class_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Choose Class --</option>
                  {classes.map((c) => (
                    <option key={c.class_id} value={c.class_id}>
                      {c.class_name} {c.class_section ? `- Section ${c.class_section}` : ""} {c.room ? `(${c.room})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="roll_number">Roll Number</label>
                <input
                  id="roll_number"
                  type="text"
                  name="roll_number"
                  value={formData.roll_number}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="admission_number">Admission Number</label>
                <input
                  id="admission_number"
                  type="text"
                  name="admission_number"
                  value={formData.admission_number}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="student_admission_date">
                  Admission Date <span className="required-star">*</span>
                </label>
                <input
                  id="student_admission_date"
                  type="date"
                  name="student_admission_date"
                  value={formData.student_admission_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student_status">Enrollment Status</label>
                <select
                  id="student_status"
                  name="student_status"
                  value={formData.student_status}
                  onChange={handleChange}
                >
                  <option value="Regular">Regular</option>
                  <option value="Active">Active</option>
                  <option value="Probationary">Probationary</option>
                  <option value="Transferred">Transferred</option>
                </select>
              </div>
            </div>

            {/* Section 3: Parent & Family Details */}
            <div className="form-section-title">
              <FaUsers /> 3. Parent & Guardian Details
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="father_name">Father's Name</label>
                <input
                  id="father_name"
                  type="text"
                  name="father_name"
                  value={formData.father_name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="father_phone">Father's Contact Phone</label>
                <input
                  id="father_phone"
                  type="tel"
                  name="father_phone"
                  value={formData.father_phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="mother_name">Mother's Name</label>
                <input
                  id="mother_name"
                  type="text"
                  name="mother_name"
                  value={formData.mother_name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="mother_phone">Mother's Contact Phone</label>
                <input
                  id="mother_phone"
                  type="tel"
                  name="mother_phone"
                  value={formData.mother_phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/students")}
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
