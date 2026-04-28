import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import DoctorSidebar from "../component/DoctorSidebar";
import "../pages/AdminOverview.css"; 

const DoctorWrapper = ({ user }) => {
  if (!user || user.role !== "doctor") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="d-flex admin-layout">
      <DoctorSidebar user={user} />
      <Outlet context={{ user }} />
    </div>
  );
};

export default DoctorWrapper;