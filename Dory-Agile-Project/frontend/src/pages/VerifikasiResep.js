import React, { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";
import "./AdminDashboard.css";

const VerifikasiResep = () => {
  const { user } = useOutletContext();
  const [prescriptions, setPrescriptions] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeModal, setActiveModal] = useState(null);
  
  const [selectedMeds, setSelectedMeds] = useState([]);
  const [tempMedId, setTempMedId] = useState("");
  const [tempQty, setTempQty] = useState(1);

  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });

  const fetchPrescriptions = useCallback(async () => {
    if (!user?.branch_id) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/prescriptions/${user.branch_id}`);
      setPrescriptions(res.data);
    } catch (err) {}
  }, [user?.branch_id]);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/products`);
      setProducts(res.data);
    } catch (err) {}
  }, []);

  useEffect(() => {
    fetchPrescriptions();
    fetchProducts();
  }, [fetchPrescriptions, fetchProducts]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenVerify = (prescription) => {
    setActiveModal(prescription);
    setSelectedMeds([]);
    setTempMedId("");
    setTempQty(1);
  };

  const handleAddMed = () => {
    if (!tempMedId || tempQty < 1) return;
    const med = products.find(p => p._id.toString() === tempMedId);
    if (med) {
      setSelectedMeds([...selectedMeds, { medicine_id: med._id, name: med.name, qty: parseInt(tempQty) }]);
      setTempMedId("");
      setTempQty(1);
    }
  };

  const handleRemoveMed = (index) => {
    setSelectedMeds(selectedMeds.filter((_, i) => i !== index));
  };

  const handleSubmitVerification = async () => {
    if (selectedMeds.length === 0) return showToast("Masukkan minimal 1 obat dari resep", "warning");

    try {
      await axios.put(`http://localhost:5000/api/admin/prescriptions/${activeModal.id}/verify`, {
        medicine_details: selectedMeds
      });
      showToast("Resep fisik resmi diubah menjadi digital!", "success");
      setActiveModal(null);
      fetchPrescriptions();
    } catch (err) {
      showToast("Gagal memverifikasi resep", "danger");
    }
  };

  const handleRejectVerification = async () => {
    try {
      await axios.put(`http://localhost:5000/api/admin/prescriptions/${activeModal.id}/reject`);
      showToast("Resep fisik berhasil ditolak.", "success");
      setActiveModal(null);
      fetchPrescriptions();
    } catch (err) {
      showToast("Gagal menolak resep", "danger");
    }
  };

  return (
    <div className="flex-grow-1 p-4 p-md-5 main-content bg-nature" style={{ minHeight: "100vh", overflowY: "auto" }}>
      <h2 className="fw-bold text-dark mb-4">Verifikasi Resep Fisik</h2>
      
      <div className="row g-4">
        {prescriptions.length === 0 ? (
          <div className="col-12 text-center py-5">
            <i className="fa-solid fa-clipboard-check fs-1 text-success opacity-25 mb-3"></i>
            <h5 className="text-secondary">Tidak ada antrean resep yang perlu diverifikasi.</h5>
          </div>
        ) : (
          prescriptions.map((p) => (
            <div className="col-md-6 col-lg-4" key={p.id}>
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white h-100">
                <div className="bg-light p-3 text-center border-bottom" style={{ height: "200px" }}>
                  <img 
                    src={p.image_url.startsWith('http') ? p.image_url : `http://localhost:5000${p.image_url}`} 
                    alt="Resep" 
                    style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain", cursor: "pointer" }} 
                    onClick={() => handleOpenVerify(p)}
                    onError={(e) => { e.target.src = "/source/images/default-med.png"; }}
                  />
                </div>
                <div className="p-3 d-flex flex-column flex-grow-1">
                  <h6 className="fw-bold text-dark mb-1">{p.Patient?.full_name}</h6>
                  <p className="small text-secondary mb-2"><i className="fa-solid fa-location-dot text-danger me-1"></i> {p.provinsi}</p>
                  <p className="small text-secondary bg-light p-2 rounded-3 fst-italic flex-grow-1 mb-3">"{p.catatan || "Tidak ada catatan pasien"}"</p>
                  <button className="btn w-100 text-white fw-bold rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenVerify(p)}>
                    Buat Resep Digital
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {activeModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-0 shadow-lg rounded-4 bg-white" style={{ maxWidth: "800px" }}>
            <div className="modal-header-custom p-4 border-bottom d-flex justify-content-between">
              <h5 className="fw-bold mb-0">Input Resep Digital</h5>
              <button type="button" className="btn-close" onClick={() => setActiveModal(null)}></button>
            </div>
            <div className="row g-0">
              <div className="col-md-5 bg-light p-3 text-center border-end d-flex align-items-center justify-content-center">
                <img 
                  src={activeModal.image_url.startsWith('http') ? activeModal.image_url : `http://localhost:5000${activeModal.image_url}`} 
                  alt="Resep" 
                  style={{ maxHeight: "300px", maxWidth: "100%", objectFit: "contain" }}
                />
              </div>
              <div className="col-md-7 p-4">
                <div className="d-flex gap-2 mb-3">
                  <select className="form-select text-secondary fw-bold" value={tempMedId} onChange={(e) => setTempMedId(e.target.value)}>
                    <option value="">Pilih Obat di Sistem...</option>
                    {products.map(med => <option key={med._id} value={med._id}>{med.name}</option>)}
                  </select>
                  <input type="number" className="form-control text-center" style={{ width: "80px" }} min="1" value={tempQty} onChange={(e) => setTempQty(e.target.value)} />
                  <button className="btn btn-secondary fw-bold px-3" onClick={handleAddMed}>+</button>
                </div>

                <div className="bg-light rounded-3 border p-2" style={{ minHeight: "150px" }}>
                  {selectedMeds.length === 0 ? (
                    <div className="text-center text-muted small mt-4">Belum ada obat ditambahkan.</div>
                  ) : (
                    selectedMeds.map((med, idx) => (
                      <div key={idx} className="d-flex justify-content-between align-items-center bg-white p-2 border rounded-2 mb-2">
                        <span className="small fw-bold text-dark">{med.name} <span className="text-info ms-2">x{med.qty}</span></span>
                        <i className="fa-solid fa-trash text-danger" style={{ cursor: "pointer" }} onClick={() => handleRemoveMed(idx)}></i>
                      </div>
                    ))
                  )}
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button className="btn btn-light fw-bold border rounded-pill" style={{ flex: 1 }} onClick={() => setActiveModal(null)}>Batal</button>
                  <button className="btn btn-danger fw-bold text-white rounded-pill shadow-sm" style={{ flex: 1 }} onClick={handleRejectVerification}>Tolak</button>
                  <button className="btn fw-bold text-white rounded-pill shadow-sm" style={{ flex: 1, backgroundColor: "#0FA39D" }} onClick={handleSubmitVerification}>Setujui</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px", minWidth: "300px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : toastMsg.type === "danger" ? "fa-triangle-exclamation text-danger" : "fa-triangle-exclamation text-warning"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default VerifikasiResep;