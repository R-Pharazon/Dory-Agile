import React from "react";
import { NavLink } from "react-router-dom";
import "./AdminSidebar.css";

const DoctorSidebar = ({ user }) => {
  const getProfilePicUrl = (picPath) => {
    if (!picPath) return "/source/images/default-doctor.png";
    if (picPath.startsWith("http")) return picPath;
    if (picPath.startsWith("/uploads")) return `http://localhost:5000${picPath}`;
    return `/source/images/${picPath}`;
  };

  return (
    <div className="admin-sidebar p-4 shadow-sm">
      <div className="text-center mb-5">
        <h4 className="fw-bold" style={{ color: "#0FA39D" }}>
          HiDoc<span className="text-dark">Doctor</span>
        </h4>
        <small className="text-secondary">Medical Service Portal</small>
      </div>

      <nav className="nav flex-column gap-2" style={{ overflowY: "auto", overflowX: "hidden" }}>
        <small
          className="text-muted fw-bold mb-2 mt-2"
          style={{ fontSize: "0.7rem", letterSpacing: "1px" }}
        >
          MAIN MENU
        </small>

        <NavLink
          to="/doctor"
          end
          className={({ isActive }) =>
            `nav-link rounded-pill px-4 py-2 ${isActive ? "active" : ""}`
          }
        >
          <i className="fa-solid fa-chart-pie me-3"></i> Dashboard Overview
        </NavLink>

        <small
          className="text-muted fw-bold mb-2 mt-4"
          style={{ fontSize: "0.7rem", letterSpacing: "1px" }}
        >
          WORKSPACE TEAM
        </small>

        <NavLink
          to="/doctor/status"
          className={({ isActive }) =>
            `nav-link rounded-pill px-4 py-2 ${isActive ? "active" : ""}`
          }
        >
          <i className="fa-solid fa-toggle-on me-3"></i> Status Praktik
        </NavLink>

        <NavLink
          to="/doctor/konsultasi"
          className={({ isActive }) =>
            `nav-link rounded-pill px-4 py-2 ${isActive ? "active" : ""}`
          }
        >
          <i className="fa-solid fa-user-doctor me-3"></i> Konsultasi Masuk
        </NavLink>

        <NavLink
          to="/doctor/medical-record"
          className={({ isActive }) =>
            `nav-link rounded-pill px-4 py-2 ${isActive ? "active" : ""}`
          }
        >
          <i className="fa-solid fa-clipboard-user me-3"></i> SOAP & Resep
        </NavLink>

        <small
          className="text-muted fw-bold mb-2 mt-4"
          style={{ fontSize: "0.7rem", letterSpacing: "1px" }}
        >
          FINANCE & REPORT
        </small>

        <NavLink
          to="/doctor/pendapatan"
          className={({ isActive }) =>
            `nav-link rounded-pill px-4 py-2 ${isActive ? "active" : ""}`
          }
        >
          <i className="fa-solid fa-chart-line me-3"></i> Laporan Pendapatan
        </NavLink>

        <NavLink
          to="/doctor/tarik-dana"
          className={({ isActive }) =>
            `nav-link rounded-pill px-4 py-2 ${isActive ? "active" : ""}`
          }
        >
          <i className="fa-solid fa-wallet me-3"></i> Tarik Dana
        </NavLink>
      </nav>

      <div className="mt-auto pt-4 pb-2 text-center">
        <div className="p-3 rounded-4 bg-light border">
          <img
            src={getProfilePicUrl(user?.profile?.profile_picture)}
            alt="Doctor Profile"
            className="rounded-circle mb-2 shadow-sm object-fit-cover"
            style={{ width: "50px", height: "50px", border: "2px solid #0FA39D" }}
          />
          <h6 className="fw-bold mb-0 small text-truncate px-2">{user?.profile?.full_name || "Dokter"}</h6>
        </div>
      </div>
    </div>
  );
};

export default DoctorSidebar;