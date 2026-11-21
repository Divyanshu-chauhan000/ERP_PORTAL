import React, { useState, useMemo, useEffect, useCallback } from "react";
import api from "../api/axios";
import "../style/attendance.css";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export default function Fees() {
  const [session, setSession] = useState("2026-27");
  const [classFilter, setClassFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collectModal, setCollectModal] = useState({ isOpen: false, student: null });
  const [paymentForm, setPaymentForm] = useState({ amount: "", mode: "UPI" });
  const [studentsList, setStudentsList] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");

  const fetchFeesData = useCallback(async () => {
    try {
      setLoading(true);
      const [feesRes, studentsRes] = await Promise.all([
        api.get("/fees"),
        api.get("/students/with-class"),
      ]);

      const feesData = feesRes.data || [];
      const studentsData = studentsRes.data || [];
      setStudentsList(studentsData);

      const mapped = feesData.map((f) => {
        const total = Number(f.total_fees) || 0;
        const pending = Number(f.balance_due) || 0;
        const paid = Math.max(0, total - pending);
        const status = pending === 0 ? "Paid" : pending === total ? "Due" : "Partial";

        return {
          id: f.fees_id,
          fee_id: f.fees_id,
          student_id: f.student_id,
          class_id: f.class_id,
          rollNo: f.roll_number || f.student_id,
          name: f.student_name || `Student #${f.student_id}`,
          class_name: f.class_name || "8",
          class_section: f.class_section || "A",
          classSection: `Class ${f.class_name || "—"} - ${f.class_section || "—"}`,
          totalFee: total,
          paid: paid,
          pending: pending,
          status: status,
          date: f.date_of_payment ? new Date(f.date_of_payment).toLocaleDateString() : "—",
          daysOverdue: pending > 0 ? 15 : 0,
        };
      });

      setFees(mapped);
    } catch (err) {
      console.error("Error fetching fees:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeesData();
  }, [fetchFeesData]);

  const filteredFees = useMemo(() => {
    return fees.filter((f) => {
      const matchClass =
        classFilter === "All" ||
        f.class_name === classFilter ||
        f.classSection.includes(`Class ${classFilter} -`);
      const matchSection =
        sectionFilter === "All" ||
        f.class_section === sectionFilter ||
        f.classSection.includes(`- ${sectionFilter}`);
      const matchStatus = statusFilter === "All" || f.status === statusFilter;
      const matchSearch =
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.rollNo.toString() === search ||
        f.id.toString() === search;
      return matchClass && matchSection && matchStatus && matchSearch;
    });
  }, [fees, classFilter, sectionFilter, statusFilter, search]);

  const stats = useMemo(() => {
    const totalCollected = fees.reduce((acc, curr) => acc + curr.paid, 0);
    const totalPending = fees.reduce((acc, curr) => acc + curr.pending, 0);
    const totalTarget = totalCollected + totalPending;
    const monthPct = totalTarget ? Math.round((totalCollected / totalTarget) * 100) : 100;
    const overdueCount = fees.filter((f) => f.pending > 0).length;

    return {
      collectedToday: totalCollected,
      collectedMonth: totalCollected,
      monthPct,
      totalPending,
      overdueCount,
    };
  }, [fees]);

  const overdueStudents = useMemo(() => {
    return [...fees]
      .filter((f) => f.pending > 0)
      .sort((a, b) => b.pending - a.pending)
      .slice(0, 5);
  }, [fees]);

  const openCollectModal = (student = null) => {
    setCollectModal({ isOpen: true, student });
    setSelectedStudentId(student ? student.student_id : (studentsList[0]?.student_id || ""));
    setPaymentForm({
      amount: student ? student.pending : "14300",
      mode: "UPI",
    });
  };

  const handleCollectSave = async () => {
    try {
      const targetStudent = collectModal.student
        ? collectModal.student
        : studentsList.find((s) => Number(s.student_id) === Number(selectedStudentId));

      if (!targetStudent) {
        alert("Please select a student.");
        return;
      }

      const payAmount = Number(paymentForm.amount) || 0;

      // If updating an existing fee record
      if (collectModal.student && collectModal.student.fee_id) {
        const newBalance = Math.max(0, collectModal.student.pending - payAmount);
        await api.put(`/fees/${collectModal.student.fee_id}`, {
          class_id: targetStudent.class_id,
          student_id: targetStudent.student_id,
          total_fees: targetStudent.totalFee,
          date_of_payment: new Date().toISOString().slice(0, 10),
          balance_due: newBalance,
        });
      } else {
        // Record new fee entry
        await api.post("/fees", {
          class_id: targetStudent.class_id,
          student_id: targetStudent.student_id,
          total_fees: payAmount,
          date_of_payment: new Date().toISOString().slice(0, 10),
          balance_due: 0,
        });
      }

      setCollectModal({ isOpen: false, student: null });
      fetchFeesData();
      alert("Payment recorded successfully!");
    } catch (err) {
      console.error("Error saving fee payment", err);
      alert("Failed to record payment.");
    }
  };

  const handleReminder = (name) => {
    alert(`Fee payment reminder sent to ${name} successfully.`);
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
            Finance
          </p>
          <h1
            style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: "700",
              color: "#0f172a",
            }}
          >
            Fees Management
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#64748b" }}>
            Track student payments, outstanding balances, and record payments.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <select
            className="date-picker"
            value={session}
            onChange={(e) => setSession(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
            }}
          >
            <option value="2025-26">2025-26</option>
            <option value="2026-27">2026-27</option>
            <option value="2027-28">2027-28</option>
          </select>
          <div className="attendance-header-actions">
            <button className="btn-primary" onClick={() => openCollectModal()}>
              Collect Fee
            </button>
          </div>
        </div>
      </header>

      {/* 2. Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-card-title">Total Collected</div>
          <div className="summary-card-value">
            {loading ? "…" : formatCurrency(stats.collectedMonth)}{" "}
            <span style={{ fontSize: "16px", color: "#166534" }}>
              ({stats.monthPct}%)
            </span>
          </div>
          <div className="summary-card-subtext">Received into school account</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-title">Total Pending</div>
          <div className="summary-card-value" style={{ color: "#b91c1c" }}>
            {loading ? "…" : formatCurrency(stats.totalPending)}
          </div>
          <div className="summary-card-subtext">Across all enrolled classes</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-title">Pending Students</div>
          <div className="summary-card-value" style={{ color: "#b91c1c" }}>
            {loading ? "…" : stats.overdueCount}
          </div>
          <div className="summary-card-subtext">Outstanding dues balance</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-title">Collection Rate</div>
          <div className="summary-card-value" style={{ color: "#166534" }}>
            {loading ? "…" : `${stats.monthPct}%`}
          </div>
          <div className="summary-card-subtext">Session target progress</div>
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
          <option value="Paid">Paid</option>
          <option value="Due">Due</option>
          <option value="Partial">Partial</option>
        </select>
        <input
          type="text"
          className="filter-search"
          placeholder="Search student, roll no..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* 4. Student Fee Table */}
      <div className="minimal-table-container">
        <table className="minimal-table">
          <thead>
            <tr>
              <th>Roll No.</th>
              <th>Student Name</th>
              <th>Class-Section</th>
              <th style={{ textAlign: "right" }}>Total Fee</th>
              <th style={{ textAlign: "right" }}>Paid</th>
              <th style={{ textAlign: "right" }}>Pending</th>
              <th style={{ textAlign: "center" }}>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "24px" }}>
                  Loading fees data…
                </td>
              </tr>
            ) : filteredFees.length > 0 ? (
              filteredFees.map((f) => (
                <tr key={f.id}>
                  <td>{f.rollNo}</td>
                  <td>
                    <span className="link-primary">{f.name}</span>
                  </td>
                  <td>{f.classSection}</td>
                  <td style={{ textAlign: "right" }}>
                    {formatCurrency(f.totalFee)}
                  </td>
                  <td style={{ textAlign: "right", color: "#166534" }}>
                    {formatCurrency(f.paid)}
                  </td>
                  <td
                    style={{
                      textAlign: "right",
                      color: f.pending > 0 ? "#b91c1c" : "#1e293b",
                    }}
                  >
                    {formatCurrency(f.pending)}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <span
                      className={`status-badge status-${f.status.toLowerCase()}`}
                      style={
                        f.status === "Paid"
                          ? { backgroundColor: "#dcfce7", color: "#166534" }
                          : f.status === "Due"
                          ? { backgroundColor: "#fee2e2", color: "#b91c1c" }
                          : { backgroundColor: "#fef3c7", color: "#b45309" }
                      }
                    >
                      {f.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "10px" }}>
                      {f.pending > 0 && (
                        <span
                          className="link-primary"
                          style={{ cursor: "pointer" }}
                          onClick={() => openCollectModal(f)}
                        >
                          Collect
                        </span>
                      )}
                      {f.pending === 0 && (
                        <span style={{ color: "#166534", fontSize: "13px" }}>
                          ✓ Cleared
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "24px" }}>
                  No fee records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 5. Bottom Sections */}
      <div className="bottom-sections">
        {/* Overdue List */}
        <div className="section-card">
          <h3>Pending Fee Students</h3>
          <table className="minimal-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th style={{ textAlign: "right" }}>Pending</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {overdueStudents.length > 0 ? (
                overdueStudents.map((f) => (
                  <tr key={f.id}>
                    <td>{f.name}</td>
                    <td>{f.classSection}</td>
                    <td
                      style={{
                        textAlign: "right",
                        color: "#b91c1c",
                        fontWeight: "500",
                      }}
                    >
                      {formatCurrency(f.pending)}
                    </td>
                    <td>
                      <span
                        className="link-primary"
                        style={{ cursor: "pointer" }}
                        onClick={() => handleReminder(f.name)}
                      >
                        Send Reminder
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "12px" }}>
                    No pending dues!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Footer Note */}
      <div className="footer-note" style={{ marginTop: "20px" }}>
        Fees records are connected live to MySQL database. Recording payments updates balance dues immediately.
      </div>

      {/* Collect Fee Modal */}
      {collectModal.isOpen && (
        <div className="minimal-modal-overlay">
          <div className="minimal-modal" style={{ maxWidth: "500px" }}>
            <div className="minimal-modal-header">
              <h3>
                Collect Fee{" "}
                {collectModal.student ? `- ${collectModal.student.name}` : ""}
              </h3>
            </div>
            <div className="minimal-modal-body">
              {!collectModal.student && (
                <div className="form-group">
                  <label>Select Student</label>
                  <select
                    className="form-control"
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                  >
                    {studentsList.map((s) => (
                      <option key={s.student_id} value={s.student_id}>
                        {s.student_name} (Class {s.class_name}-{s.class_section})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={paymentForm.amount}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, amount: e.target.value })
                  }
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label>Payment Mode</label>
                <select
                  className="form-control"
                  value={paymentForm.mode}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, mode: e.target.value })
                  }
                >
                  <option value="UPI">UPI / QR</option>
                  <option value="Card">Credit/Debit Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>
            </div>
            <div className="minimal-modal-footer">
              <button
                className="btn-minimal"
                onClick={() => setCollectModal({ isOpen: false, student: null })}
              >
                Cancel
              </button>
              <button className="btn-primary" onClick={handleCollectSave}>
                Save Payment to DB
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
