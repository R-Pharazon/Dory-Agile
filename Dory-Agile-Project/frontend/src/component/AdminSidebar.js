import React from "react";
import { NavLink, useOutletContext } from "react-router-dom";
import "./AdminSidebar.css";

const AdminSidebar = () => {
  const { user } = useOutletContext();
  const isSuperAdmin = user?.role === 'super admin';

  return (
    <div className="admin-sidebar p-4 shadow-sm">
      <div className="text-center mb-5">
        <h4 className="fw-bold" style={{ color: "#0FA39D" }}>
          HiDoc<span className="text-dark">{isSuperAdmin ? "HQ" : "Admin"}</span>
        </h4>
        <small className="text-secondary">
          {isSuperAdmin ? "Super Admin Portal" : "Branch Operation Portal"}
        </small>
      </div>

      <nav className="nav flex-column gap-3">
        <NavLink to="/admin" end className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
          <i className="fa-solid fa-house-chimney me-3"></i> Dashboard
        </NavLink>

        {isSuperAdmin ? (
          <>
            <NavLink to="/admin/verifikasi-dokter" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-user-doctor me-3"></i> Verifikasi Dokter
            </NavLink>
            <NavLink to="/admin/manage-branch" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-users-gear me-3"></i> Akun Admin Cabang
            </NavLink>
            <NavLink to="/admin/master-category" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-tags me-3"></i> Master Kategori
            </NavLink>
            <NavLink to="/admin/master-product" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-pills me-3"></i> Master Produk
            </NavLink>
            <NavLink to="/admin/master-withdrawal" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-pills me-3"></i> Master Withdrawal
            </NavLink>
            
            <NavLink to="/admin/master-branch" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-store me-3"></i> Master Cabang
            </NavLink>
            <NavLink to="/admin/master-hospital" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-hospital me-3"></i> Master Rumah Sakit
            </NavLink>
            <NavLink to="/admin/master-specialization" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-stethoscope me-3"></i> Master Spesialisasi
            </NavLink>
            <NavLink to="/admin/master-symptom" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-head-side-cough me-3"></i> Master Gejala
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/admin/stock" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-boxes-stacked me-3"></i> Manajemen Stok
            </NavLink>
            <NavLink to="/admin/orders" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-truck-fast me-3"></i> Status Logistik
            </NavLink>
            <NavLink to="/admin/verifikasi" className={({ isActive }) => `nav-link rounded-pill px-4 ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-file-prescription me-3"></i> Verifikasi Resep
            </NavLink>
          </>
        )}
      </nav>

      <div className="mt-auto p-3 rounded-4 bg-light text-center border">
        <small className="d-block text-secondary mb-2">Login Sebagai:</small>
        <h6 className="fw-bold mb-0 text-truncate text-capitalize">{user?.role}</h6>
      </div>
    </div>
  );
};

export default AdminSidebar;