import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import ConfirmModal from '../component/ConfirmModal';
import "./AdminOverview.css";
import "./AdminDashboard.css";

const bodyParts = [
  "Kepala", "Leher", "Mata", "Telinga", "Hidung", "Tenggorokan", 
  "Dada", "Perut", "Kulit", "Otot & Sendi", "Saraf", "Saluran Kemih", 
  "Reproduksi Pria", "Reproduksi Wanita", "Mental & Emosi", 
  "Anak & Bayi", "Gigi & Mulut", "Seluruh Tubuh"
];

const MasterSymptom = () => {
  const [symptoms, setSymptoms] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [activeModal, setActiveModal] = useState(null);
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, id: null });

  const [formData, setFormData] = useState({
    body_part: "",
    symptom_name: "",
    mappings: []
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [symRes, specRes] = await Promise.all([
        axios.get("http://localhost:5000/api/symptoms/master"),
        axios.get("http://localhost:5000/api/specializations")
      ]);
      setSymptoms(symRes.data);
      setSpecializations(specRes.data);
    } catch (err) {
      showToast("Gagal memuat data", "danger");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, itemsPerPage]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (type, data = null) => {
    if (type === "edit") {
      const mappings = data.related_specializations.map(spec => ({
        specialization_id: spec.id,
        weight: spec.SymptomSpecializationMapping ? spec.SymptomSpecializationMapping.relevance_weight : (spec.SymptomSpecialization ? spec.SymptomSpecialization.relevance_weight : 1)
      }));
      setFormData({
        id: data.id,
        body_part: data.body_part,
        symptom_name: data.symptom_name,
        mappings: mappings.length > 0 ? mappings : [{ specialization_id: "", weight: 1 }]
      });
    } else {
      setFormData({ body_part: "Seluruh Tubuh", symptom_name: "", mappings: [{ specialization_id: "", weight: 1 }] });
    }
    setActiveModal(type);
  };

  const handleAddMapping = () => {
    setFormData({ ...formData, mappings: [...formData.mappings, { specialization_id: "", weight: 1 }] });
  };

  const handleRemoveMapping = (index) => {
    const newMappings = formData.mappings.filter((_, i) => i !== index);
    setFormData({ ...formData, mappings: newMappings });
  };

  const handleMappingChange = (index, field, value) => {
    const newMappings = [...formData.mappings];
    newMappings[index][field] = value;
    setFormData({ ...formData, mappings: newMappings });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validMappings = formData.mappings.filter(m => m.specialization_id !== "");
    
    try {
      const payload = {
        body_part: formData.body_part,
        symptom_name: formData.symptom_name,
        mappings: validMappings
      };

      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/symptoms", payload);
        showToast("Gejala berhasil ditambahkan!");
      } else {
        await axios.put(`http://localhost:5000/api/symptoms/${formData.id}`, payload);
        showToast("Gejala berhasil diperbarui!");
      }
      setActiveModal(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Terjadi kesalahan", "danger");
    }
  };

  const executeDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/symptoms/${confirmDialog.id}`);
      showToast("Gejala berhasil dihapus!", "success");
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal menghapus", "danger");
    } finally {
      setConfirmDialog({ show: false, id: null });
    }
  };

  const filteredSymptoms = symptoms.filter(s => 
    s.symptom_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.body_part.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const indexOfLastItem = itemsPerPage === "all" ? filteredSymptoms.length : currentPage * itemsPerPage;
  const indexOfFirstItem = itemsPerPage === "all" ? 0 : indexOfLastItem - itemsPerPage;
  const currentItems = filteredSymptoms.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = itemsPerPage === "all" ? 1 : Math.ceil(filteredSymptoms.length / itemsPerPage);

  const renderPageNumbers = () => {
    const pages = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
      pages.push(<button key="1" className="btn btn-sm btn-light border mx-1" onClick={() => setCurrentPage(1)}>1</button>);
      if (startPage > 2) pages.push(<span key="dots1" className="mx-1 text-secondary">...</span>);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button 
          key={i} 
          className={`btn btn-sm mx-1 ${currentPage === i ? "text-white fw-bold shadow-sm" : "btn-light border"}`}
          style={{ backgroundColor: currentPage === i ? "#0FA39D" : "" }}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) pages.push(<span key="dots2" className="mx-1 text-secondary">...</span>);
      pages.push(<button key={totalPages} className="btn btn-sm btn-light border mx-1" onClick={() => setCurrentPage(totalPages)}>{totalPages}</button>);
    }

    return pages;
  };

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ minHeight: "100vh", overflowY: "auto" }}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bold text-dark">Master Gejala & Analisis</h2>
          <p className="text-secondary mb-0">Kelola pemetaan gejala terhadap spesialisasi dokter.</p>
        </div>
        <button className="btn text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenModal("add")}>
          <i className="fa-solid fa-plus me-2"></i> Tambah Gejala
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "350px" }}>
            <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none"
              placeholder="Cari gejala atau bagian tubuh..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-secondary">Tampilkan:</span>
              <select
                className="form-select form-select-sm border shadow-sm fw-bold text-dark pe-4"
                style={{ width: "110px" }}
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(e.target.value === "all" ? "all" : Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={100}>100</option>
                <option value="all">Semua</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
        <div className="table-responsive">
          <table className="table table-hover mb-0 admin-table align-middle">
            <thead className="bg-light">
              <tr>
                <th className="ps-4">Bagian Tubuh</th>
                <th>Nama Gejala</th>
                <th>Spesialisasi Terkait & Bobot</th>
                <th className="text-end pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-5 text-secondary">Data gejala tidak ditemukan.</td>
                </tr>
              ) : (
                currentItems.map(item => (
                  <tr key={item.id}>
                    <td className="ps-4"><span className="badge bg-light text-dark border">{item.body_part}</span></td>
                    <td className="fw-bold">{item.symptom_name}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {item.related_specializations.map(spec => {
                          const weight = spec.SymptomSpecializationMapping ? spec.SymptomSpecializationMapping.relevance_weight : (spec.SymptomSpecialization ? spec.SymptomSpecialization.relevance_weight : '-');
                          return (
                            <span key={spec.id} className="badge rounded-pill fw-bold" style={{ backgroundColor: "#e6f5f5", color: "#0FA39D", border: "1px solid #0FA39D" }}>
                              {spec.name} <span className="ms-1 fw-bold opacity-75">| {weight}</span>
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-light border me-2 shadow-none" onClick={() => handleOpenModal("edit", item)}><i className="fa-solid fa-pen-to-square"></i></button>
                      <button className="btn btn-sm btn-outline-danger shadow-none" onClick={() => setConfirmDialog({ show: true, id: item.id })}><i className="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light flex-wrap gap-3">
          <div className="d-flex align-items-center">
            <span className="small text-secondary fw-bold">Total {filteredSymptoms.length} data</span>
          </div>
          
          {itemsPerPage !== "all" && totalPages > 1 && (
            <div className="d-flex align-items-center">
              <button 
                className="btn btn-sm btn-light border me-1" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <i className="fa-solid fa-chevron-left"></i>
              </button>
              {renderPageNumbers()}
              <button 
                className="btn btn-sm btn-light border ms-1" 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      {activeModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-0 shadow-lg rounded-4 bg-white" style={{ maxWidth: "600px" }}>
            <div className="modal-header-custom p-4 border-bottom d-flex justify-content-between">
              <h5 className="fw-bold mb-0">{activeModal === "add" ? "Tambah Gejala Baru" : "Edit Gejala & Pemetaan"}</h5>
              <button type="button" className="btn-close shadow-none" onClick={() => setActiveModal(null)}></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4" style={{ maxHeight: "70vh", overflowY: "auto" }}>
              <div className="row g-3 mb-4">
                <div className="col-md-4">
                  <label className="small fw-bold text-secondary mb-1">Bagian Tubuh</label>
                  <select className="form-select shadow-none" required value={formData.body_part} onChange={(e) => setFormData({ ...formData, body_part: e.target.value })}>
                    <option value="">Pilih Area...</option>
                    {bodyParts.map((bp, idx) => <option key={idx} value={bp}>{bp}</option>)}
                  </select>
                </div>
                <div className="col-md-8">
                  <label className="small fw-bold text-secondary mb-1">Nama Gejala</label>
                  <input type="text" className="form-control shadow-none" required placeholder="Contoh: Sakit kepala berdenyut sebelah" value={formData.symptom_name} onChange={(e) => setFormData({ ...formData, symptom_name: e.target.value })} />
                </div>
              </div>

              <div className="p-3 bg-light rounded-3 border mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold text-dark mb-0">Pemetaan Spesialisasi & Bobot</h6>
                  <button type="button" className="btn btn-sm btn-outline-info rounded-pill shadow-none fw-bold" onClick={handleAddMapping}>
                    <i className="fa-solid fa-plus me-1"></i> Tambah
                  </button>
                </div>
                
                {formData.mappings.map((map, index) => (
                  <div key={index} className="row g-2 align-items-center mb-2 bg-white p-2 rounded-2 border shadow-sm">
                    <div className="col-8">
                      <select className="form-select form-select-sm shadow-none" required value={map.specialization_id} onChange={(e) => handleMappingChange(index, "specialization_id", e.target.value)}>
                        <option value="">Pilih Spesialisasi Dokter...</option>
                        {specializations.map(spec => (
                          <option key={spec.id} value={spec.id}>{spec.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-3">
                      <div className="input-group input-group-sm">
                        <span className="input-group-text bg-light text-secondary fw-bold" style={{ fontSize: "0.75rem" }}>Poin</span>
                        <input type="number" className="form-control text-center shadow-none fw-bold" min="1" max="10" required value={map.weight} onChange={(e) => handleMappingChange(index, "weight", e.target.value)} />
                      </div>
                    </div>
                    <div className="col-1 text-center">
                      <i className="fa-solid fa-circle-xmark text-danger" style={{ cursor: "pointer" }} onClick={() => handleRemoveMapping(index)}></i>
                    </div>
                  </div>
                ))}
                
                {formData.mappings.length === 0 && (
                  <p className="text-secondary small text-center mb-0 mt-3 fst-italic">Belum ada spesialisasi yang dihubungkan.</p>
                )}
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-light border w-100 fw-bold shadow-none" onClick={() => setActiveModal(null)}>Batal</button>
                <button type="submit" className="btn text-white w-100 fw-bold shadow-sm" style={{ backgroundColor: "#0FA39D" }}>Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal show={confirmDialog.show} title="Hapus Gejala?" message="Gejala dan semua pemetaan bobotnya akan dihapus permanen." onCancel={() => setConfirmDialog({ show: false, id: null })} onConfirm={executeDelete} />
      
      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default MasterSymptom;