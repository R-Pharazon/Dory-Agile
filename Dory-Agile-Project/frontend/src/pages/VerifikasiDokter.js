import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./AdminOverview.css";
import "./AdminDashboard.css";

const VerifikasiDokter = () => {
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [targetHospitalId, setTargetHospitalId] = useState("");
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });

  const fetchData = useCallback(async () => {
    try {
      const [docRes, hospRes] = await Promise.all([
        axios.get("http://localhost:5000/api/superadmin/doctors/pending"),
        axios.get("http://localhost:5000/api/superadmin/hospitals")
      ]);
      setPendingDoctors(docRes.data);
      setHospitals(hospRes.data);
    } catch (err) {
      showToast("Gagal mengambil data dari server", "danger");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleReview = (doc) => {
    setSelectedDoc(doc);
    setTargetHospitalId("");
  };

  const handleAction = async (action) => {
    if (action === 'approve' && !targetHospitalId) {
      return showToast("Pilih rumah sakit penempatan terlebih dahulu", "warning");
    }

    try {
      await axios.put(`http://localhost:5000/api/superadmin/doctors/verify/${selectedDoc.id}`, {
        action,
        hospital_id: targetHospitalId
      });
      
      showToast(action === 'approve' ? "Dokter berhasil diaktifkan!" : "Pendaftaran dokter ditolak.", "success");
      setSelectedDoc(null);
      fetchData();
    } catch (err) {
      showToast("Gagal memproses verifikasi", "danger");
    }
  };

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature">
      <div className="mb-4">
        <h2 className="fw-bold text-dark">Verifikasi Akun Dokter</h2>
        <p className="text-secondary">Tinjau berkas STR dan tentukan penempatan rumah sakit rujukan.</p>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover mb-0 admin-table">
            <thead>
              <tr>
                <th className="ps-4">ID</th>
                <th>Nama Dokter</th>
                <th>Spesialisasi</th>
                <th>No. STR</th>
                <th>Email</th>
                <th className="text-end pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pendingDoctors.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-secondary">
                    <i className="fa-solid fa-user-check fs-1 opacity-25 mb-3 d-block"></i>
                    Belum ada antrean verifikasi dokter baru.
                  </td>
                </tr>
              ) : (
                pendingDoctors.map((doc) => (
                  <tr key={doc.id}>
                    <td className="ps-4 text-secondary small">#{doc.id}</td>
                    <td className="fw-bold">{doc.full_name}</td>
                    <td><span className="badge bg-light text-dark border">{doc.Specialization?.name}</span></td>
                    <td className="text-secondary">{doc.str_number}</td>
                    <td className="small">{doc.User?.email}</td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold" onClick={() => handleReview(doc)}>
                        Review Berkas
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDoc && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-0 shadow-lg rounded-4 bg-white" style={{ maxWidth: "900px" }}>
            <div className="modal-header-custom p-4 border-bottom d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">Tinjau Pendaftaran: {selectedDoc.full_name}</h5>
              <button type="button" className="btn-close" onClick={() => setSelectedDoc(null)}></button>
            </div>
            
            <div className="row g-0">
              <div className="col-md-6 bg-dark d-flex align-items-center justify-content-center p-2" style={{ minHeight: "400px" }}>
                <img 
                  src={`http://localhost:5000${selectedDoc.str_file_url}`} 
                  alt="Berkas STR" 
                  className="img-fluid rounded-3 shadow"
                  style={{ maxHeight: "100%", objectFit: "contain" }}
                  onError={(e) => { e.target.src = "https://via.placeholder.com/400x600?text=Berkas+Tidak+Ditemukan"; }}
                />
              </div>
              
              <div className="col-md-6 p-4 d-flex flex-column">
                <div className="mb-4">
                  <label className="small fw-bold text-secondary text-uppercase mb-1 d-block">Data Dokter</label>
                  <h5 className="fw-bold text-dark mb-0">{selectedDoc.full_name}</h5>
                  <p className="text-info fw-bold mb-2">{selectedDoc.Specialization?.name}</p>
                  <div className="p-2 bg-light rounded-3 border mb-3">
                    <small className="d-block text-secondary">Nomor STR:</small>
                    <code className="fs-6 fw-bold text-dark">{selectedDoc.str_number}</code>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="small fw-bold text-secondary text-uppercase mb-1 d-block">Penempatan Rumah Sakit</label>
                  <p className="small text-muted mb-2">
                    Dokter mengusulkan: <strong className="text-dark">{selectedDoc.requested_hospital || "Tidak ada usulan"}</strong>
                  </p>
                  <select 
                    className="form-select border-2" 
                    value={targetHospitalId} 
                    onChange={(e) => setTargetHospitalId(e.target.value)}
                  >
                    <option value="">-- Pilih RS Resmi (Database) --</option>
                    {hospitals.map(h => (
                      <option key={h.id} value={h.id}>{h.name} ({h.city})</option>
                    ))}
                  </select>
                  <small className="text-secondary mt-1 d-block">Pilih rumah sakit rujukan utama untuk dokter ini.</small>
                </div>

                <div className="mt-auto d-flex gap-2 pt-3 border-top">
                  <button className="btn btn-danger fw-bold rounded-pill px-4" onClick={() => handleAction('reject')}>
                    Tolak Pendaftaran
                  </button>
                  <button className="btn btn-success fw-bold rounded-pill px-4 flex-grow-1" onClick={() => handleAction('approve')}>
                    Setujui & Aktifkan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px", minWidth: "300px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default VerifikasiDokter;