import React, { useState, useMemo, useEffect, useCallback } from "react";
import api from "../api/axios";
import "../style/attendance.css";

export default function Attendence() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [classFilter, setClassFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState({ isOpen: false, student: null });
  const [editForm, setEditForm] = useState({ status: "Present", reason: "" });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [studentsRes, attendenceRes] = await Promise.all([
        api.get("/students/with-class"),
        api.get(`/attendence?date=${date}`),
      ]);

      const studentList = studentsRes.data || [];
      const attendList = attendenceRes.data || [];

      // Map attendance records by student_id
      const attendMap = new Map();
      attendList.forEach((a) => {
        attendMap.set(Number(a.student_id), a);
      });

      // Combine student list with attendance
      const combined = studentList.map((s) => {
        const att = attendMap.get(Number(s.student_id));
        const rawStatus = att?.attendence_status ? att.attendence_status.toLowerCase() : "";
        const formattedStatus =
          rawStatus === "present"
            ? "Present"
            : rawStatus === "absent"
            ? "Absent"
            : rawStatus === "leave"
            ? "Leave"
            : "Not Marked";

        return {
          id: s.student_id,
          name: s.student_name,
          rollNo: s.roll_number || s.student_id,
          class_id: s.class_id,
          class_name: s.class_name || "N/A",
          class_section: s.class_section || "A",
          classSection: `Class ${s.class_name || "—"} - ${s.class_section || "—"}`,
          status: formattedStatus,
          remarks: att?.remarks || "",
          timeMarked: att ? "Recorded" : "—",
          markedBy: att ? (att.teacher_id ? `Teacher #${att.teacher_id}` : "Admin") : "—",
          overallAttendance: 85, // Default average presence
        };
      });

      setStudents(combined);
    } catch (err) {
      console.error("Error loading attendance data", err);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchClass =
        classFilter === "All" ||
        s.class_name === classFilter ||
        s.classSection.includes(`Class ${classFilter} -`);
      const matchSection =
        sectionFilter === "All" ||
        s.class_section === sectionFilter ||
        s.classSection.includes(`- ${sectionFilter}`);
      const matchStatus = statusFilter === "All" || s.status === statusFilter;
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.rollNo.toString() === search;
      return matchClass && matchSection && matchStatus && matchSearch;
    });
  }, [students, classFilter, sectionFilter, statusFilter, search]);

  const stats = useMemo(() => {
    const total = students.length;
    const present = students.filter((s) => s.status === "Present").length;
    const absent = students.filter((s) => s.status === "Absent").length;
    const leave = students.filter((s) => s.status === "Leave").length;
    return {
      total,
      present,
      absent,
      leave,
      presentPct: total ? Math.round((present / total) * 100) : 0,
      absentPct: total ? Math.round((absent / total) * 100) : 0,
    };
  }, [students]);

  const lowAttendanceStudents = useMemo(() => {
    return [...students]
      .filter((s) => s.overallAttendance < 75)
      .sort((a, b) => a.overallAttendance - b.overallAttendance)
      .slice(0, 5);
  }, [students]);

  const openEditModal = (student) => {
    setEditModal({ isOpen: true, student });
    setEditForm({
      status: student.status === "Not Marked" ? "Present" : student.status,
      reason: student.remarks || "",
    });
  };

  const saveEdit = async () => {
    try {
      await api.post("/attendence", {
        class_id: editModal.student.class_id,
        student_id: editModal.student.id,
        date: date,
        attendence_status: editForm.status,
        remarks: editForm.reason,
      });

      setStudents((prev) =>
        prev.map((s) =>
          s.id === editModal.student.id
            ? {
                ...s,
                status: editForm.status,
                remarks: editForm.reason,
                timeMarked: "Just now",
                markedBy: "Admin",
              }
            : s
        )
      );
      setEditModal({ isOpen: false, student: null });
    } catch (err) {
      console.error("Failed to save attendance", err);
      alert("Failed to save attendance record.");
    }
  };

  const handleMarkAllPresent = async () => {
    try {
      const unmarked = students.filter((s) => s.status === "Not Marked");
      for (const s of unmarked) {
        await api.post("/attendence", {
          class_id: s.class_id,
          student_id: s.id,
          date: date,
          attendence_status: "present",
        });
      }
      fetchData();
      alert("All unmarked students marked Present!");
    } catch (err) {
      console.error("Mark all failed", err);
    }
  };

  return (
    <div className="attendance-page">
      {/* 1. Header */}
      <header
        className="admin-welcome"
        style={{
          padding: "24px",
          border: "1px solid #e2e8f0",
          borderLeft: "4px solid #2563eb",
          borderRadius: "8px",
          background: "#fff",
          marginBottom: "24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <p
            className="admin-eyebrow"
            style={{
              margin: "0 0 4px",
              fontSize: "11px",
              fontWeight: "600",
              color: "#64748b",
              textTransform: "uppercase",
            }}
          >
            Operations
          </p>
          <h1
            style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: "700",
              color: "#0f172a",
            }}
          >
            Attendance
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#64748b" }}>
            Monitor and manage daily attendance for all classes.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <input
            type="date"
            className="date-picker"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
            }}
          />
          <div className="attendance-header-actions">
            <button
              className="btn-primary"
              onClick={handleMarkAllPresent}
            >
              Mark All Present
            </button>
          </div>
        </div>
      </header>

      {/* 2. Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-card-title">Total Students</div>
          <div className="summary-card-value">{loading ? "…" : stats.total}</div>
          <div className="summary-card-subtext">Registered</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-title">Present Today</div>
          <div className="summary-card-value">
            {loading ? "…" : stats.present}{" "}
            <span style={{ fontSize: "16px", color: "#166534" }}>
              ({stats.presentPct}%)
            </span>
          </div>
          <div className="summary-card-subtext">Marked present</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-title">Absent Today</div>
          <div className="summary-card-value">
            {loading ? "…" : stats.absent}{" "}
            <span style={{ fontSize: "16px", color: "#b91c1c" }}>
              ({stats.absentPct}%)
            </span>
          </div>
          <div className="summary-card-subtext">Marked absent</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-title">On Leave Today</div>
          <div className="summary-card-value">{loading ? "…" : stats.leave}</div>
          <div className="summary-card-subtext">Approved leaves</div>
        </div>
      </div>

      {/* 3. Filters Bar */}
      <div className="filters-bar">
        <select
          className="filter-select"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
        >
          <option value="All">All Classes</option>
          {["Nursery", "1", "7", "8", "10"].map((c) => (
            <option key={c} value={c}>
              Class {c}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
        >
          <option value="All">All Sections</option>
          {["A", "B", "C"].map((s) => (
            <option key={s} value={s}>
              Section {s}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Leave">Leave</option>
          <option value="Not Marked">Not Marked</option>
        </select>
        <input
          type="text"
          className="filter-search"
          placeholder="Search by name or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* 4. Student Attendance Table */}
      <div className="minimal-table-container">
        <table className="minimal-table">
          <thead>
            <tr>
              <th style={{ width: "40px" }}>
                <input type="checkbox" />
              </th>
              <th>Roll No.</th>
              <th>Student Name</th>
              <th>Class-Section</th>
              <th>Status</th>
              <th>Time Marked</th>
              <th>Marked By</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "24px" }}>
                  Loading attendance data…
                </td>
              </tr>
            ) : filteredStudents.length > 0 ? (
              filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td>
                    <input type="checkbox" />
                  </td>
                  <td>{s.rollNo}</td>
                  <td>
                    <span className="link-primary">{s.name}</span>
                  </td>
                  <td>{s.classSection}</td>
                  <td>
                    <span
                      className={`status-badge status-${s.status
                        .toLowerCase()
                        .replace(" ", "")}`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td>{s.timeMarked}</td>
                  <td>{s.markedBy}</td>
                  <td>
                    <span
                      className="link-primary"
                      style={{ cursor: "pointer" }}
                      onClick={() => openEditModal(s)}
                    >
                      Mark / Edit
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "24px" }}>
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 5. Footer Note */}
      <div className="footer-note" style={{ marginTop: "20px" }}>
        Attendance can be marked and edited in real time. Changes are saved directly to MySQL database.
      </div>

      {/* Edit Modal */}
      {editModal.isOpen && (
        <div className="minimal-modal-overlay">
          <div className="minimal-modal">
            <div className="minimal-modal-header">
              <h3>Edit Attendance - {editModal.student.name}</h3>
            </div>
            <div className="minimal-modal-body">
              <div className="form-group">
                <label>Status</label>
                <select
                  className="form-control"
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label>Reason / Note</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Optional remarks"
                  value={editForm.reason}
                  onChange={(e) =>
                    setEditForm({ ...editForm, reason: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="minimal-modal-footer">
              <button
                className="btn-minimal"
                onClick={() => setEditModal({ isOpen: false, student: null })}
              >
                Cancel
              </button>
              <button className="btn-primary" onClick={saveEdit}>
                Save to Database
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
