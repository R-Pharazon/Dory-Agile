import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const Home = () => {
  return (
    <main>
      <section className="banner-section d-flex align-items-center overflow-hidden">
        <div className="container">
          <div className="row align-items-center min-vh-75 py-5">
            <div className="col-lg-6 mb-5 mb-lg-0 z-2 position-relative">
              <h2 className="brand-text fw-bold fst-italic mb-3">HiDoc</h2>
              <h1 className="banner-title fw-bold mb-4">
                Big Solution <br />
                for Your Health.
              </h1>
              <p className="banner-description text-secondary fs-5 mb-5 lh-lg">
                Akses Layanan Kesehatan Terpercaya | Konsultasi & Layanan Medis
                Mudah
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link
                  to="/tanya-dokter"
                  className="btn btn-hidoc-primary px-4 py-2 fw-bold rounded-pill shadow-sm"
                >
                  Cari Dokter
                </Link>
                <Link
                  to="/kategori"
                  className="btn btn-hidoc-outline px-4 py-2 fw-bold rounded-pill bg-white shadow-sm"
                >
                  Beli Obat
                </Link>
              </div>
            </div>
            <div className="col-lg-6 text-end p-0">
              <img
                src="/source/images/banner.png"
                alt="Dokter HiDoc"
                className="banner-banner-img"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="services-section py-5 bg-white">
        <div className="container py-4 text-center">
          <h3 className="fw-bold text-dark mb-5">Kategori Layanan</h3>
          <div className="row justify-content-center g-4">
            <div className="col-md-4 col-sm-6">
              <Link
                to="/tanya-dokter"
                className="text-decoration-none text-dark d-block service-card p-4 rounded-4"
              >
                <div className="service-icon-wrapper mb-3 mx-auto">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/3486/3486218.png"
                    alt="Konsultasi Online"
                    width="80"
                  />
                </div>
                <h5 className="fw-bold mb-0">Konsultasi Online</h5>
              </Link>
            </div>
            <div className="col-md-4 col-sm-6">
              <Link
                to="/kategori"
                className="text-decoration-none text-dark d-block service-card p-4 rounded-4"
              >
                <div className="service-icon-wrapper mb-3 mx-auto">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/4320/4320337.png"
                    alt="Toko Kesehatan"
                    width="80"
                  />
                </div>
                <h5 className="fw-bold mb-0">Toko Kesehatan</h5>
              </Link>
            </div>
            <div className="col-md-4 col-sm-6">
              <Link
                to="/tebus-resep"
                className="text-decoration-none text-dark d-block service-card p-4 rounded-4"
              >
                <div className="service-icon-wrapper mb-3 mx-auto">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/2966/2966327.png"
                    alt="Tebus Resep"
                    width="80"
                  />
                </div>
                <h5 className="fw-bold mb-0">Tebus Resep</h5>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5" style={{ backgroundColor: "#f8fdfd" }}>
        <div className="container py-4 text-center">
          <div className="mb-5">
            <h3 className="fw-bold text-dark mb-2">Fitur Smart Health</h3>
            <p className="text-secondary">
              Analisis kesehatan otomatis untuk panduan medis Anda.
            </p>
          </div>

          <div className="row justify-content-center g-4">
            <div className="col-md-4 col-sm-6">
              <Link
                to="/bmi"
                className="text-decoration-none text-dark d-block service-card p-4 rounded-4 bg-white border"
              >
                <div className="service-icon-wrapper mb-3 mx-auto">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/3373/3373122.png"
                    alt="Kalkulator BMI"
                    width="70"
                  />
                </div>
                <h5 className="fw-bold mb-2">Kalkulator BMI</h5>
                <p className="text-muted small mb-0">
                  Cek status berat badan idealmu
                </p>
              </Link>
            </div>

            <div className="col-md-4 col-sm-6">
              <Link
                to="/cek-gejala"
                className="text-decoration-none text-dark d-block service-card p-4 rounded-4 bg-white border"
              >
                <div className="service-icon-wrapper mb-3 mx-auto">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/4320/4320350.png"
                    alt="Symptom Checker"
                    width="70"
                  />
                </div>
                <h5 className="fw-bold mb-2">Symptom Checker</h5>
                <p className="text-muted small mb-0">
                  Rekomendasi spesialis otomatis
                </p>
              </Link>
            </div>

            <div className="col-md-4 col-sm-6">
              <Link
                to="/pengingat-obat"
                className="text-decoration-none text-dark d-block service-card p-4 rounded-4 bg-white border"
              >
                <div className="service-icon-wrapper mb-3 mx-auto">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/1055/1055673.png"
                    alt="Pengingat Obat"
                    width="70"
                  />
                </div>
                <h5 className="fw-bold mb-2">Pengingat Obat</h5>
                <p className="text-muted small mb-0">
                  Jadwal minum obat tepat waktu
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
