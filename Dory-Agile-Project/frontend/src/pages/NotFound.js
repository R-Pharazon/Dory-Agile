import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div
      className="container d-flex flex-column align-items-center justify-content-center text-center py-5"
      style={{ minHeight: "91vh" }}
    >
      <div className="mb-4 position-relative">
        <i
          className="fa-solid fa-triangle-exclamation"
          style={{ fontSize: "6rem", color: "#0FA39D", opacity: "0.2" }}
        ></i>
        <i
          className="fa-solid fa-stethoscope position-absolute top-50 start-50 translate-middle"
          style={{ fontSize: "3rem", color: "#0FA39D" }}
        ></i>
      </div>

      <h1 className="display-1 fw-bold text-dark mb-2">404</h1>
      <h3 className="fw-bold mb-3">Waduh, Halaman Tidak Ditemukan!</h3>
      <p
        className="text-secondary mb-5 w-75 mx-auto"
        style={{ fontSize: "1.1rem" }}
      >
        Maaf, mungkin kamu dyslexic. Soalnya halaman ini ga ada cok. Atau kalo
        ga ya berarti halaman ini belum siap dikerjain ama tim Anggaran MBG ini
        yang anggarannya seperti UMR Joga
      </p>

      <Link
        to="/"
        className="btn px-4 py-3 fw-bold rounded-pill text-white shadow-sm"
        style={{ backgroundColor: "#0FA39D", transition: "all 0.3s ease" }}
      >
        <i className="fa-solid fa-house-medical me-2"></i> Kembali ke Beranda
      </Link>
    </div>
  );
};

export default NotFound;
