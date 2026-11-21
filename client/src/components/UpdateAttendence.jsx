import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaCalendarCheck } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function UpdateAttendence() {
  const location = useLocation();
  const att = location.state || {};
  const navigate = useNavigate();

  const [form, setForm] = useState({
    date: att.date ? String(att.date).slice(0, 10) : new Date().toISOString().slice(0, 10),
    attendence_status: att.attendence_status || "present",
    remarks: att.remarks || "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!att.attendence_id) {
      setErrorMsg("Attendance ID is missing. Please return to the attendance register.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.put(`/attendence/${att.attendence_id}`, form);
      navigate("/attendences");
    } catch (error) {
      console.error("Failed to update attendance:", error);
      setErrorMsg(error.response?.data?.message || "Failed to update attendance record.");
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
            <h1>Update Attendance Record</h1>
            <p>
              Modifying record for <strong>{att.student_name || `Student #${att.student_id}`}</strong> (ID: #{att.attendence_id || "N/A"})
            </p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaCalendarCheck size={18} />
            </span>
            <span>
              Attendance Log
              <br />
              <strong>Record #{att.attendence_id || "—"}</strong>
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
            <h2>Edit Attendance Entry</h2>
            <p>Change attendance status or update notes.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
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
                  placeholder="e.g. Leave verified"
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
                {isSubmitting ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
