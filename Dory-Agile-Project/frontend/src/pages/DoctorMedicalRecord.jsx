import React, { useState, useEffect } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";

const DoctorMedicalRecord = () => {
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [consultations, setConsultations] = useState([]);
  
  const [selectedConsultation, setSelectedConsultation] = useState("");
  
  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  
  const [prescribedMedicines, setPrescribedMedicines] = useState([]);
  const [currentMedId, setCurrentMedId] = useState("");
  const [currentQty, setCurrentQty] = useState(1);
  const [currentNotes, setCurrentNotes] = useState("");

  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const medRes = await axios.get("http://localhost:5000/api/doctor-actions/medicines");
        setMedicines(medRes.data);

        const dummyConsultations = [
          { id: 31, patient_name: "Budi Tabuti", status: "ongoing", time: "11:10 WIB" },
          { id: 32, patient_name: "Felix Valentino", status: "ongoing", time: "11:15 WIB" },
          { id: 33, patient_name: "Jassemine Tanziro", status: "waiting_notes", time: "Selesai Chat" }
        ];
        setConsultations(dummyConsultations);
      } catch (err) {}
    };
    fetchData();
  }, []);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleAddMedicine = () => {
    if (!currentMedId || currentQty < 1 || !currentNotes) {
      showToast("Pilih obat, isi jumlah, dan aturan pakai!", "danger");
      return;
    }

    const selectedMed = medicines.find(m => m.id === Number(currentMedId));
    if (!selectedMed) return;

    const newMed = {
      medicine_id: selectedMed.id,
      name: selectedMed.name,
      qty: Number(currentQty),
      notes: currentNotes
    };

    setPrescribedMedicines([...prescribedMedicines, newMed]);
    setCurrentMedId("");
    setCurrentQty(1);
    setCurrentNotes("");
  };

  const handleRemoveMedicine = (indexToRemove) => {
    setPrescribedMedicines(prescribedMedicines.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async () => {
    if (!selectedConsultation) {
      showToast("Silakan pilih pasien/sesi konsultasi terlebih dahulu.", "danger");
      return;
    }
    
    if (!subjective.trim() || !objective.trim() || !assessment.trim() || !plan.trim()) {
      showToast("Semua kolom catatan medis (Subjektif, Objektif, Assessment, Plan) wajib diisi.", "danger");
      return;
    }

    const finalSoapNotes = `S: ${subjective}\nO: ${objective}\nA: ${assessment}\nP: ${plan}`;

    setLoadingSubmit(true);
    try {
      const payload = {
        consultationId: Number(selectedConsultation),
        soapNotes: finalSoapNotes,
        prescribedMedicines: prescribedMedicines
      };

      await axios.post("http://localhost:5000/api/doctor-actions/submit-record", payload);
      
      showToast("Rekam medis dan resep berhasil dikirim!", "success");
      
      setTimeout(() => {
        setSelectedConsultation("");
        setSubjective("");
        setObjective("");
        setAssessment("");
        setPlan("");
        setPrescribedMedicines([]);
        navigate("/doctor");
      }, 2000);

    } catch (error) {
      showToast("Gagal menyimpan rekam medis. Coba lagi.", "danger");
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ maxHeight: "100vh", overflowY: "auto" }}>
      <div className="mb-4">
        <h2 className="fw-bold text-dark mb-1">Input Rekam Medis (SOAP)</h2>
        <p className="text-secondary">Selesaikan sesi konsultasi dengan mengisi diagnosa dan resep elektronik.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <h6 className="fw-bold mb-3 border-bottom pb-2">1. Pilih Sesi Konsultasi Pasien</h6>
            <select 
              className="form-select bg-light border-0 mb-3"
              value={selectedConsultation}
              onChange={(e) => setSelectedConsultation(e.target.value)}
            >
              <option value="">-- Pilih Pasien Menunggu Catatan --</option>
              {consultations.map(c => (
                <option key={c.id} value={c.id}>
                  ID: {c.id} - {c.patient_name} ({c.status === 'ongoing' ? 'Sedang Chat' : 'Menunggu Resep'})
                </option>
              ))}
            </select>

            <h6 className="fw-bold mb-3 border-bottom pb-2 mt-4">2. Catatan Medis (SOAP)</h6>
            
            <div className="mb-3">
              <label className="fw-bold small text-secondary mb-1">Subjektif (S)</label>
              <textarea 
                className="form-control bg-light border-0" 
                rows="2" 
                placeholder="Keluhan utama yang dirasakan pasien..."
                value={subjective}
                onChange={(e) => setSubjective(e.target.value)}
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="fw-bold small text-secondary mb-1">Objektif (O)</label>
              <textarea 
                className="form-control bg-light border-0" 
                rows="2" 
                placeholder="Hasil pengamatan dokter / tanda vital..."
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="fw-bold small text-secondary mb-1">Assessment / Diagnosa (A)</label>
              <textarea 
                className="form-control bg-light border-0" 
                rows="2" 
                placeholder="Diagnosis penyakit berdasarkan keluhan dan gejala..."
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="fw-bold small text-secondary mb-1">Plan / Tindakan (P)</label>
              <textarea 
                className="form-control bg-light border-0" 
                rows="2" 
                placeholder="Rencana tindakan, edukasi, atau terapi yang diberikan..."
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
              ></textarea>
            </div>
            
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top" style={{ top: "20px", zIndex: "1" }}>
            <h6 className="fw-bold mb-3 border-bottom pb-2">3. Buat Resep Obat (Opsional)</h6>
            
            <div className="bg-light p-3 rounded-3 mb-4 border">
              <div className="mb-2">
                <label className="small fw-bold text-secondary mb-1">Pilih Obat dari Apotek</label>
                <select 
                  className="form-select form-select-sm border-0 shadow-sm"
                  value={currentMedId}
                  onChange={(e) => setCurrentMedId(e.target.value)}
                >
                  <option value="">-- Ketik / Pilih Obat --</option>
                  {medicines.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.medical_class.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>
              <div className="row g-2 mb-3">
                <div className="col-4">
                  <label className="small fw-bold text-secondary mb-1">Jumlah</label>
                  <input 
                    type="number" 
                    className="form-control form-control-sm border-0 shadow-sm" 
                    min="1"
                    value={currentQty}
                    onChange={(e) => setCurrentQty(e.target.value)}
                  />
                </div>
                <div className="col-8">
                  <label className="small fw-bold text-secondary mb-1">Aturan Pakai</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm border-0 shadow-sm" 
                    placeholder="Cth: 3x sehari 1 tablet sesudah makan"
                    value={currentNotes}
                    onChange={(e) => setCurrentNotes(e.target.value)}
                  />
                </div>
              </div>
              <button 
                className="btn btn-sm btn-outline-info w-100 fw-bold rounded-pill"
                onClick={handleAddMedicine}
              >
                <i className="fa-solid fa-plus me-1"></i> Tambahkan ke Resep
              </button>
            </div>

            <h6 className="fw-bold small text-dark mb-2">Daftar Obat Diresepkan:</h6>
            <div className="d-flex flex-column gap-2 mb-4" style={{ minHeight: "100px", maxHeight: "250px", overflowY: "auto" }}>
              {prescribedMedicines.length === 0 ? (
                <div className="text-center py-3 text-secondary small fst-italic border rounded-3 bg-light">
                  Belum ada obat ditambahkan
                </div>
              ) : (
                prescribedMedicines.map((med, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center p-2 border rounded-3 bg-white shadow-sm">
                    <div className="min-w-0 flex-grow-1 pe-2">
                      <div className="fw-bold text-dark small text-truncate">{med.name}</div>
                      <div className="text-secondary" style={{ fontSize: "0.7rem" }}>
                        Jml: {med.qty} | {med.notes}
                      </div>
                    </div>
                    <button 
                      className="btn btn-sm text-danger p-1 shadow-none"
                      onClick={() => handleRemoveMedicine(index)}
                    >
                      <i className="fa-solid fa-circle-xmark fs-5"></i>
                    </button>
                  </div>
                ))
              )}
            </div>

            <button 
              className="btn w-100 py-3 fw-bold text-white shadow-sm rounded-pill mt-auto"
              style={{ backgroundColor: "#0FA39D" }}
              onClick={handleSubmit}
              disabled={loadingSubmit}
            >
              {loadingSubmit ? (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              ) : (
                <i className="fa-solid fa-paper-plane me-2"></i>
              )}
              Simpan & Kirim Resep
            </button>
          </div>
        </div>
      </div>

      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center animate__animated animate__fadeInDown`} style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 9999, borderRadius: "12px", minWidth: "300px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default DoctorMedicalRecord;