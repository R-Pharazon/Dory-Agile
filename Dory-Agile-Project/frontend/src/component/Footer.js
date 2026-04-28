import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = ({ user }) => {
  return (
    <footer className="footer-wrapper pb-1">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 col-md-12 mb-4 pe-lg-4">
            <Link
              className="d-flex align-items-center gap-2 fw-bold fs-3 text-dark text-decoration-none mb-4"
              to="/"
            >
              <i
                className="fa-solid fa-heart-pulse"
                style={{ color: "#0FA39D" }}
              ></i>
              HiDoc
            </Link>

            <div className="d-flex flex-wrap gap-2 mb-3">
              {(!user || user?.role === "patient") && (
                <>
                  <Link
                    to="/chat"
                    className="footer-pill bg-white border rounded-pill px-3 py-2 fw-medium text-dark text-decoration-none d-inline-flex align-items-center gap-2"
                  >
                    <i className="fa-solid fa-comments text-info"></i> Chat
                    Dokter
                  </Link>
                  <Link
                    to="/kategori"
                    className="footer-pill bg-white border rounded-pill px-3 py-2 fw-medium text-dark text-decoration-none d-inline-flex align-items-center gap-2"
                  >
                    <i className="fa-solid fa-basket-shopping text-danger"></i>{" "}
                    Toko Kesehatan
                  </Link>
                  <Link
                    to="/cek-gejala"
                    className="footer-pill bg-white border rounded-pill px-3 py-2 fw-medium text-dark text-decoration-none d-inline-flex align-items-center gap-2"
                  >
                    <i className="fa-solid fa-stethoscope text-success"></i> Cek
                    Gejala
                  </Link>
                </>
              )}

              {user?.role === "doctor" && (
                <>
                  <Link
                    to="/doctor/konsultasi"
                    className="footer-pill bg-white border rounded-pill px-3 py-2 fw-medium text-dark text-decoration-none d-inline-flex align-items-center gap-2"
                  >
                    <i className="fa-solid fa-clipboard-list text-info"></i>{" "}
                    Konsultasi Masuk
                  </Link>
                  <Link
                    to="/doctor/jadwal"
                    className="footer-pill bg-white border rounded-pill px-3 py-2 fw-medium text-dark text-decoration-none d-inline-flex align-items-center gap-2"
                  >
                    <i className="fa-regular fa-calendar-check text-warning"></i>{" "}
                    Jadwal Praktik
                  </Link>
                </>
              )}

              {(user?.role === "branch admin" ||
                user?.role === "super admin") && (
                <Link
                  to="/admin"
                  className="footer-pill bg-white border rounded-pill px-3 py-2 fw-medium text-dark text-decoration-none d-inline-flex align-items-center gap-2"
                >
                  <i className="fa-solid fa-gauge-high text-success"></i>{" "}
                  Kembali ke Dashboard
                </Link>
              )}
            </div>

            {(!user || user?.role === "patient") && (
              <div className="footer-banner rounded-3 p-3 d-flex justify-content-between align-items-center my-4 shadow-sm">
                <div className="footer-banner-text fw-bold lh-sm">
                  Sehat Dari Mana Saja <br />
                  Unduh HiDoc Sekarang!
                </div>
                <i className="fa-solid fa-mobile-screen-button text-info fs-1"></i>
              </div>
            )}

            <div
              className="text-secondary fw-medium d-flex align-items-center gap-2 mb-2 mt-4"
              style={{ fontSize: "14px" }}
            >
              <i className="fa-solid fa-envelope fs-5"></i> help@hidoc.com
            </div>
            <div
              className="text-secondary fw-medium d-flex align-items-center gap-2 mb-2"
              style={{ fontSize: "14px" }}
            >
              <i className="fa-solid fa-phone fs-5"></i> 021-5095-9900
            </div>
          </div>

          <div className="col-lg-2 col-md-4 mb-4">
            <h6 className="footer-heading fw-bold mb-3">
              {user?.role === "patient"
                ? "LAYANAN PASIEN"
                : "BANTUAN & PANDUAN"}
            </h6>

            {user?.role === "patient" ? (
              <>
                <Link
                  to="/chat"
                  className="footer-link text-secondary text-decoration-none d-block mb-2"
                >
                  Buka Fitur Chat
                </Link>
                <Link
                  to="/rekam-medis"
                  className="footer-link text-secondary text-decoration-none d-block mb-2"
                >
                  Rekam Medis
                </Link>
                <Link
                  to="/riwayat-transaksi"
                  className="footer-link text-secondary text-decoration-none d-block mb-2"
                >
                  Riwayat Transaksi
                </Link>
                <Link
                  to="/pusat-bantuan"
                  className="footer-link text-secondary text-decoration-none d-block mb-2"
                >
                  Pusat Bantuan
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/pusat-bantuan"
                  className="footer-link text-secondary text-decoration-none d-block mb-2"
                >
                  Pusat Bantuan
                </Link>
                <Link
                  to="/syarat-ketentuan"
                  className="footer-link text-secondary text-decoration-none d-block mb-2"
                >
                  Syarat & Ketentuan
                </Link>
                <Link
                  to="/privasi"
                  className="footer-link text-secondary text-decoration-none d-block mb-2"
                >
                  Pemberitahuan Privasi
                </Link>
              </>
            )}
          </div>

          <div className="col-lg-3 col-md-4 mb-4">
            <h6 className="footer-heading fw-bold mb-3">HIDOC</h6>
            <Link
              to="/tentang"
              className="footer-link text-secondary text-decoration-none d-block mb-2"
            >
              Tentang Kami
            </Link>
            <Link
              to="/medical-board"
              className="footer-link text-secondary text-decoration-none d-block mb-2"
            >
              Board of Medical Excellence
            </Link>
            <Link
              to="/editorial"
              className="footer-link text-secondary text-decoration-none d-block mb-2"
            >
              HiDoc Editorial Board
            </Link>
            <Link
              to="/kamus"
              className="footer-link text-secondary text-decoration-none d-block mb-2"
            >
              Kamus Kesehatan
            </Link>
          </div>

          <div className="col-lg-3 col-md-4 mb-4">
            <h6 className="footer-heading fw-bold mb-3">KARIR & KOLABORASI</h6>
            <Link
              to="/karir"
              className="footer-link text-secondary text-decoration-none d-block mb-2"
            >
              Karir
            </Link>
            <Link
              to="/business"
              className="footer-link text-secondary text-decoration-none d-block mb-2"
            >
              HiDoc for Business
            </Link>
            <Link
              to="/gabung-dokter"
              className="footer-link text-secondary text-decoration-none d-block mb-2"
            >
              Gabung di Tim Medis Kami
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
