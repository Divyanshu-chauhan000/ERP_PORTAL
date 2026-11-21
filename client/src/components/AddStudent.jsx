import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaUserGraduate, FaSchool, FaUsers } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function AddStudent() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    student_name: "",
    student_dob: "",
    student_gender: "Male",
    student_contact: "",
    student_email: "",
    student_address: "",
    class_id: "",
    roll_number: "",
    admission_number: "",
    student_admission_date: new Date().toISOString().slice(0, 10),
    student_status: "Regular",
    blood_group: "",
    father_name: "",
    father_phone: "",
    mother_name: "",
    mother_phone: "",
  });

  useEffect(() => {
    api
      .get("/classes")
      .then((res) => {
        if (Array.isArray(res.data)) {
          setClasses(res.data);
          if (res.data.length > 0 && !formData.class_id) {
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
    setErrorMsg("");

    if (!formData.student_name.trim()) {
      setErrorMsg("Student Name is required");
      return;
    }
    if (!formData.student_dob) {
      setErrorMsg("Date of Birth is required");
      return;
    }
    if (!formData.class_id) {
      setErrorMsg("Please select an enrolled class");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/students", formData);
      navigate("/students");
    } catch (error) {
      console.error("Failed to add student:", error);
      const msg =
        error.response?.data?.errors?.[0]?.msg ||
        error.response?.data?.message ||
        "Failed to enroll student. Please check input details.";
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
            <p className="admin-eyebrow">Student Enrollment</p>
            <h1>Add New Student</h1>
            <p>Complete the official student profile and class assignment.</p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaUserGraduate size={18} />
            </span>
            <span>
              Portal Registry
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
            <h2>Student Details Form</h2>
            <p>All mandatory fields are marked with a red asterisk (*).</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Section 1: Personal Details */}
            <div className="form-section-title">
              <FaUserGraduate /> 1. Personal Information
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
                  placeholder="e.g. Aarav Sharma"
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
                  placeholder="e.g. +91 98765 43210"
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
                  placeholder="e.g. aarav.sharma@school.edu"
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
                  placeholder="Full residential street address, city, state, pincode"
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
                  placeholder="e.g. 08"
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
                  placeholder="e.g. ADM-2026-081"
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
                  placeholder="Father's full name"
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
                  placeholder="+91 98765 00000"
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
                  placeholder="Mother's full name"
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
                  placeholder="+91 98765 11111"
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
                {isSubmitting ? "Enrolling Student..." : "Enroll Student"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
