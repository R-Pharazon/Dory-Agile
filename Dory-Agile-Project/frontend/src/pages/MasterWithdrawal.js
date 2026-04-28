import React, { useState, useEffect } from "react";
import axios from "axios";
import "./AdminOverview.css";
import "./AdminDashboard.css";

const MasterWithdrawal = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  
  // State untuk Custom Modal Konfirmasi
  const [confirmDialog, setConfirmDialog] = useState({ 
    show: false, 
    id: null, 
    action: "", 
    doctorName: "", 
    amount: 0,
    bank: "",
    account: ""
  });

  const fetchWithdrawals = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/superadmin/withdrawals");
      setWithdrawals(res.data);
    } catch (error) {
      showToast("Gagal mengambil data penarikan dari server.", "danger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3500);
  };

  const handleOpenConfirm = (withdrawal, actionType) => {
    setConfirmDialog({
      show: true,
      id: withdrawal.id,
      action: actionType, // 'approved' atau 'rejected'
      doctorName: withdrawal.Doctor?.full_name || "Dokter",
      amount: withdrawal.amount,
      bank: withdrawal.bank_name,
      account: withdrawal.account_number
    });
  };

  const executeUpdateStatus = async () => {
    try {
      await axios.put(`http://localhost:5000/api/superadmin/withdrawals/${confirmDialog.id}`, { 
        status: confirmDialog.action 
      });
      showToast(`Penarikan dana berhasil di${confirmDialog.action === 'approved' ? 'setujui' : 'tolak'}!`, "success");
      fetchWithdrawals(); 
    } catch (error) {
      showToast("Terjadi kesalahan saat mengupdate status.", "danger");
    } finally {
      setConfirmDialog({ show: false, id: null, action: "", doctorName: "", amount: 0, bank: "", account: "" });
    }
  };

  // Logika Pencarian dan Paginasi
  const filteredWithdrawals = withdrawals.filter(w => 
    (w.Doctor?.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (w.bank_name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = itemsPerPage === "all" ? filteredWithdrawals.length : currentPage * itemsPerPage;
  const indexOfFirstItem = itemsPerPage === "all" ? 0 : indexOfLastItem - itemsPerPage;
  const currentItems = filteredWithdrawals.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = itemsPerPage === "all" ? 1 : Math.ceil(filteredWithdrawals.length / itemsPerPage);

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

  if (loading) {
    return <div className="flex-grow-1 p-5 text-center"><div className="spinner-border text-info"></div></div>;
  }

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ minHeight: "100vh", overflowY: "auto" }}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bold text-dark">Manajemen Pencairan Dana</h2>
          <p className="text-secondary mb-0">Pusat persetujuan penarikan pendapatan dokter (Withdrawals).</p>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "350px" }}>
            <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input 
              type="text" 
              className="form-control border-0 bg-transparent shadow-none" 
              placeholder="Cari nama dokter atau bank..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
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
          <table className="table table-hover align-middle admin-table mb-0">
            <thead className="bg-light">
              <tr>
                <th className="ps-4 py-3">Tanggal Request</th>
                <th>Dokter</th>
                <th>Tujuan Transfer</th>
                <th className="text-end">Nominal (Rp)</th>
                <th className="text-center">Status</th>
                <th className="text-center pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-5 text-secondary">Tidak ada data penarikan.</td></tr>
              ) : (
                currentItems.map((w) => (
                  <tr key={w.id} className={w.status === 'pending' ? 'table-warning' : ''}>
                    <td className="ps-4 small text-secondary">
                      {new Date(w.requested_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-light rounded-circle d-flex align-items-center justify-content-center border overflow-hidden" style={{ width: "40px", height: "40px" }}>
                           <img 
                              src={w.Doctor?.profile_picture?.startsWith('http') ? w.Doctor.profile_picture : `http://localhost:5000${w.Doctor?.profile_picture || '/uploads/default-doctor.png'}`} 
                              alt="doc" style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                              onError={(e) => { e.target.src = "https://ui-avatars.com/api/?name=Doctor&background=random"; }} 
                           />
                        </div>
                        <div>
                          <div className="fw-bold text-dark small">{w.Doctor?.full_name || "Dokter"}</div>
                          <div className="text-muted" style={{ fontSize: "0.7rem" }}>STR: {w.Doctor?.str_number}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="fw-bold text-dark small">{w.bank_name}</div>
                      <div className="text-secondary" style={{ fontSize: "0.75rem" }}>{w.account_number}</div>
                    </td>
                    <td className="text-end fw-bold text-dark" style={{ color: "#0FA39D" }}>
                      {Number(w.amount).toLocaleString("id-ID")}
                    </td>
                    <td className="text-center">
                      <span className={`badge rounded-pill ${
                        w.status === 'approved' ? 'bg-success bg-opacity-10 text-success border border-success border-opacity-25' : 
                        w.status === 'rejected' ? 'bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25' : 
                        'bg-warning text-dark border border-warning border-opacity-25'
                      }`}>
                        {w.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-center pe-4">
                      {w.status === 'pending' ? (
                        <div className="d-flex gap-2 justify-content-center">
                          <button 
                            className="btn btn-sm btn-success rounded-3 shadow-sm"
                            onClick={() => handleOpenConfirm(w, 'approved')}
                            title="Setujui & Transfer"
                          >
                            <i className="fa-solid fa-check"></i>
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger rounded-3 shadow-sm"
                            onClick={() => handleOpenConfirm(w, 'rejected')}
                            title="Tolak"
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted small fst-italic">Telah Diproses</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light flex-wrap gap-3">
          <div className="d-flex align-items-center">
            <span className="small text-secondary fw-bold">Total {filteredWithdrawals.length} data</span>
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

      {/* --- CUSTOM MODAL KONFIRMASI --- */}
      {confirmDialog.show && (
        <div className="admin-modal-overlay" style={{ zIndex: 10000 }}>
          <div className="admin-modal-content p-4 shadow-lg rounded-4 bg-white text-center" style={{ maxWidth: "420px", animation: "fadeIn 0.2s ease-out" }}>
            
            <div className="mb-4 mt-2">
              <div className={`d-inline-flex align-items-center justify-content-center rounded-circle mb-3 ${confirmDialog.action === 'approved' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`} style={{ width: "80px", height: "80px" }}>
                <i className={`fa-solid fs-1 ${confirmDialog.action === 'approved' ? 'fa-money-bill-transfer' : 'fa-triangle-exclamation'}`}></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">
                {confirmDialog.action === 'approved' ? 'Konfirmasi Pencairan' : 'Tolak Pencairan'}
              </h5>
              
              <div className="bg-light p-3 rounded-3 text-start border mt-3 mb-3">
                <p className="mb-1 small text-secondary">Dokter Pengaju: <strong className="text-dark">{confirmDialog.doctorName}</strong></p>
                <p className="mb-1 small text-secondary">Bank Tujuan: <strong className="text-dark">{confirmDialog.bank} ({confirmDialog.account})</strong></p>
                <p className="mb-0 small text-secondary">Total Dana: <strong className="text-dark" style={{ color: "#0FA39D" }}>Rp {Number(confirmDialog.amount).toLocaleString('id-ID')}</strong></p>
              </div>

              <p className="text-secondary small mb-0 px-2">
                {confirmDialog.action === 'approved' 
                  ? "Pastikan Anda telah melakukan transfer dana ke rekening di atas sebelum menekan tombol Setujui." 
                  : "Apakah Anda yakin ingin menolak permintaan penarikan dana ini? Saldo akan dikembalikan ke akun dokter."}
              </p>
            </div>

            <div className="d-flex gap-2 justify-content-center mt-4">
              <button 
                type="button" 
                className="btn btn-light border fw-bold w-100 rounded-pill" 
                onClick={() => setConfirmDialog({ show: false, id: null, action: "", doctorName: "", amount: 0, bank: "", account: "" })}
              >
                Batal
              </button>
              <button 
                type="button" 
                className={`btn fw-bold w-100 rounded-pill shadow-sm text-white ${confirmDialog.action === 'approved' ? 'btn-success' : 'btn-danger'}`} 
                onClick={executeUpdateStatus}
              >
                {confirmDialog.action === 'approved' ? 'Ya, Sudah Ditransfer' : 'Ya, Tolak'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TOAST NOTIFIKASI --- */}
      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default MasterWithdrawal;