import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaSchool } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function AddClass() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    class_name: "",
    class_section: "",
    numberOfstudents: "",
    room: "",
    capacity: "40",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.class_name.trim()) {
      setErrorMsg("Class Name is required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.post("/classes", form);
      navigate("/classes");
    } catch (error) {
      console.error("Failed to add class:", error);
      setErrorMsg(error.response?.data?.message || "Failed to create class.");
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
            onClick={() => navigate("/classes")}
          >
            <FaArrowLeft /> Back to Classes
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Academic Administration</p>
            <h1>Add New Class</h1>
            <p>Define a new class group, section, and room allotment.</p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaSchool size={18} />
            </span>
            <span>
              Academic Section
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
            <h2>Class Details Form</h2>
            <p>Configure grade level, section label, and classroom capacity.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="class_name">
                  Class / Grade Name <span className="required-star">*</span>
                </label>
                <input
                  id="class_name"
                  type="text"
                  name="class_name"
                  placeholder="e.g. Class 9 or Grade 10"
                  value={form.class_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="class_section">
                  Section <span className="required-star">*</span>
                </label>
                <input
                  id="class_section"
                  type="text"
                  name="class_section"
                  placeholder="e.g. A, B, or C"
                  value={form.class_section}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="room">Room Number / Block</label>
                <input
                  id="room"
                  type="text"
                  name="room"
                  placeholder="e.g. Room 204 or Block B"
                  value={form.room}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="capacity">Seating Capacity</label>
                <input
                  id="capacity"
                  type="number"
                  name="capacity"
                  placeholder="e.g. 40"
                  value={form.capacity}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="numberOfstudents">Initial Student Count</label>
                <input
                  id="numberOfstudents"
                  type="number"
                  name="numberOfstudents"
                  placeholder="0"
                  value={form.numberOfstudents}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/classes")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Class..." : "Create Class"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
