import React, { useEffect, useState } from "react";
import { FaUser, FaGraduationCap, FaMapMarkerAlt, FaUsers } from "react-icons/fa";
import api from "../api/axios";
import { jwtDecode } from "jwt-decode";
import "./../style/studentProfile.css";

function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const studentId = token ? jwtDecode(token).student_id : 1;

        let res;
        try {
          res = await api.get("/students/me");
        } catch {
          res = await api.get(`/students/profile/${studentId || 1}`);
        }

        const data = Array.isArray(res.data) ? res.data[0] : res.data;
        setProfile(data);
      } catch (err) {
        console.error("Error fetching student profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const s = profile || {};

  const profileData = {
    personal: {
      fullName: s.student_name || "Aarav Sharma",
      dob: s.student_dob ? new Date(s.student_dob).toLocaleDateString() : "12-08-2012",
      gender: s.student_gender || "Male",
      bloodGroup: s.student_blood_group || "B+",
      nationality: s.student_nationality || "Indian",
      religion: s.student_religion || "Hindu",
      category: s.student_category || "General",
      aadhaar: s.student_aadhaar || "**** **** 1234",
      birthPlace: s.student_birth_place || "Delhi",
      motherTongue: s.student_mother_tongue || "Hindi",
      identificationMark: s.student_identification_mark || "Mole on left cheek",
    },
    academic: {
      admissionDate: s.student_admission_date ? new Date(s.student_admission_date).toLocaleDateString() : "01-04-2024",
      admissionNumber: s.admission_number || "2024001",
      classSection: `Class ${s.class_name || "8"} - ${s.class_section || "A"}`,
      rollNumber: s.roll_number || "1",
      house: s.student_house || "Red House",
      stream: s.student_stream || "General",
      previousSchool: s.previous_school || "Kidzee Pre-School",
      medium: s.student_medium || "English",
      board: s.student_board || "CBSE",
      academicYear: s.academic_year || "2026-27",
      status: s.student_status || "Regular",
    },
    contact: {
      studentMobile: s.student_contact || "N/A",
      studentEmail: s.student_email || "aarav.sharma@student.com",
      permanentAddress: s.permanent_address || s.student_address || "123, Rose Villa, Sector 4, Rohini, Delhi - 110085",
      currentAddress: s.current_address || "Same as Permanent",
    },
    family: {
      fatherName: s.father_name || "Rajesh Sharma",
      fatherOccupation: s.father_occupation || "Software Engineer",
      fatherMobile: s.father_phone || "9876543210",
      motherName: s.mother_name || "Neha Sharma",
      motherOccupation: s.mother_occupation || "Teacher",
      motherMobile: s.mother_phone || "9876543211",
      emergencyName: s.emergency_contact_name || "Rajesh Sharma (Father)",
      emergencyContact: s.emergency_contact_phone || "9876543210",
    },
  };

  return (
    <div className="profile-container">
      <div className="profile-page-title">
        <h2>Student Profile</h2>
      </div>
      <div className="profile-header-card">
        <div className="profile-photo">
          <img
            src={s.student_profile_pic || "https://img.magnific.com/premium-photo/cute-indian-little-school-boy-standing-school_130568-376.jpg"}
            alt="Student"
          />
        </div>
        <div className="profile-header-info">
          <h2>{profileData.personal.fullName}</h2>
          <p className="subtitle">
            Class: {profileData.academic.classSection} &nbsp;|&nbsp; Roll No:{" "}
            {profileData.academic.rollNumber} &nbsp;|&nbsp; Adm No:{" "}
            {profileData.academic.admissionNumber}
          </p>
          <span className="status-badge">
            {profileData.academic.status} Student
          </span>
        </div>
      </div>
      <div className="profile-content-grid">
        <div className="profile-card">
          <div className="card-header">
            <FaUser className="card-icon blue-icon" />
            <h3>Personal Details</h3>
          </div>
          <div className="card-body">
            <div className="info-group">
              <label>Full Name</label>
              <p>{profileData.personal.fullName}</p>
            </div>
            <div className="info-group">
              <label>Date of Birth</label>
              <p>{profileData.personal.dob}</p>
            </div>
            <div className="info-group">
              <label>Gender</label>
              <p>{profileData.personal.gender}</p>
            </div>
            <div className="info-group">
              <label>Blood Group</label>
              <p>{profileData.personal.bloodGroup}</p>
            </div>
            <div className="info-group">
              <label>Aadhaar Number</label>
              <p>{profileData.personal.aadhaar}</p>
            </div>
            <div className="info-group">
              <label>Religion & Category</label>
              <p>
                {profileData.personal.religion} / {profileData.personal.category}
              </p>
            </div>
            <div className="info-group">
              <label>Mother Tongue</label>
              <p>{profileData.personal.motherTongue}</p>
            </div>
            <div className="info-group">
              <label>Identification Mark</label>
              <p>{profileData.personal.identificationMark}</p>
            </div>
          </div>
        </div>

        <div className="profile-card">
          <div className="card-header">
            <FaGraduationCap className="card-icon green-icon" />
            <h3>Academic Details</h3>
          </div>
          <div className="card-body">
            <div className="info-group">
              <label>Admission Date</label>
              <p>{profileData.academic.admissionDate}</p>
            </div>
            <div className="info-group">
              <label>Board & Medium</label>
              <p>
                {profileData.academic.board} ({profileData.academic.medium})
              </p>
            </div>
            <div className="info-group">
              <label>Stream</label>
              <p>{profileData.academic.stream}</p>
            </div>
            <div className="info-group">
              <label>House / Club</label>
              <p>{profileData.academic.house}</p>
            </div>
            <div className="info-group">
              <label>Previous School</label>
              <p>{profileData.academic.previousSchool}</p>
            </div>
          </div>
        </div>

        <div className="profile-card">
          <div className="card-header">
            <FaMapMarkerAlt className="card-icon purple-icon" />
            <h3>Contact & Address</h3>
          </div>
          <div className="card-body">
            <div className="info-group full-width">
              <label>Permanent Address</label>
              <p>{profileData.contact.permanentAddress}</p>
            </div>
            <div className="info-group full-width">
              <label>Current Address</label>
              <p>{profileData.contact.currentAddress}</p>
            </div>
            <div className="info-group">
              <label>Student Email</label>
              <p>{profileData.contact.studentEmail}</p>
            </div>
            <div className="info-group">
              <label>Student Mobile</label>
              <p>{profileData.contact.studentMobile}</p>
            </div>
          </div>
        </div>

        <div className="profile-card">
          <div className="card-header">
            <FaUsers className="card-icon orange-icon" />
            <h3>Family & Emergency Details</h3>
          </div>
          <div className="card-body">
            <div className="info-group">
              <label>Father's Name</label>
              <p>
                {profileData.family.fatherName} (
                {profileData.family.fatherOccupation})
              </p>
            </div>
            <div className="info-group">
              <label>Father's Mobile</label>
              <p>{profileData.family.fatherMobile}</p>
            </div>
            <div className="info-group">
              <label>Mother's Name</label>
              <p>
                {profileData.family.motherName} (
                {profileData.family.motherOccupation})
              </p>
            </div>
            <div className="info-group">
              <label>Mother's Mobile</label>
              <p>{profileData.family.motherMobile}</p>
            </div>
            <div className="info-group full-width warning-bg">
              <label>Emergency Contact</label>
              <p>
                {profileData.family.emergencyName} -{" "}
                <strong>{profileData.family.emergencyContact}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;
