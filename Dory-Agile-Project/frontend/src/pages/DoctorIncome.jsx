import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";

const DoctorIncome = () => {
  const { user } = useOutletContext();
  const [financeData, setFinanceData] = useState({ totalIncome: 0, totalSessions: 0, history: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFinance = async () => {
      try {
        const userId = user?.id || user?._id;
        if (userId) {
          const res = await axios.get(`http://localhost:5000/api/doctors/${userId}/finance`);
          setFinanceData(res.data);
        }
      } catch (error) {
        console.error("Gagal mengambil data keuangan", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFinance();
  }, [user]);

  if (loading) {
    return <div className="flex-grow-1 p-5 d-flex justify-content-center"><div className="spinner-border text-info"></div></div>;
  }

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ maxHeight: "100vh", overflowY: "auto" }}>
      <div className="mb-4">
        <h2 className="fw-bold text-dark mb-1">Laporan Pendapatan</h2>
        <p className="text-secondary">Pantau riwayat transaksi dan total penghasilan bersih dari sesi konsultasi Anda.</p>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-4 p-4" style={{ background: "linear-gradient(135deg, #0FA39D, #0c8a84)", color: "white" }}>
            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="bg-white bg-opacity-25 p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "60px", height: "60px" }}>
                <i className="fa-solid fa-wallet fs-3"></i>
              </div>
              <div>
                <p className="mb-0 text-white-50 fw-bold">Total Pendapatan Bersih (80%)</p>
                <h3 className="fw-bold mb-0">Rp {financeData.totalIncome.toLocaleString("id-ID")}</h3>
              </div>
            </div>
            <p className="small mb-0 opacity-75"><i className="fa-solid fa-circle-info me-1"></i> Telah dipotong biaya layanan platform (20%).</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex align-items-center gap-3">
              <div className="bg-info bg-opacity-10 text-info p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "60px", height: "60px" }}>
                <i className="fa-solid fa-user-check fs-3"></i>
              </div>
              <div>
                <p className="mb-0 text-secondary fw-bold">Total Sesi Selesai</p>
                <h3 className="fw-bold mb-0 text-dark">{financeData.totalSessions} <span className="fs-6 fw-normal text-secondary">Pasien</span></h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="p-4 border-bottom bg-white d-flex justify-content-between align-items-center">
          <h6 className="mb-0 fw-bold">Riwayat Transaksi Konsultasi</h6>
          <button className="btn btn-sm btn-outline-secondary rounded-pill fw-bold px-3">
            <i className="fa-solid fa-download me-1"></i> Unduh CSV
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="bg-light">
              <tr>
                <th className="ps-4 py-3 text-secondary small">ID Trx</th>
                <th className="text-secondary small">Tanggal Selesai</th>
                <th className="text-secondary small">Nama Pasien</th>
                <th className="text-secondary small">Status</th>
                <th className="text-end pe-4 text-secondary small">Nominal Bersih (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {financeData.history.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4 text-secondary">Belum ada pendapatan.</td></tr>
              ) : (
                financeData.history.map(item => (
                  <tr key={item.id}>
                    <td className="ps-4 fw-bold text-dark small">TRX-CON-{item.id}</td>
                    <td className="text-secondary small">
                      {new Date(item.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="fw-medium text-dark small">{item.Patient?.full_name || "Pasien"}</td>
                    <td><span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 rounded-pill">Selesai</span></td>
                    <td className="text-end pe-4 fw-bold" style={{ color: "#0FA39D" }}>
                      + {Number(item.net_income).toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DoctorIncome;