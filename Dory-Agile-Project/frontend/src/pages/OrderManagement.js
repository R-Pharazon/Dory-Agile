import React, { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";
import "./AdminDashboard.css";

const OrderManagement = () => {
  const { user } = useOutletContext();
  const [orders, setOrders] = useState([]);
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!user?.branch_id) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/orders/${user.branch_id}`);
      setOrders(res.data);
    } catch (err) {}
  }, [user?.branch_id]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, itemsPerPage]);

  const showToast = useCallback((message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/orders/${orderId}/status`, { status: newStatus });
      showToast("Status logistik berhasil diperbarui!", "success");
      fetchOrders();
    } catch (err) {
      showToast("Gagal memperbarui status", "danger");
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.Patient?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(order.id).includes(searchTerm);
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const indexOfLastItem = itemsPerPage === "all" ? filteredOrders.length : currentPage * itemsPerPage;
  const indexOfFirstItem = itemsPerPage === "all" ? 0 : indexOfLastItem - itemsPerPage;
  const currentItems = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = itemsPerPage === "all" ? 1 : Math.ceil(filteredOrders.length / itemsPerPage);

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
          <h2 className="fw-bold text-dark">Status Logistik Pesanan</h2>
          <p className="text-secondary mb-0">Pantau dan update status pengiriman pesanan cabang.</p>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "350px" }}>
            <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none"
              placeholder="Cari ID pesanan atau nama pasien..."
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
            
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-secondary">Filter Status:</span>
              <select 
                className="form-select form-select-sm border shadow-sm fw-bold text-dark pe-4" 
                style={{ width: "180px" }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
        <div className="table-responsive">
          <table className="table table-hover mb-0 admin-table align-middle">
            <thead className="bg-light">
              <tr>
                <th className="ps-4">ID Pesanan</th>
                <th>Pasien & Kontak</th>
                <th>Alamat Pengiriman</th>
                <th>Total Tagihan</th>
                <th>Status</th>
                <th className="text-end pe-4">Aksi & Status</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-5 text-secondary">Tidak ada pesanan yang sesuai filter.</td></tr>
              ) : (
                currentItems.map((order) => (
                  <tr key={order.id}>
                    <td className="ps-4 text-secondary fw-bold small">ORD-{order.id}</td>
                    <td>
                      <div className="fw-bold text-dark">{order.Patient?.full_name}</div>
                      <small className="text-secondary">{order.Patient?.phone}</small>
                    </td>
                    <td style={{ maxWidth: "200px" }}><small className="text-secondary fw-medium">{order.address_delivery}</small></td>
                    <td className="fw-bold" style={{ color: "#0FA39D" }}>Rp {Number(order.total_price).toLocaleString("id-ID")}</td>
                    <td>
                      <span className={`badge rounded-pill fw-bold ${order.status === 'completed' ? 'bg-success' : order.status === 'shipped' ? 'bg-info' : 'bg-warning text-dark'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="text-end pe-4">
                      <div className="d-flex justify-content-end align-items-center gap-2">
                        <button
                          className="btn btn-sm btn-light border text-secondary fw-bold rounded-circle d-flex align-items-center justify-content-center"
                          style={{ width: "32px", height: "32px" }}
                          title="Lihat Detail Pesanan"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <i className="fa-solid fa-eye"></i>
                        </button>
                        <select 
                          className="form-select form-select-sm border fw-bold text-secondary shadow-none"
                          style={{ width: "130px", cursor: "pointer" }}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="completed">Completed</option>
                        </select>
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
            <span className="small text-secondary fw-bold">Total {filteredOrders.length} data</span>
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

      {selectedOrder && (
        <div className="admin-modal-overlay" style={{ zIndex: 1050 }}>
          <div className="admin-modal-content p-0 shadow-lg rounded-4 bg-white" style={{ maxWidth: "550px", maxHeight: "85vh", display: "flex", flexDirection: "column" }}>
            <div className="p-4 border-bottom flex-shrink-0 d-flex justify-content-between align-items-center">
              <div>
                <h5 className="fw-bold mb-1">Detail Pesanan</h5>
                <p className="text-secondary small mb-0">ORD-{selectedOrder.id} • {new Date(selectedOrder.ordered_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
              <button type="button" className="btn-close shadow-none" onClick={() => setSelectedOrder(null)}></button>
            </div>
            
            <div className="p-4 overflow-auto form-container-scroll" style={{ maxHeight: "calc(85vh - 80px)" }}>
              <div className="mb-4 bg-light p-3 rounded-3 border">
                <div className="row g-3">
                  <div className="col-6">
                    <p className="small text-secondary mb-1">Nama Pemesan</p>
                    <p className="fw-bold mb-0 text-dark">{selectedOrder.Patient?.full_name}</p>
                  </div>
                  <div className="col-6">
                    <p className="small text-secondary mb-1">No. Kontak</p>
                    <p className="fw-bold mb-0 text-dark">{selectedOrder.Patient?.phone || "-"}</p>
                  </div>
                  <div className="col-12">
                    <p className="small text-secondary mb-1">Alamat Pengiriman</p>
                    <p className="fw-medium mb-0 small text-dark">{selectedOrder.address_delivery}</p>
                  </div>
                </div>
              </div>

              <h6 className="fw-bold border-bottom pb-2 mb-3">Daftar Produk ({selectedOrder.OrderItems?.length || 0})</h6>
              <div className="d-flex flex-column gap-3 mb-4">
                {selectedOrder.OrderItems?.map((item, idx) => (
                  <div key={idx} className="d-flex align-items-center justify-content-between">
                    <div className="d-flex flex-column">
                      <span className="fw-bold text-dark small">{item.Medicine?.name}</span>
                      <span className="text-secondary small">{item.quantity} x Rp {Number(item.price_at_time).toLocaleString("id-ID")}</span>
                    </div>
                    <span className="fw-bold text-dark small">Rp {(item.price_at_time * item.quantity).toLocaleString("id-ID")}</span>
                  </div>
                ))}
              </div>

              <div className="border-top pt-3 mt-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-secondary fw-medium">Status Pembayaran</span>
                  <span className="small text-dark fw-bold text-uppercase">{selectedOrder.payment_method || "Virtual Account"}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-secondary fw-medium">Ongkos Kirim & Layanan</span>
                  <span className="small text-dark fw-bold">Rp {Number(selectedOrder.shipping_fee).toLocaleString("id-ID")}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                  <span className="fw-bold text-dark">Total Pembayaran</span>
                  <h5 className="fw-bold mb-0" style={{ color: "#0FA39D" }}>Rp {Number(selectedOrder.total_price).toLocaleString("id-ID")}</h5>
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

export default OrderManagement;