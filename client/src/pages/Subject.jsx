import React, { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { MdDeleteForever, MdEdit, MdSearch } from "react-icons/md";
import { IoIosAddCircleOutline } from "react-icons/io";
import { FaBookOpen } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import getRole from "../utils/getRole";
import "../style/student.css";
import "../style/dashboard.css";

export default function Subject() {
  const navigate = useNavigate();
  const role = getRole();
  const [subjects, setSubjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await api.get("/subjects");
        if (Array.isArray(response.data)) {
          setSubjects(response.data);
        }
      } catch (error) {
        console.error("Error fetching subjects", error);
      }
    };
    fetchSubjects();
  }, []);

  const handleDelete = async (subject) => {
    if (window.confirm(`Are you sure you want to delete ${subject.subject_name}?`)) {
      try {
        await api.delete(`/subjects/${subject.subject_id}`);
        setSubjects((current) =>
          current.filter((item) => item.subject_id !== subject.subject_id),
        );
      } catch (error) {
        console.error("Failed to delete subject", error);
        alert("Failed to delete subject from database.");
      }
    }
  };

  const filteredSubjects = useMemo(() => {
    return subjects.filter((subject) => {
      const q = searchQuery.toLowerCase();
      return (
        String(subject.subject_id).includes(q) ||
        (subject.subject_name && subject.subject_name.toLowerCase().includes(q))
      );
    });
  }, [subjects, searchQuery]);

  return (
    <main className="admin-page">
      <header className="admin-welcome">
        <div>
          <p className="admin-eyebrow">Academic Curriculum</p>
          <h1>Subject Management</h1>
          <p>View, search, and manage all academic course subjects.</p>
        </div>
        <div className="admin-subject-badge" style={{ background: "#eef2ff", borderColor: "#e0e7ff", color: "#4f46e5" }}>
          <span className="admin-avatar" style={{ background: "#e0e7ff", color: "#4338ca" }}>
            <FaBookOpen size={20} />
          </span>
          <span>
            Total Subjects
            <br />
            <strong>{subjects.length} Registered</strong>
          </span>
        </div>
      </header>

      <section className="admin-panel">
        <div className="table-controls">
          <div className="search-box">
            <MdSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by ID or Subject Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {role === "admin" && (
            <button
              onClick={() => navigate("/addsubject")}
              className="add-student-btn"
            >
              <IoIosAddCircleOutline size={18} /> Add New Subject
            </button>
          )}
        </div>

        <div className="table-responsive">
          <table className="beautiful-table">
            <thead>
              <tr>
                <th style={{ width: "120px" }}>ID</th>
                <th>Subject Name</th>
                <th className="text-right" style={{ width: "140px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubjects.length > 0 ? (
                filteredSubjects.map((sub) => (
                  <tr key={sub.subject_id}>
                    <td>
                      <span className="id-badge">#{sub.subject_id}</span>
                    </td>
                    <td>
                      <strong>{sub.subject_name}</strong>
                    </td>
                    <td className="actions-cell">
                      {role === "admin" && (
                        <>
                          <button
                            className="action-btn edit"
                            title="Edit Subject"
                            onClick={() => navigate("/editsubject", { state: sub })}
                          >
                            <MdEdit size={16} />
                          </button>
                          <button
                            className="action-btn delete"
                            title="Delete Subject"
                            onClick={() => handleDelete(sub)}
                          >
                            <MdDeleteForever size={18} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="empty-state">
                    No subjects found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
