import React from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import AdminSidebar from "../component/AdminSidebar";

const AdminWrapper = () => {
  const context = useOutletContext() || {};
  const user = context.user || JSON.parse(localStorage.getItem("userData"));

  return (
    <div className="d-flex admin-layout">
      <AdminSidebar />
      <div className="flex-grow-1 main-content">
        <Outlet context={{ user }} />
      </div>
    </div>
  );
};

export default AdminWrapper;