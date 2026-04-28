import React, { useState, useEffect } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "./Navbar.css";

const Navbar = ({ user }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [hiCoins, setHiCoins] = useState(0);
  const [activeHash, setActiveHash] = useState("");

  useEffect(() => {
    if (user?.role === "patient") {
      const fetchCoins = async () => {
        try {
          const userId = user.id || user._id;
          const res = await axios.get(`http://localhost:5000/api/patients/${userId}`);
          setHiCoins(res.data.hi_coins || 0);
        } catch (err) {}
      };
      fetchCoins();
    }
  }, [user, location]);

  useEffect(() => {
    if (location.pathname !== "/") return;

    const handleScrollSpy = () => {
      const sections = ["tentang", "kontak"];
      let current = "";

      for (let i = 0; i < sections.length; i++) {
        const section = document.getElementById(sections[i]);
        if (section) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= 200) {
            current = sections[i];
          }
        }
      }

      setActiveHash(current ? `#${current}` : "");
    };

    window.addEventListener("scroll", handleScrollSpy);
    handleScrollSpy(); 

    return () => window.removeEventListener("scroll", handleScrollSpy);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("userData");
    navigate("/login");
    window.location.reload();
  };

  const handleScroll = (e, targetId) => {
    if (location.pathname === "/") {
      e.preventDefault();
      if (targetId === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "nav-link px-3 rounded-pill active-link fw-bold"
      : "nav-link px-3 text-secondary custom-link rounded-pill fw-bold";

  const getProfilePicUrl = (picPath) => {
    if (!picPath) return "";
    if (picPath.startsWith("http")) return picPath;
    if (picPath.startsWith("/uploads")) return `http://localhost:5000${picPath}`;
    return `/source/images/${picPath}`;
  };

  const isAuthPage = location.pathname === '/login';
  const isRegisterMode = isAuthPage && location.state?.mode === 'register';
  const isLoginMode = isAuthPage && !isRegisterMode;

  const loginBtnClass = isLoginMode 
    ? "btn btn-register px-4 py-2 fw-bold rounded-3 text-white" 
    : "btn btn-login px-4 py-2 fw-bold rounded-3";

  const registerBtnClass = (isRegisterMode || !isAuthPage) 
    ? "btn btn-register px-4 py-2 fw-bold rounded-3 text-white" 
    : "btn btn-login px-4 py-2 fw-bold rounded-3";

  return (
    <header className="sticky-top bg-white border-bottom shadow-sm">
      <nav className="navbar navbar-expand-lg navbar-light py-3">
        <div className="container">
          <Link
            className="d-flex align-items-center gap-2 fw-bold fs-4 text-dark text-decoration-none"
            to={user?.role === 'doctor' ? "/doctor" : "/"}
          >
            <i className="fa-solid fa-heart-pulse brand-icon"></i>
            HiDoc
          </Link>

          <button
            className="navbar-toggler custom-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#topNavbar"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="topNavbar">
            <ul className="navbar-nav mx-auto mb-3 mb-lg-0 gap-2 mt-3 mt-lg-0 text-center text-lg-start">
              {!user && (
                <>
                  <li className="nav-item">
                    <Link
                      className={`nav-link px-3 rounded-pill fw-bold ${location.pathname === "/" && activeHash === "" ? "active-link" : "text-secondary custom-link"}`}
                      to="/"
                      onClick={(e) => handleScroll(e, "top")}
                    >
                      Beranda
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className={`nav-link px-3 rounded-pill fw-bold ${location.pathname === "/" && activeHash === "#tentang" ? "active-link" : "text-secondary custom-link"}`}
                      to="/#tentang"
                      onClick={(e) => handleScroll(e, "tentang")}
                    >
                      Tentang Kami
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className={`nav-link px-3 rounded-pill fw-bold ${location.pathname === "/" && activeHash === "#kontak" ? "active-link" : "text-secondary custom-link"}`}
                      to="/#kontak"
                      onClick={(e) => handleScroll(e, "kontak")}
                    >
                      Kontak
                    </Link>
                  </li>
                </>
              )}

              {user?.role === "patient" && (
                <>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/">
                      Beranda
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/tanya-dokter">
                      Konsultasi Online
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/kategori">
                      Toko Kesehatan
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={navLinkClass} to="/cek-gejala">
                      Cek Gejala
                    </NavLink>
                  </li>

                  <li className="nav-item dropdown">
                    <button
                      className="nav-link px-3 text-secondary custom-link rounded-pill fw-bold dropdown-toggle border-0 bg-transparent w-100 text-start text-lg-center"
                      data-bs-toggle="dropdown"
                    >
                      Aktivitas Saya
                    </button>
                    <ul className="dropdown-menu shadow-sm border-0 mt-2 rounded-3">
                      <li>
                        <Link className="dropdown-item fw-medium py-2 px-3" to="/bmi">
                          <i className="fa-solid fa-weight-scale fa-fw me-2 text-warning"></i> Kalkulator BMI
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item fw-medium py-2 px-3" to="/pengingat-obat">
                          <i className="fa-solid fa-bell fa-fw me-2 text-danger"></i> Pengingat Obat
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item fw-medium py-2 px-3" to="/rekam-medis">
                          <i className="fa-solid fa-notes-medical fa-fw me-2 text-info"></i> Rekam Medis
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item fw-medium py-2 px-3" to="/riwayat-transaksi">
                          <i className="fa-solid fa-receipt fa-fw me-2 text-secondary"></i> Riwayat Transaksi
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item fw-medium py-2 px-3" to="/tebus-resep">
                          <i className="fa-solid fa-pills fa-fw me-2 text-success"></i> Tebus Resep
                        </Link>
                      </li>
                    </ul>
                  </li>
                </>
              )}
            </ul>

            <div className="d-flex gap-3 justify-content-center align-items-center mt-3 mt-lg-0">
              {user?.role === "patient" && (
                <div className="d-flex align-items-center bg-light px-3 py-2 rounded-pill border">
                  <i className="fa-solid fa-coins text-warning me-2 fs-5"></i>
                  <span className="fw-bold text-dark" style={{ fontSize: "0.9rem" }}>
                    {hiCoins.toLocaleString("id-ID")}
                  </span>
                </div>
              )}

              {user ? (
                <div className="dropdown">
                  <button
                    className="btn btn-login dropdown-toggle fw-bold d-flex align-items-center gap-2"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    {user.profile?.profile_picture ? (
                      <img
                        src={getProfilePicUrl(user.profile.profile_picture)}
                        alt="Profile"
                        className="rounded-circle navbar-profile-img"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "inline-block";
                        }}
                      />
                    ) : (
                      <i className="fa-solid fa-user-circle fs-5"></i>
                    )}
                    <i
                      className="fa-solid fa-user-circle fs-5"
                      style={{ display: "none" }}
                    ></i>
                    <span className="text-truncate" style={{ maxWidth: "120px" }}>
                      {user.profile?.full_name || user.email}
                    </span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 py-2">
                    {(user.role === "patient") && (
                      <>
                        <li>
                          <Link className="dropdown-item fw-bold text-dark py-2 px-3" to="/profile">
                            <i className="fa-solid fa-user-pen fa-fw me-2 text-secondary"></i> Edit Profile
                          </Link>
                        </li>
                        <li><hr className="dropdown-divider" /></li>
                      </>
                    )}
                    {(user.role === "doctor") && (
                      <>
                        <li>
                          <Link className="dropdown-item fw-bold text-dark py-2 px-3" to="/doctor/profile">
                            <i className="fa-solid fa-user-pen fa-fw me-2 text-secondary"></i> Edit Profile
                          </Link>
                        </li>
                        <li><hr className="dropdown-divider" /></li>
                      </>
                    )}
                    <li>
                      <button className="dropdown-item text-danger fw-bold py-2 px-3" onClick={handleLogout}>
                        <i className="fa-solid fa-arrow-right-from-bracket fa-fw me-2"></i> Logout
                      </button>
                    </li>
                  </ul>
                </div>
              ) : (
                <>
                  <Link className={loginBtnClass} to="/login" state={{ mode: "login" }}>
                    Login
                  </Link>
                  <Link className={registerBtnClass} to="/login" state={{ mode: "register" }}>
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;