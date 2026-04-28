import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./AdminOverview.css";
import "./AdminDashboard.css";
import ConfirmModal from '../component/ConfirmModal';

const daftarProvinsi = [
  "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Jambi", "Sumatera Selatan", 
  "Bengkulu", "Lampung", "Kepulauan Bangka Belitung", "Kepulauan Riau", "DKI Jakarta", 
  "Jawa Barat", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Banten", "Bali", 
  "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah", 
  "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara", 
  "Sulawesi Tengah", "Sulawesi Selatan", "Sulawesi Tenggara", "Gorontalo", "Sulawesi Barat", 
  "Maluku", "Maluku Utara", "Papua Barat", "Papua", "Papua Selatan", "Papua Tengah", 
  "Papua Pegunungan", "Papua Barat Daya"
];

const MasterBranch = () => {
  const [branches, setBranches] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeModal, setActiveModal] = useState(null);
  const [formData, setFormData] = useState({ name: "", province: "", address: "" });
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, id: null });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchBranches = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/branches-master");
      setBranches(res.data);
    } catch (err) {
      showToast("Gagal memuat data cabang", "danger");
    }
  }, []);

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (type, data = null) => {
    if (type === "edit") {
      setFormData({ id: data.id, name: data.name, province: data.province, address: data.address });
    } else {
      setFormData({ name: "", province: "", address: "" });
    }
    setActiveModal(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/branches-master", formData);
        showToast("Cabang baru ditambahkan & stok diinisialisasi!");
      } else {
        await axios.put(`http://localhost:5000/api/branches-master/${formData.id}`, formData);
        showToast("Data cabang berhasil diperbarui!");
      }
      setActiveModal(null);
      fetchBranches();
    } catch (err) {
      showToast(err.response?.data?.message || "Terjadi kesalahan sistem", "danger");
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmDialog({ show: true, id: id });
  };

  const executeDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/branches-master/${confirmDialog.id}`);
      showToast("Cabang telah dihapus", "success");
      fetchBranches();
    } catch (err) {
      showToast("Gagal menghapus cabang", "danger");
    } finally {
      setConfirmDialog({ show: false, id: null });
    }
  };

  const filteredBranches = branches.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.province.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = itemsPerPage === "all" ? filteredBranches.length : currentPage * itemsPerPage;
  const indexOfFirstItem = itemsPerPage === "all" ? 0 : indexOfLastItem - itemsPerPage;
  const currentItems = filteredBranches.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = itemsPerPage === "all" ? 1 : Math.ceil(filteredBranches.length / itemsPerPage);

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
          <h2 className="fw-bold text-dark">Master Data Cabang HiDoc</h2>
          <p className="text-secondary mb-0">Kelola titik operasional apotek HiDoc di seluruh Indonesia.</p>
        </div>
        <button className="btn text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenModal("add")}>
          <i className="fa-solid fa-plus me-2"></i> Tambah Cabang
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "350px" }}>
            <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input type="text" className="form-control border-0 bg-transparent shadow-none" placeholder="Cari nama cabang atau provinsi..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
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
                <th>Nama Cabang</th>
                <th>Provinsi</th>
                <th>Alamat Operasional</th>
                <th className="text-end pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-5 text-secondary">Data cabang tidak ditemukan.</td></tr>
              ) : (
                currentItems.map((b) => (
                  <tr key={b.id}>
                    <td className="ps-4 text-secondary small fw-bold">#{b.id}</td>
                    <td className="fw-bold text-dark">{b.name}</td>
                    <td><span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3">{b.province}</span></td>
                    <td className="small text-secondary fw-medium" style={{ maxWidth: "300px" }}>{b.address}</td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-light border me-2 shadow-none" onClick={() => handleOpenModal("edit", b)}><i className="fa-solid fa-pen-to-square"></i></button>
                      <button className="btn btn-sm btn-outline-danger shadow-none" onClick={() => handleDeleteClick(b.id)}><i className="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light flex-wrap gap-3">
          <div className="d-flex align-items-center">
            <span className="small text-secondary fw-bold">Total {filteredBranches.length} data</span>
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
            <h5 className="fw-bold mb-4">{activeModal === "add" ? "Buka Cabang Baru" : "Update Data Cabang"}</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Nama Cabang</label>
                <input type="text" className="form-control shadow-none" placeholder="Cth: HiDoc Medan Ringroad" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Provinsi (Maks 1 Cabang/Provinsi)</label>
                <select className="form-select shadow-none" required value={formData.province} onChange={(e) => setFormData({ ...formData, province: e.target.value })}>
                  <option value="">-- Pilih Provinsi --</option>
                  {daftarProvinsi.map((prov, idx) => (
                    <option key={idx} value={prov}>{prov}</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="small fw-bold text-secondary mb-1">Alamat Lengkap</label>
                <textarea className="form-control shadow-none" rows="3" required value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })}></textarea>
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-light border w-100 fw-bold shadow-none" onClick={() => setActiveModal(null)}>Batal</button>
                <button type="submit" className="btn text-white w-100 fw-bold shadow-sm" style={{ backgroundColor: "#0FA39D" }}>Simpan Cabang</button>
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
        title="Hapus Cabang?"
        message="Data stok dan riwayat di cabang ini mungkin akan terpengaruh. Lanjutkan?"
        onCancel={() => setConfirmDialog({ show: false, id: null })}
        onConfirm={executeDelete}
      />
    </div>
  );
};

export default MasterBranch;