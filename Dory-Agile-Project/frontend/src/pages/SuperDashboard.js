import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminOverview.css";
import "./AdminDashboard.css";

const SuperDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/superadmin/dashboard-stats");
        setData(res.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching stats:", err);
        setError("Gagal mengambil data dari server. Pastikan backend jalan.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="flex-grow-1 p-5 text-center">
      <div className="spinner-border text-primary mb-3"></div>
      <p className="text-secondary fw-bold">Menghubungkan ke Pusat Data...</p>
    </div>
  );

  if (error) return (
    <div className="flex-grow-1 p-5 text-center text-danger">
      <i className="fa-solid fa-triangle-exclamation fs-1 mb-3"></i>
      <p className="fw-bold">{error}</p>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>Coba Lagi</button>
    </div>
  );

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature">
      <div className="mb-4">
        <h2 className="fw-bold text-dark">Statistik Ekosistem HiDoc</h2>
        <p className="text-secondary">Ringkasan aktivitas dan finansial platform secara nasional hari ini.</p>
      </div>

      <div className="row mb-4">
        <div className="col-12">
          <div 
            className="card border-0 shadow-sm rounded-4 p-4 p-md-5 text-white" 
            style={{ background: "linear-gradient(135deg, #0FA39D, #08706b)" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <small className="fw-bold text-uppercase opacity-75 letter-spacing-1">Total Pendapatan Platform (GMV)</small>
                <h1 className="fw-bold mb-0 mt-2 display-5">Rp {data.stats.totalRevenue?.toLocaleString('id-ID')}</h1>
              </div>
              <div className="d-none d-md-block opacity-25">
                <i className="fa-solid fa-chart-line" style={{ fontSize: "5rem" }}></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 border-start border-primary border-5">
            <small className="text-secondary fw-bold text-uppercase">Total Dokter</small>
            <div className="d-flex align-items-center mt-2">
              <h2 className="fw-bold mb-0 me-3">{data.stats.totalDoctor}</h2>
              <i className="fa-solid fa-user-md fs-3 text-primary opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 border-start border-success border-5">
            <small className="text-secondary fw-bold text-uppercase">Total Pasien</small>
            <div className="d-flex align-items-center mt-2">
              <h2 className="fw-bold mb-0 me-3">{data.stats.totalPatient}</h2>
              <i className="fa-solid fa-hospital-user fs-3 text-success opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100 border-start border-info border-5">
            <small className="text-secondary fw-bold text-uppercase">Cabang Aktif</small>
            <div className="d-flex align-items-center mt-2">
              <h2 className="fw-bold mb-0 me-3">{data.stats.totalBranch}</h2>
              <i className="fa-solid fa-map-location-dot fs-3 text-info opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-warning h-100 border-0 text-dark">
            <small className="fw-bold text-uppercase opacity-75">Perlu Verifikasi</small>
            <div className="d-flex align-items-center mt-2">
              <h2 className="fw-bold mb-0 me-3">{data.stats.pendingDoc}</h2>
              <i className="fa-solid fa-clock-rotate-left fs-3 opacity-50"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
            <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">Antrean Verifikasi Terbaru</h5>
              <button className="btn btn-sm btn-outline-primary rounded-pill px-3" onClick={() => navigate('/admin/verifikasi-dokter')}>Lihat Semua</button>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4">Nama Dokter</th>
                    <th>Spesialisasi</th>
                    <th className="text-end pe-4">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentDoctors && data.recentDoctors.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="text-center py-4 text-secondary">Semua dokter sudah diverifikasi.</td>
                    </tr>
                  ) : (
                    data.recentDoctors.map(doc => (
                      <tr key={doc.id}>
                        <td className="ps-4 fw-bold">{doc.full_name}</td>
                        <td><span className="badge bg-light text-dark border">{doc.Specialization?.name}</span></td>
                        <td className="text-end pe-4">
                          <button className="btn btn-sm btn-primary rounded-pill" onClick={() => navigate('/admin/verifikasi-dokter')}>Review</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100">
            <h5 className="fw-bold mb-4">Akses Cepat</h5>
            <div className="d-grid gap-3">
              <button className="btn btn-light border text-start p-3 rounded-3" onClick={() => navigate('/admin/master-product')}>
                <i className="fa-solid fa-pills text-primary me-3"></i> Kelola Katalog Obat
              </button>
              <button className="btn btn-light border text-start p-3 rounded-3" onClick={() => navigate('/admin/manage-branch')}>
                <i className="fa-solid fa-user-gear text-success me-3"></i> Atur Admin Cabang
              </button>
              <button className="btn btn-light border text-start p-3 rounded-3" onClick={() => navigate('/admin/master-category')}>
                <i className="fa-solid fa-tags text-warning me-3"></i> Update Kategori
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperDashboard;