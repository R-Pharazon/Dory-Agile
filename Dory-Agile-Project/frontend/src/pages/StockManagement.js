import React, { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";
import "./AdminDashboard.css";

const StockManagement = () => {
  const { user } = useOutletContext();
  const [stocks, setStocks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [toastMsg, setToastMsg] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [stockDeltas, setStockDeltas] = useState({});

  const [historyModal, setHistoryModal] = useState({
    show: false,
    medicineId: null,
    medicineName: "",
    history: []
  });
  const [loadingHistory, setLoadingHistory] = useState(false);

  const showToast = useCallback((message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(
      () => setToastMsg({ show: false, message: "", type: "success" }),
      3000,
    );
  }, []);

  const fetchStocks = useCallback(async () => {
    if (!user?.branch_id) return;
    try {
      const res = await axios.get(
        `http://localhost:5000/api/admin/stock/${user.branch_id}`,
      );
      setStocks(res.data);
    } catch (err) {
      showToast("Gagal memuat data stok dari server", "danger");
    }
  }, [user?.branch_id, showToast]);

  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, itemsPerPage]);

  const handleDeltaChange = (id, value) => {
    setStockDeltas((prev) => ({ ...prev, [id]: value }));
  };

  const getDelta = (id) => {
    const val = stockDeltas[id];
    return val === undefined || val === "" ? 1 : parseInt(val, 10);
  };

  const handleUpdateStock = async (medicineId, currentStock, delta) => {
    const newStock = currentStock + delta;
    if (newStock < 0) return;
    try {
      await axios.put(
        `http://localhost:5000/api/admin/stock/${user.branch_id}/${medicineId}`,
        {
          stock: newStock,
        },
      );
      showToast("Kuantitas stok berhasil diperbarui!", "success");
      setStockDeltas((prev) => ({ ...prev, [medicineId]: "" }));
      fetchStocks();
    } catch (err) {
      showToast("Gagal memperbarui stok", "danger");
    }
  };

  const openHistoryModal = async (medicineId, medicineName) => {
    setHistoryModal({ show: true, medicineId, medicineName, history: [] });
    setLoadingHistory(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/stock/${user.branch_id}/history/${medicineId}`);
      setHistoryModal(prev => ({ ...prev, history: res.data }));
    } catch (error) {
      showToast("Gagal memuat riwayat", "danger");
    } finally {
      setLoadingHistory(false);
    }
  };

  const filteredStocks = stocks.filter((s) => {
    const matchesSearch = s.Medicine?.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    let matchesStatus = true;

    if (statusFilter === "aman") matchesStatus = s.stock > 20;
    else if (statusFilter === "menipis")
      matchesStatus = s.stock <= 20 && s.stock > 0;
    else if (statusFilter === "habis") matchesStatus = s.stock === 0;

    return matchesSearch && matchesStatus;
  });

  const indexOfLastItem =
    itemsPerPage === "all" ? filteredStocks.length : currentPage * itemsPerPage;
  const indexOfFirstItem =
    itemsPerPage === "all" ? 0 : indexOfLastItem - itemsPerPage;
  const currentItems = filteredStocks.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages =
    itemsPerPage === "all"
      ? 1
      : Math.ceil(filteredStocks.length / itemsPerPage);

  const renderPageNumbers = () => {
    const pages = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
      pages.push(
        <button
          key="1"
          className="btn btn-sm btn-light border mx-1"
          onClick={() => setCurrentPage(1)}
        >
          1
        </button>,
      );
      if (startPage > 2)
        pages.push(
          <span key="dots1" className="mx-1 text-secondary">
            ...
          </span>,
        );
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
        </button>,
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1)
        pages.push(
          <span key="dots2" className="mx-1 text-secondary">
            ...
          </span>,
        );
      pages.push(
        <button
          key={totalPages}
          className="btn btn-sm btn-light border mx-1"
          onClick={() => setCurrentPage(totalPages)}
        >
          {totalPages}
        </button>,
      );
    }

    return pages;
  };

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature">
      <style>
        {`
          input[type=number]::-webkit-inner-spin-button, 
          input[type=number]::-webkit-outer-spin-button { 
            -webkit-appearance: none; 
            margin: 0; 
          }
          input[type=number] {
            -moz-appearance: textfield;
          }
        `}
      </style>

      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bold text-dark">Manajemen Kuantitas Stok</h2>
          <p className="text-secondary mb-0">
            Kelola jumlah fisik obat di cabang Anda.
          </p>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div
            className="input-group border rounded-3 overflow-hidden bg-light"
            style={{ maxWidth: "350px" }}
          >
            <span className="input-group-text bg-transparent border-0">
              <i className="fa-solid fa-magnifying-glass text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none"
              placeholder="Cari nama obat..."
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
                onChange={(e) =>
                  setItemsPerPage(
                    e.target.value === "all" ? "all" : Number(e.target.value),
                  )
                }
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={100}>100</option>
                <option value="all">Semua</option>
              </select>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-secondary">
                Filter Status:
              </span>
              <select
                className="form-select form-select-sm border shadow-sm fw-bold text-dark pe-4"
                style={{ width: "180px" }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="aman">Aman</option>
                <option value="menipis">Menipis</option>
                <option value="habis">Habis</option>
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
                <th className="ps-4">Produk</th>
                <th>Kategori & Golongan</th>
                <th>Kuantitas Fisik</th>
                <th>Status</th>
                <th className="text-end pe-4">Aksi Input Cepat</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-secondary">
                    Tidak ada data stok yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                currentItems.map((item) => (
                  <tr key={item.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-light rounded-3 d-flex align-items-center justify-content-center border overflow-hidden" style={{ width: "45px", height: "45px" }}>
                          <img 
                            src={item.Medicine?.image_url ? (item.Medicine.image_url.startsWith('/uploads') ? `http://localhost:5000${item.Medicine.image_url}` : item.Medicine.image_url) : "https://cdn-icons-png.flaticon.com/512/883/883356.png"} 
                            alt="img" 
                            style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                            onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/883/883356.png"; }} 
                          />
                        </div>
                        <div>
                          <h6 className="fw-bold mb-0 text-dark">{item.Medicine?.name}</h6>
                          <small className="text-secondary fw-bold">ID: #{item.Medicine?.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex flex-column gap-1 align-items-start">
                        <span className="badge bg-light text-dark border fw-bold">{item.Medicine?.Category?.name || "Tanpa Kategori"}</span>
                        {item.Medicine?.medical_class && (
                          <span className={`badge ${item.Medicine.medical_class === 'keras' ? 'bg-danger' : item.Medicine.medical_class === 'bebas_terbatas' ? 'bg-primary' : item.Medicine.medical_class === 'bebas' ? 'bg-success' : 'bg-secondary'}`}>
                            {item.Medicine.medical_class.replace('_', ' ').toUpperCase()}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`fw-bold ${item.stock <= 20 ? "text-danger" : "text-success"}`}
                      >
                        {item.stock} Unit
                      </span>
                    </td>
                    <td>
                      {item.stock <= 20 && item.stock > 0 && (
                        <span className="badge bg-warning text-dark">
                          <i className="fa-solid fa-triangle-exclamation me-1"></i>{" "}
                          Menipis
                        </span>
                      )}
                      {item.stock === 0 && (
                        <span className="badge bg-danger">Habis</span>
                      )}
                      {item.stock > 20 && (
                        <span className="badge bg-success">Aman</span>
                      )}
                    </td>
                    <td className="text-end pe-4">
                      <div className="d-flex justify-content-end align-items-center gap-2">
                        <button
                          className="btn btn-sm btn-light border text-secondary fw-bold rounded-circle d-flex align-items-center justify-content-center"
                          style={{ width: "32px", height: "32px" }}
                          title="Lihat Riwayat Mutasi"
                          onClick={() => openHistoryModal(item.Medicine?.id, item.Medicine?.name)}
                        >
                          <i className="fa-solid fa-clock-rotate-left"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger fw-bold rounded-circle d-flex align-items-center justify-content-center ms-2"
                          style={{ width: "32px", height: "32px" }}
                          disabled={item.stock <= 0}
                          onClick={() =>
                            handleUpdateStock(
                              item.Medicine?.id,
                              item.stock,
                              -getDelta(item.Medicine?.id),
                            )
                          }
                        >
                          <i className="fa-solid fa-minus"></i>
                        </button>
                        <input
                          type="number"
                          className="form-control form-control-sm text-center fw-bold shadow-none"
                          style={{ width: "60px", border: "1px solid #dee2e6" }}
                          min="1"
                          placeholder="1"
                          value={stockDeltas[item.Medicine?.id] || ""}
                          onChange={(e) =>
                            handleDeltaChange(item.Medicine?.id, e.target.value)
                          }
                        />
                        <button
                          className="btn btn-sm btn-outline-success fw-bold rounded-circle d-flex align-items-center justify-content-center"
                          style={{ width: "32px", height: "32px" }}
                          onClick={() =>
                            handleUpdateStock(
                              item.Medicine?.id,
                              item.stock,
                              getDelta(item.Medicine?.id),
                            )
                          }
                        >
                          <i className="fa-solid fa-plus"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light flex-wrap gap-3">
          <div className="d-flex align-items-center">
            <span className="small text-secondary fw-bold">
              Total {filteredStocks.length} data
            </span>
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

      {historyModal.show && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-0 shadow-lg rounded-4 bg-white" style={{ maxWidth: "600px" }}>
            <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
              <div>
                <h5 className="fw-bold mb-1">Riwayat Mutasi Stok</h5>
                <p className="text-secondary small mb-0">{historyModal.medicineName}</p>
              </div>
              <button className="btn-close shadow-none" onClick={() => setHistoryModal({ ...historyModal, show: false })}></button>
            </div>
            <div className="p-0 overflow-auto" style={{ maxHeight: "400px" }}>
              {loadingHistory ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-info"></div>
                </div>
              ) : historyModal.history.length === 0 ? (
                <div className="text-center py-5 text-secondary">Belum ada riwayat mutasi untuk produk ini.</div>
              ) : (
                <table className="table table-hover mb-0 align-middle">
                  <thead className="bg-light sticky-top">
                    <tr>
                      <th className="ps-4">Tanggal</th>
                      <th>Tipe</th>
                      <th>Jumlah</th>
                      <th className="pe-4">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyModal.history.map((h, i) => (
                      <tr key={i}>
                        <td className="ps-4 small text-secondary">
                          {new Date(h.created_at).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td>
                          {h.mutation_type === 'in' ? (
                            <span className="badge bg-success bg-opacity-10 text-success border border-success">Masuk</span>
                          ) : (
                            <span className="badge bg-danger bg-opacity-10 text-danger border border-danger">Keluar</span>
                          )}
                        </td>
                        <td className="fw-bold">
                          <span className={h.mutation_type === 'in' ? 'text-success' : 'text-danger'}>
                            {h.mutation_type === 'in' ? '+' : '-'}{h.quantity}
                          </span>
                        </td>
                        <td className="pe-4 small text-secondary">{h.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {toastMsg.show && (
        <div
          className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`}
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: 9999,
            borderRadius: "12px",
            minWidth: "300px",
          }}
        >
          <i
            className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}
          ></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default StockManagement;