import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaMoneyBillWave } from "react-icons/fa";
import api from "../api/axios";
import "../style/dashboard.css";
import "../style/formPage.css";

export default function UpdateFees() {
  const location = useLocation();
  const fee = location.state || {};
  const navigate = useNavigate();

  const feeId = fee.fees_id || fee.fee_id;

  const [form, setForm] = useState({
    amount: fee.amount || fee.total_fees || "",
    balance_due: fee.balance_due ?? "",
    status: fee.status || (Number(fee.balance_due) <= 0 ? "Paid" : "Pending"),
    payment_date: fee.payment_date
      ? String(fee.payment_date).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    payment_method: fee.payment_method || "Bank Transfer",
    remarks: fee.remarks || "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feeId) {
      setErrorMsg("Fee record identifier is missing. Please return to the fees ledger.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await api.put(`/fees/${feeId}`, {
        amount: Number(form.amount),
        total_fees: Number(form.amount),
        balance_due: Number(form.balance_due),
        status: Number(form.balance_due) <= 0 ? "Paid" : "Pending",
        payment_date: form.payment_date,
        payment_method: form.payment_method,
        remarks: form.remarks,
      });
      navigate("/fees");
    } catch (error) {
      console.error("Failed to update fees:", error);
      setErrorMsg(error.response?.data?.message || "Failed to update fee record.");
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
            onClick={() => navigate("/fees")}
          >
            <FaArrowLeft /> Back to Fees
          </button>
        </div>

        <header className="admin-welcome">
          <div>
            <p className="admin-eyebrow">Financial Accounts</p>
            <h1>Update Fee Record</h1>
            <p>
              Modifying fee ledger entry for <strong>{fee.student_name || `Student #${fee.student_id}`}</strong> (Record #{feeId || "N/A"})
            </p>
          </div>
          <div className="admin-subject-badge" style={{ background: "#e5effa" }}>
            <span className="admin-avatar">
              <FaMoneyBillWave size={18} />
            </span>
            <span>
              Receipt Voucher
              <br />
              <strong>Fee Record #{feeId || "—"}</strong>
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
            <h2>Payment & Adjustment Form</h2>
            <p>Update payment collection date, remaining dues, and remarks.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="amount">
                  Total Assessment Fee (₹) <span className="required-star">*</span>
                </label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="balance_due">
                  Balance Due (₹) <span className="required-star">*</span>
                </label>
                <input
                  id="balance_due"
                  name="balance_due"
                  type="number"
                  min="0"
                  value={form.balance_due}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="payment_date">Payment / Transaction Date</label>
                <input
                  id="payment_date"
                  name="payment_date"
                  type="date"
                  value={form.payment_date}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="payment_method">Payment Mode</label>
                <select
                  id="payment_method"
                  name="payment_method"
                  value={form.payment_method}
                  onChange={handleChange}
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Credit/Debit Card">Credit/Debit Card</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="remarks">Remarks / Description</label>
                <input
                  id="remarks"
                  name="remarks"
                  type="text"
                  placeholder="e.g. Cleared installment via Bank Transfer"
                  value={form.remarks}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/fees")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Updating Fee..." : "Update Fee Record"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
