import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaSchool } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function UpdateClass() {
  const location = useLocation();
  const cls = location.state || {};
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    class_name: cls.class_name || "",
    class_section: cls.class_section || "",
    numberOfstudents: cls.numberOfstudents || "",
    room: cls.room || "",
    capacity: cls.capacity || "40",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cls.class_id) {
      setErrorMsg("Class ID is missing. Please return to the class directory.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.put(`/classes/${cls.class_id}`, form);
      navigate("/classes");
    } catch (error) {
      console.error("Failed to update class:", error);
      setErrorMsg(error.response?.data?.message || "Failed to update class.");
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
            <h1>Update Class Details</h1>
            <p>
              Modifying configuration for <strong>{cls.class_name || "Class"}</strong> (Section {cls.class_section || "N/A"})
            </p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaSchool size={18} />
            </span>
            <span>
              Class Record
              <br />
              <strong>ID #{cls.class_id || "—"}</strong>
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
            <h2>Edit Class Details</h2>
            <p>Adjust section, classroom allocation, and capacity limits.</p>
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
                  placeholder="e.g. Room 204"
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
                  value={form.capacity}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="numberOfstudents">Enrolled Students</label>
                <input
                  id="numberOfstudents"
                  type="number"
                  name="numberOfstudents"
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
                {isSubmitting ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
