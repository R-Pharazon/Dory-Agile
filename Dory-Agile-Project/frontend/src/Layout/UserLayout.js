import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";

const UserLayout = ({ user }) => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar user={user} />
      <main className="flex-grow-1">
        <Outlet context={{ user }}/>
      </main>
      <Footer user={user} />
    </div>
  );
};

export default UserLayout;