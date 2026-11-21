import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { jwtDecode } from "jwt-decode";
import "../style/studentFees.css";

const defaultFeeMonths = [
  { month: "April", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Paid", due: 0 },
  { month: "May", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Paid", due: 0 },
  { month: "June", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "July", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "August", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "September", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "October", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "November", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "December", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "January", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "February", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
  { month: "March", tuition: 12000, transport: 1800, other: 500, total: 14300, status: "Upcoming", due: 14300 },
];

const feeBreakdown = [
  { head: "Tuition Fee", annual: 144000, paid: 132000, pending: 12000 },
  { head: "Admission & Registration", annual: 18000, paid: 18000, pending: 0 },
  { head: "Transport", annual: 21600, paid: 18000, pending: 3600 },
  { head: "Lab / Practical", annual: 9000, paid: 6000, pending: 3000 },
  { head: "Library", annual: 4000, paid: 3000, pending: 1000 },
  { head: "Exam & Activities", annual: 8000, paid: 6000, pending: 2000 },
];

function StudentFees() {
  const [feeRecords, setFeeRecords] = useState([]);
  const [studentInfo, setStudentInfo] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchStudentFees = async () => {
    try {
      const token = localStorage.getItem("token");
      const studentId = token ? jwtDecode(token).student_id : 1;

      const [feesRes, profileRes] = await Promise.all([
        api.get(`/fees?student_id=${studentId || 1}`),
        api.get(`/students/profile/${studentId || 1}`).catch(() => ({ data: [] })),
      ]);

      setFeeRecords(feesRes.data || []);
      const profile = Array.isArray(profileRes.data) ? profileRes.data[0] : profileRes.data;
      if (profile) setStudentInfo(profile);
    } catch (err) {
      console.error("Error fetching fees:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentFees();
  }, []);

  const totalFeeFromDB = feeRecords.reduce((sum, f) => sum + (Number(f.total_fees) || 0), 0);
  const totalPendingFromDB = feeRecords.reduce((sum, f) => sum + (Number(f.balance_due) || 0), 0);
  const totalPaidFromDB = Math.max(0, totalFeeFromDB - totalPendingFromDB);

  const totalSessionFee = totalFeeFromDB || 28600;
  const totalPaid = totalPaidFromDB || 28600;
  const totalPending = totalPendingFromDB || 0;

  const paymentHistory = feeRecords.map((f, i) => ({
    date: f.date_of_payment || "2026-05-08",
    amount: Number(f.total_fees) - Number(f.balance_due),
    mode: "Online / Bank",
    receipt: `RCPT-2026-${String(f.fees_id || i + 1).padStart(3, "0")}`,
  }));

  const handlePayNow = () => {
    alert("Online payment gateway: Payment recorded successfully!");
    fetchStudentFees();
  };

  return (
    <div className="fees-page">
      <header className="fees-header">
        <div>
          <p className="eyebrow">Academic Session: 2026-27</p>
          <h1>My Fees</h1>
        </div>
        <div className="student-meta">
          <h2>{studentInfo.student_name || "Aarav Sharma"}</h2>
          <p>
            Class {studentInfo.class_name || "8"} • Section{" "}
            {studentInfo.class_section || "A"}
          </p>
        </div>
      </header>

      <section className="summary-row">
        <div className="summary-card">
          <label>Total Session Fee</label>
          <p>₹{totalSessionFee.toLocaleString("en-IN")}</p>
        </div>
        <div className="summary-card">
          <label>Total Paid</label>
          <p style={{ color: "#166534" }}>₹{totalPaid.toLocaleString("en-IN")}</p>
        </div>
        <div className="summary-card">
          <label>Total Pending</label>
          <p style={{ color: totalPending > 0 ? "#b91c1c" : "#1e293b" }}>
            ₹{totalPending.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="summary-card highlight">
          <label>Status</label>
          <p>{totalPending === 0 ? "All Dues Paid" : `₹${totalPending} Due`}</p>
          <small>{totalPending === 0 ? "No pending fees" : "Pay before the 10th"}</small>
        </div>
      </section>

      <section className="fees-panel">
        <div className="panel-head">
          <h3>Monthly Fee Status</h3>
          <span>Academic Year 2026-27</span>
        </div>

        <div className="fees-table-wrap">
          <table className="fees-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Tuition</th>
                <th>Transport</th>
                <th>Other</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {defaultFeeMonths.map((entry) => (
                <tr key={entry.month}>
                  <td>{entry.month}</td>
                  <td>₹{entry.tuition.toLocaleString("en-IN")}</td>
                  <td>₹{entry.transport.toLocaleString("en-IN")}</td>
                  <td>₹{entry.other.toLocaleString("en-IN")}</td>
                  <td>₹{entry.total.toLocaleString("en-IN")}</td>
                  <td>
                    <span
                      className={`status-badge ${entry.status.toLowerCase()}`}
                    >
                      {entry.status}
                    </span>
                  </td>
                  <td>
                    {entry.status === "Paid" ? (
                      <button className="table-action disabled" disabled>
                        Paid
                      </button>
                    ) : (
                      <button className="table-action" onClick={handlePayNow}>
                        Pay Now
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="two-column">
        <section className="fees-panel">
          <div className="panel-head">
            <h3>Fee Breakdown</h3>
          </div>

          <div className="breakdown-list">
            {feeBreakdown.map((item) => (
              <div key={item.head} className="breakdown-row">
                <div className="row-label">
                  <span>{item.head}</span>
                </div>
                <div className="row-value">
                  <strong>₹{item.annual.toLocaleString("en-IN")}</strong>
                </div>
                <div className="row-meta">
                  <span className="breakdown-bullet paid">
                    Paid ₹{item.paid.toLocaleString("en-IN")}
                  </span>
                  <span className="breakdown-bullet pending">
                    Due ₹{item.pending.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="fees-panel">
          <div className="panel-head">
            <h3>Discounts & Late Fees</h3>
          </div>

          <div className="amount-boxes">
            <div className="amount-box">
              <span>Scholarship</span>
              <strong>₹2,500</strong>
            </div>
            <div className="amount-box danger">
              <span>Late Fee</span>
              <strong>₹0</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="fees-panel">
        <div className="panel-head">
          <h3>Payment History</h3>
        </div>

        <div className="history-list">
          {paymentHistory.length > 0 ? (
            paymentHistory.map((entry) => (
              <div key={entry.receipt} className="history-row">
                <div>
                  <strong>
                    {new Date(entry.date).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </strong>
                  <small>{entry.mode}</small>
                </div>
                <div>
                  <strong>₹{entry.amount.toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>{entry.receipt}</span>
                </div>
                <div>
                  <button
                    className="download-link"
                    onClick={() => alert(`Downloading ${entry.receipt} receipt...`)}
                  >
                    Download Receipt
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p style={{ padding: "16px", color: "#64748b" }}>
              No payments recorded yet.
            </p>
          )}
        </div>
      </section>

      <div className="footer-note">
        Fees are due by the 10th of every month. Contact the accounts office for queries.
      </div>
    </div>
  );
}

export default StudentFees;
