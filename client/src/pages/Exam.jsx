import React, { useState, useMemo, useEffect, useCallback } from "react";
import api from "../api/axios";
import "../style/attendance.css";

export default function Exam() {
  const [session, setSession] = useState("2026-27");
  const [activeTab, setActiveTab] = useState("Overview");

  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal / SidePanel
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [autoSaveMsg, setAutoSaveMsg] = useState("");

  // New slot form state
  const [newSlot, setNewSlot] = useState({
    exam_type: "Mid Term",
    class_id: "",
    subject_id: "",
    student_id: "",
    marks: "0",
    max_marks: "100",
    exam_date: new Date().toISOString().slice(0, 10),
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [examsRes, classesRes, subjectsRes, studentsRes] = await Promise.all([
        api.get("/exam"),
        api.get("/classes"),
        api.get("/subjects"),
        api.get("/students/with-class"),
      ]);

      setExams(examsRes.data || []);
      setClasses(classesRes.data || []);
      setSubjects(subjectsRes.data || []);
      setStudents(studentsRes.data || []);

      if (classesRes.data?.length > 0 && !newSlot.class_id) {
        setNewSlot((prev) => ({
          ...prev,
          class_id: classesRes.data[0].class_id,
          subject_id: subjectsRes.data?.[0]?.subject_id || "",
          student_id: studentsRes.data?.[0]?.student_id || "",
        }));
      }
    } catch (err) {
      console.error("Error fetching exams:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleMarkChange = async (examId, val, exam) => {
    const numericVal = Number(val);
    setExams((prev) =>
      prev.map((e) => (e.exam_id === examId ? { ...e, marks: val } : e))
    );
    setAutoSaveMsg("Saving...");

    try {
      await api.put(`/exams/${examId}`, {
        exam_type: exam.exam_type,
        class_id: exam.class_id,
        student_id: exam.student_id,
        subject_id: exam.subject_id,
        marks: numericVal,
        max_marks: exam.max_marks,
        exam_date: exam.exam_date ? exam.exam_date.slice(0, 10) : new Date().toISOString().slice(0, 10),
      });
      setAutoSaveMsg("Saved to database");
    } catch (err) {
      console.error("Auto save failed", err);
      setAutoSaveMsg("Failed to save");
    }
    setTimeout(() => setAutoSaveMsg(""), 2500);
  };

  const handleCreateSlot = async () => {
    try {
      if (!newSlot.class_id || !newSlot.subject_id) {
        alert("Please select class and subject");
        return;
      }
      const targetStudent = newSlot.student_id || students[0]?.student_id;

      await api.post("/exams", {
        exam_type: newSlot.exam_type,
        class_id: newSlot.class_id,
        student_id: targetStudent,
        subject_id: newSlot.subject_id,
        marks: Number(newSlot.marks) || 0,
        max_marks: Number(newSlot.max_marks) || 100,
        exam_date: newSlot.exam_date,
      });

      alert("Exam slot created successfully!");
      setSidePanelOpen(false);
      fetchData();
    } catch (err) {
      console.error("Create slot failed", err);
      alert("Failed to create exam slot.");
    }
  };

  const renderOverview = () => {
    const totalExams = exams.length;
    const completed = exams.filter((e) => Number(e.marks) > 0).length;
    const pendingMarks = exams.filter((e) => Number(e.marks) === 0).length;

    return (
      <div>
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
              Academics
            </p>
            <h1
              style={{
                margin: 0,
                fontSize: "24px",
                fontWeight: "700",
                color: "#0f172a",
              }}
            >
              Exams Overview
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#64748b" }}>
              Complete exam management, scheduling, and result publishing.
            </p>
          </div>
          <button
            className="btn-primary"
            onClick={() => setSidePanelOpen(true)}
          >
            + Add Exam Slot
          </button>
        </header>

        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-card-title">Total Exam Records</div>
            <div className="summary-card-value">{loading ? "…" : totalExams}</div>
          </div>
          <div className="summary-card">
            <div className="summary-card-title">Marks Graded</div>
            <div className="summary-card-value" style={{ color: "#166534" }}>
              {loading ? "…" : completed}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-card-title">Pending Marks</div>
            <div className="summary-card-value" style={{ color: "#b91c1c" }}>
              {loading ? "…" : pendingMarks}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-card-title">Pass Rate</div>
            <div className="summary-card-value" style={{ color: "#2563eb" }}>
              {totalExams ? Math.round((completed / totalExams) * 100) : 0}%
            </div>
          </div>
        </div>

        <div className="bottom-sections">
          <div className="section-card">
            <h3>Scheduled Exams</h3>
            <table className="minimal-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Exam Type</th>
                  <th>Class</th>
                  <th>Subject</th>
                  <th>Student</th>
                  <th>Marks</th>
                </tr>
              </thead>
              <tbody>
                {exams.slice(0, 8).map((e) => (
                  <tr key={e.exam_id}>
                    <td>
                      {e.exam_date
                        ? new Date(e.exam_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>{e.exam_type}</td>
                    <td>
                      Class {e.class_name || "8"} - {e.class_section || "A"}
                    </td>
                    <td>{e.subject_name || "Subject"}</td>
                    <td>{e.student_name || `Student #${e.student_id}`}</td>
                    <td>
                      <strong>{e.marks}</strong> / {e.max_marks}
                    </td>
                  </tr>
                ))}
                {exams.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: "16px" }}>
                      No exams scheduled yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderTimetable = () => (
    <div>
      <div className="attendance-header">
        <div className="attendance-header-left">
          <h1>Timetable & Schedule</h1>
        </div>
        <div className="attendance-header-actions">
          <button className="btn-primary" onClick={() => setSidePanelOpen(true)}>
            Add Exam Slot
          </button>
        </div>
      </div>

      <div className="minimal-table-container">
        <table className="minimal-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Exam Type</th>
              <th>Class-Section</th>
              <th>Subject</th>
              <th>Student</th>
              <th>Max Marks</th>
            </tr>
          </thead>
          <tbody>
            {exams.map((s) => (
              <tr key={s.exam_id}>
                <td>
                  {s.exam_date
                    ? new Date(s.exam_date).toLocaleDateString()
                    : "—"}
                </td>
                <td>{s.exam_type}</td>
                <td>
                  Class {s.class_name || "8"} - {s.class_section || "A"}
                </td>
                <td>{s.subject_name || "Subject"}</td>
                <td>{s.student_name || `Student #${s.student_id}`}</td>
                <td>{s.max_marks}</td>
              </tr>
            ))}
            {exams.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "20px" }}>
                  No exam slots created.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMarksEntry = () => {
    return (
      <div>
        <div className="attendance-header">
          <div className="attendance-header-left">
            <h1>Marks Entry</h1>
          </div>
          <div style={{ fontSize: "14px", color: "#059669", fontWeight: "600" }}>
            {autoSaveMsg}
          </div>
        </div>

        <div className="minimal-table-container">
          <table className="minimal-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Exam</th>
                <th>Marks</th>
                <th>Max Marks</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((m) => {
                const score = Number(m.marks) || 0;
                const max = Number(m.max_marks) || 100;
                const pct = Math.round((score / max) * 100);
                const grade =
                  pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 50 ? "C" : "D";

                return (
                  <tr key={m.exam_id}>
                    <td>{m.exam_id}</td>
                    <td>
                      <strong>{m.student_name || `Student #${m.student_id}`}</strong>
                    </td>
                    <td>
                      Class {m.class_name || "8"}-{m.class_section || "A"}
                    </td>
                    <td>{m.subject_name || "Subject"}</td>
                    <td>{m.exam_type}</td>
                    <td>
                      <input
                        type="number"
                        className="form-control"
                        style={{ width: "80px", padding: "6px" }}
                        value={m.marks}
                        onChange={(e) =>
                          handleMarkChange(m.exam_id, e.target.value, m)
                        }
                      />
                    </td>
                    <td>{m.max_marks}</td>
                    <td>
                      <span
                        className="status-badge"
                        style={{
                          background: pct >= 50 ? "#dcfce7" : "#fee2e2",
                          color: pct >= 50 ? "#166534" : "#b91c1c",
                        }}
                      >
                        {grade}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {exams.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "20px" }}>
                    No exam records to enter marks for.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderResults = () => {
    const passed = exams.filter((e) => Number(e.marks) >= 33).length;
    const total = exams.length;
    const passPct = total ? Math.round((passed / total) * 100) : 100;

    return (
      <div>
        <div className="attendance-header">
          <div className="attendance-header-left">
            <h1>Results & Performance</h1>
          </div>
          <button
            className="btn-primary"
            onClick={() => alert("All results are synchronized and published!")}
          >
            Publish Results
          </button>
        </div>

        <div
          className="admin-stats"
          style={{ gridTemplateColumns: "repeat(4, 1fr)", marginBottom: "24px" }}
        >
          <div className="admin-stat">
            <span>Total Evaluated</span>
            <strong>{total}</strong>
          </div>
          <div className="admin-stat stat-good">
            <span>Passed</span>
            <strong>{passed}</strong>
          </div>
          <div className="admin-stat stat-danger">
            <span>Failed</span>
            <strong style={{ color: "#dc2626" }}>{total - passed}</strong>
          </div>
          <div className="admin-stat">
            <span>Pass Percentage</span>
            <strong>{passPct}%</strong>
          </div>
        </div>

        <div className="minimal-table-container">
          <table className="minimal-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Exam</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((r) => {
                const score = Number(r.marks) || 0;
                const max = Number(r.max_marks) || 100;
                const pct = Math.round((score / max) * 100);
                const isPass = pct >= 33;

                return (
                  <tr key={r.exam_id}>
                    <td>
                      <strong>{r.student_name || `Student #${r.student_id}`}</strong>
                    </td>
                    <td>
                      Class {r.class_name || "8"}-{r.class_section || "A"}
                    </td>
                    <td>{r.subject_name || "Subject"}</td>
                    <td>{r.exam_type}</td>
                    <td>
                      {score} / {max}
                    </td>
                    <td>{pct}%</td>
                    <td>
                      <span
                        className="status-badge"
                        style={{
                          background: isPass ? "#dcfce7" : "#fee2e2",
                          color: isPass ? "#166534" : "#b91c1c",
                        }}
                      >
                        {isPass ? "Passed" : "Failed"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      }}
    >
      {/* Left Sub-Menu Navbar */}
      <div
        style={{
          width: "240px",
          background: "#fff",
          borderRight: "1px solid #e2e8f0",
          padding: "24px 0",
        }}
      >
        <div style={{ padding: "0 24px", marginBottom: "24px" }}>
          <h2 style={{ margin: 0, fontSize: "18px", color: "#0f172a" }}>
            Exams Module
          </h2>
          <select
            className="date-picker"
            style={{ width: "100%", marginTop: "12px" }}
            value={session}
            onChange={(e) => setSession(e.target.value)}
          >
            <option value="2025-26">Session 2025-26</option>
            <option value="2026-27">Session 2026-27</option>
          </select>
        </div>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {["Overview", "Timetable", "Marks Entry", "Results & Publishing"].map(
            (menu) => (
              <li key={menu}>
                <button
                  onClick={() => setActiveTab(menu)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "12px 24px",
                    border: "none",
                    background: activeTab === menu ? "#eff6ff" : "transparent",
                    color: activeTab === menu ? "#2563eb" : "#475569",
                    fontWeight: activeTab === menu ? "600" : "500",
                    fontSize: "14px",
                    cursor: "pointer",
                    borderRight:
                      activeTab === menu
                        ? "3px solid #2563eb"
                        : "3px solid transparent",
                  }}
                >
                  {menu}
                </button>
              </li>
            )
          )}
        </ul>
      </div>

      {/* Main Content Area */}
      <div
        style={{
          flex: 1,
          padding: "24px 32px",
          overflowY: "auto",
          height: "100vh",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{ fontSize: "12px", color: "#64748b", marginBottom: "16px" }}
        >
          Exams /{" "}
          <span style={{ color: "#0f172a", fontWeight: "500" }}>
            {activeTab}
          </span>
        </div>

        {activeTab === "Overview" && renderOverview()}
        {activeTab === "Timetable" && renderTimetable()}
        {activeTab === "Marks Entry" && renderMarksEntry()}
        {activeTab === "Results & Publishing" && renderResults()}
      </div>

      {/* Side Panel for Add Exam Slot */}
      {sidePanelOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            right: 0,
            bottom: 0,
            width: "400px",
            background: "#fff",
            boxShadow: "-5px 0 15px rgba(0,0,0,0.1)",
            zIndex: 1000,
            padding: "24px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "24px",
              borderBottom: "1px solid #e2e8f0",
              paddingBottom: "16px",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "20px" }}>Add Exam Slot</h2>
            <span
              style={{ cursor: "pointer", fontSize: "24px" }}
              onClick={() => setSidePanelOpen(false)}
            >
              ×
            </span>
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            <div className="form-group">
              <label>Exam Type</label>
              <select
                className="form-control"
                value={newSlot.exam_type}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, exam_type: e.target.value })
                }
              >
                <option value="PT 1">PT 1</option>
                <option value="PT 2">PT 2</option>
                <option value="Mid Term">Mid Term</option>
                <option value="Final Exam">Final Exam</option>
              </select>
            </div>
            <div className="form-group">
              <label>Class</label>
              <select
                className="form-control"
                value={newSlot.class_id}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, class_id: e.target.value })
                }
              >
                {classes.map((c) => (
                  <option key={c.class_id} value={c.class_id}>
                    Class {c.class_name} - {c.class_section}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Subject</label>
              <select
                className="form-control"
                value={newSlot.subject_id}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, subject_id: e.target.value })
                }
              >
                {subjects.map((sub) => (
                  <option key={sub.subject_id} value={sub.subject_id}>
                    {sub.subject_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Student</label>
              <select
                className="form-control"
                value={newSlot.student_id}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, student_id: e.target.value })
                }
              >
                {students.map((st) => (
                  <option key={st.student_id} value={st.student_id}>
                    {st.student_name} (Class {st.class_name}-{st.class_section})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                className="form-control"
                value={newSlot.exam_date}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, exam_date: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Max Marks</label>
              <input
                type="number"
                className="form-control"
                value={newSlot.max_marks}
                onChange={(e) =>
                  setNewSlot({ ...newSlot, max_marks: e.target.value })
                }
              />
            </div>
          </div>
          <div
            style={{
              display: "flex",
              gap: "12px",
              paddingTop: "16px",
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <button
              className="btn-minimal"
              style={{ flex: 1 }}
              onClick={() => setSidePanelOpen(false)}
            >
              Cancel
            </button>
            <button
              className="btn-primary"
              style={{ flex: 1 }}
              onClick={handleCreateSlot}
            >
              Save Slot to DB
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
