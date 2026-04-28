import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import ConfirmModal from '../component/ConfirmModal';
import "./AdminOverview.css";
import "./AdminDashboard.css";

const MasterSpecialization = () => {
  const [specializations, setSpecializations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeModal, setActiveModal] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "", image: null });
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, id: null });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchSpecializations = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/specializations");
      setSpecializations(res.data);
    } catch (err) {
      showToast("Gagal memuat data spesialisasi", "danger");
    }
  }, []);

  useEffect(() => {
    fetchSpecializations();
  }, [fetchSpecializations]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (type, data = null) => {
    if (type === "edit") {
      setFormData({ id: data.id, name: data.name, description: data.description, image: null });
    } else {
      setFormData({ name: "", description: "", image: null });
    }
    setActiveModal(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    if (formData.image) data.append("image", formData.image);

    try {
      const config = { headers: { "Content-Type": "multipart/form-data" } };
      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/specializations", data, config);
        showToast("Spesialisasi berhasil ditambahkan!");
      } else {
        await axios.put(`http://localhost:5000/api/specializations/${formData.id}`, data, config);
        showToast("Data spesialisasi berhasil diperbarui!");
      }
      setActiveModal(null);
      fetchSpecializations();
    } catch (err) {
      showToast("Terjadi kesalahan sistem", "danger");
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmDialog({ show: true, id: id });
  };

  const executeDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/specializations/${confirmDialog.id}`);
      showToast("Spesialisasi telah dihapus", "success");
      fetchSpecializations();
    } catch (err) {
      showToast("Gagal menghapus data", "danger");
    } finally {
      setConfirmDialog({ show: false, id: null });
    }
  };

  const filteredSpecializations = specializations.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = itemsPerPage === "all" ? filteredSpecializations.length : currentPage * itemsPerPage;
  const indexOfFirstItem = itemsPerPage === "all" ? 0 : indexOfLastItem - itemsPerPage;
  const currentItems = filteredSpecializations.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = itemsPerPage === "all" ? 1 : Math.ceil(filteredSpecializations.length / itemsPerPage);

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
    <div className="flex-grow-1 p-4 p-md-5 bg-nature">
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bold text-dark">Master Data Spesialisasi</h2>
          <p className="text-secondary mb-0">Kelola daftar bidang keahlian dokter di platform HiDoc.</p>
        </div>
        <button className="btn text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenModal("add")}>
          <i className="fa-solid fa-plus me-2"></i> Tambah Spesialisasi
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "350px" }}>
            <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input type="text" className="form-control border-0 bg-transparent shadow-none" placeholder="Cari nama spesialisasi..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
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
                <th className="ps-4">ID</th>
                <th>Spesialisasi & Ikon</th>
                <th>Deskripsi Layanan</th>
                <th className="text-end pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-5 text-secondary">Data spesialisasi tidak ditemukan.</td></tr>
              ) : (
                currentItems.map((s) => (
                  <tr key={s.id}>
                    <td className="ps-4 text-secondary small fw-bold">#{s.id}</td>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-light rounded-circle d-flex align-items-center justify-content-center border" style={{ width: "40px", height: "40px" }}>
                          <img src={s.icon_url.startsWith('/uploads') ? `http://localhost:5000${s.icon_url}` : s.icon_url} alt="icon" style={{ width: "20px", height: "20px", objectFit: "contain" }} onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/2966/2966327.png"; }} />
                        </div>
                        <span className="fw-bold text-dark">{s.name}</span>
                      </div>
                    </td>
                    <td className="small text-secondary fw-medium" style={{ maxWidth: "400px" }}>{s.description || "-"}</td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-light border me-2 shadow-none" onClick={() => handleOpenModal("edit", s)}><i className="fa-solid fa-pen-to-square"></i></button>
                      <button className="btn btn-sm btn-outline-danger shadow-none" onClick={() => handleDeleteClick(s.id)}><i className="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light flex-wrap gap-3">
          <div className="d-flex align-items-center">
            <span className="small text-secondary fw-bold">Total {filteredSpecializations.length} data</span>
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

      {(activeModal === "add" || activeModal === "edit") && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-4 shadow-lg rounded-4 bg-white" style={{ maxWidth: "500px" }}>
            <div className="d-flex justify-content-between mb-4">
              <h5 className="fw-bold mb-0">{activeModal === "add" ? "Tambah Spesialisasi Baru" : "Edit Spesialisasi"}</h5>
              <button type="button" className="btn-close shadow-none" onClick={() => setActiveModal(null)}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Nama Spesialisasi</label>
                <input type="text" className="form-control shadow-none" placeholder="Cth: Spesialis Bedah Anak" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Icon Gambar</label>
                <input type="file" className="form-control shadow-none bg-light" accept="image/*" onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })} />
              </div>
              <div className="mb-4">
                <label className="small fw-bold text-secondary mb-1">Deskripsi Layanan</label>
                <textarea className="form-control shadow-none" rows="3" placeholder="Penjelasan singkat mengenai bidang medis ini..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-light border w-100 fw-bold shadow-none" onClick={() => setActiveModal(null)}>Batal</button>
                <button type="submit" className="btn text-white w-100 fw-bold shadow-sm" style={{ backgroundColor: "#0FA39D" }}>Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}

      <ConfirmModal 
        show={confirmDialog.show}
        title="Hapus Spesialisasi?"
        message="Semua dokter dengan spesialisasi ini mungkin akan terpengaruh. Lanjutkan penghapusan?"
        onCancel={() => setConfirmDialog({ show: false, id: null })}
        onConfirm={executeDelete}
      />
    </div>
  );
};

export default MasterSpecialization;