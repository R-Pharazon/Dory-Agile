import React, { useState, useEffect } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";

const AdminOverview = () => {
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [stocks, setStocks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showWarningModal, setShowWarningModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user?.branch_id) return;

    const fetchDashboardData = async () => {
      try {
        const [stockRes, orderRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/admin/stock/${user.branch_id}`),
          axios.get(`http://localhost:5000/api/admin/orders/${user.branch_id}`)
        ]);

        setStocks(stockRes.data);
        setOrders(orderRes.data);

        const kritis = stockRes.data.filter(s => s.stock <= 20);
        if (kritis.length > 0 && !sessionStorage.getItem("lowStockWarned")) {
          setShowWarningModal(true);
          sessionStorage.setItem("lowStockWarned", "true");
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchDashboardData();
  }, [user]);

  const hour = currentTime.getHours();
  let greeting = "Selamat Malam";
  if (hour >= 5 && hour < 11) greeting = "Selamat Pagi";
  else if (hour >= 11 && hour < 15) greeting = "Selamat Siang";
  else if (hour >= 15 && hour < 18) greeting = "Selamat Sore";

  const validStatuses = ['paid', 'processing', 'shipped', 'completed'];
  const totalTransaksi = orders.filter(o => validStatuses.includes(o.status)).length;
  
  const omsetCabang = orders
    .filter(o => validStatuses.includes(o.status))
    .reduce((sum, o) => sum + Number(o.total_price), 0);

  const totalUser = new Set(orders.map(o => o.Patient?.full_name)).size;
  const stockKritis = stocks.filter((p) => p.stock <= 20);

  const recentOrders = orders.slice(0, 3).map(o => ({
    id: `ORD-${o.id}`,
    name: o.Patient?.full_name || "Pasien",
    items: o.OrderItems?.map(i => `${i.quantity}x ${i.Medicine?.name}`).join(', ') || "-",
    total: Number(o.total_price),
    status: o.status,
  }));

  return (
    <div className="flex-grow-1 p-4 p-md-5 main-content bg-nature" style={{ minHeight: "100vh" }}>
      <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center mb-5 gap-3">
        <div>
          <h2 className="fw-bold greeting-text mb-1">
            {greeting}, <span style={{ color: "#0FA39D" }}>{user?.profile?.full_name || "Admin HiDoc"}</span> 🌿
          </h2>
          <p className="text-secondary small mb-0">
            Pantau dan kelola aktivitas cabang {user?.Branch?.name || "Anda"} hari ini.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2 gap-md-3">
          <div className="date-pill px-3 px-md-4 py-2 rounded-pill shadow-sm bg-white border text-secondary fw-medium d-flex align-items-center" style={{ fontSize: "0.85rem" }}>
            <i className="fa-regular fa-calendar-check me-2 text-info"></i> 
            {currentTime.toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </div>
          <div className="time-pill px-3 px-md-4 py-2 rounded-pill shadow-sm bg-white border fw-bold d-flex align-items-center" style={{ color: "#0FA39D", fontSize: "0.85rem" }}>
            <i className="fa-regular fa-clock me-2 text-warning"></i> 
            {currentTime.toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </div>
        </div>
      </div>

      <div className="row g-3 mb-5">
        <div className="col-md-3">
          <div className="stat-card shadow-sm p-4 rounded-4 bg-white border-0 h-100">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="icon-box-soft" style={{ background: "#e0f7fa", color: "#0FA39D" }}>
                <i className="fa-solid fa-sack-dollar"></i>
              </div>
            </div>
            <h6 className="text-secondary fw-bold mb-1">Omset Cabang</h6>
            <h4 className="fw-bold mb-0 text-dark">Rp {omsetCabang.toLocaleString('id-ID')}</h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stat-card shadow-sm p-4 rounded-4 bg-white border-0 h-100">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="icon-box-warm">
                <i className="fa-solid fa-receipt"></i>
              </div>
            </div>
            <h6 className="text-secondary fw-bold mb-1">Total Pesanan</h6>
            <h4 className="fw-bold mb-0 text-dark">{totalTransaksi}</h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stat-card shadow-sm p-4 rounded-4 bg-white border-0 h-100">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="icon-box-soft">
                <i className="fa-solid fa-users"></i>
              </div>
            </div>
            <h6 className="text-secondary fw-bold mb-1">Pelanggan Aktif</h6>
            <h4 className="fw-bold mb-0 text-dark">{totalUser.toLocaleString()}</h4>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stat-card shadow-sm p-4 rounded-4 kritis-card border-0 text-white h-100 d-flex flex-column justify-content-between" style={{ cursor: "pointer" }} onClick={() => navigate("/admin/stock")}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div className="icon-box-white">
                <i className="fa-solid fa-triangle-exclamation"></i>
              </div>
            </div>
            <div>
              <h6 className="fw-bold mb-1">Stok Kritis / Habis</h6>
              <h4 className="fw-bold mb-0">{stockKritis.length} Produk</h4>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">Daftar Produk Stok Menipis</h5>
              <button className="btn btn-sm btn-light border rounded-pill px-3 fw-bold text-secondary" onClick={() => navigate("/admin/stock")}>
                Kelola Stok
              </button>
            </div>

            <div className="list-group list-group-flush overflow-auto pe-2" style={{ maxHeight: "650px" }}>
              {stockKritis.length > 0 ? (
                stockKritis.map((p) => (
                  <div key={p.id} className="list-group-item d-flex justify-content-between align-items-center px-0 py-3 border-bottom">
                    <div className="d-flex align-items-center gap-3">
                      <div className="bg-light rounded-3 p-2 border text-center" style={{ width: "55px", height: "55px" }}>
                        <img src={p.Medicine?.image_url || "/source/images/default-med.png"} alt="obat" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0 small">{p.Medicine?.name}</h6>
                        <small className="text-secondary">{p.Medicine?.Category?.name}</small>
                      </div>
                    </div>
                    <span className={`badge rounded-pill px-3 py-2 border ${p.stock === 0 ? "bg-danger text-white" : "bg-warning bg-opacity-10 text-warning border-warning border-opacity-50"}`}>
                      Sisa {p.stock} Unit
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-5">
                  <i className="fa-solid fa-box-open fs-1 text-success opacity-50 mb-3"></i>
                  <p className="text-secondary fw-medium">
                    Semua stok aman terjaga 🌿
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center nature-promo mb-4 d-flex flex-row justify-content-around align-items-center">
            <div style={{ cursor: "pointer" }} className="hover-scale" onClick={() => navigate("/admin/orders")}>
              <div className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center mx-auto mb-2 text-success" style={{ width: "45px", height: "45px" }}>
                <i className="fa-solid fa-truck-fast"></i>
              </div>
              <small className="fw-bold text-secondary">Logistik</small>
            </div>
            <div style={{ cursor: "pointer" }} className="hover-scale" onClick={() => navigate("/admin/verifikasi")}>
              <div className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center mx-auto mb-2 text-info" style={{ width: "45px", height: "45px" }}>
                <i className="fa-solid fa-file-prescription"></i>
              </div>
              <small className="fw-bold text-secondary">Resep</small>
            </div>
            <div style={{ cursor: "pointer" }} className="hover-scale" onClick={() => navigate("/admin/stock")}>
              <div className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center mx-auto mb-2 text-warning" style={{ width: "45px", height: "45px" }}>
                <i className="fa-solid fa-boxes-stacked"></i>
              </div>
              <small className="fw-bold text-secondary">Stok</small>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-4">Pesanan Terbaru</h5>
            <div className="d-flex flex-column gap-3">
              {recentOrders.length === 0 ? (
                <p className="text-center text-secondary small py-3">Belum ada pesanan masuk.</p>
              ) : (
                recentOrders.map((order, idx) => (
                  <div key={idx} className="p-3 border rounded-4 bg-light bg-opacity-50 hover-scale" style={{ cursor: "pointer" }} onClick={() => navigate("/admin/orders")}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-bold text-dark small text-truncate pe-2">
                        {order.name}
                      </span>
                      <span className={`badge rounded-pill ${order.status === "completed" ? "bg-success" : order.status === "shipped" ? "bg-info" : "bg-warning text-dark"}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-secondary small mb-2 text-truncate">
                      {order.items}
                    </p>
                    <div className="d-flex justify-content-between align-items-center border-top pt-2 mt-1">
                      <small className="text-muted" style={{ fontSize: "0.7rem" }}>
                        {order.id}
                      </small>
                      <span className="fw-bold" style={{ color: "#0FA39D", fontSize: "0.85rem" }}>
                        Rp {order.total.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button className="btn w-100 text-info fw-bold mt-3" style={{ fontSize: "0.85rem" }} onClick={() => navigate("/admin/orders")}>
              Kelola Semua Pesanan <i className="fa-solid fa-arrow-right ms-1"></i>
            </button>
          </div>
        </div>
      </div>

      {showWarningModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-0 shadow-lg rounded-4 bg-white" style={{ maxWidth: "450px" }}>
            <div className="p-4 text-center">
              <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: "70px", height: "70px" }}>
                <i className="fa-solid fa-triangle-exclamation fs-1"></i>
              </div>
              <h4 className="fw-bold text-dark">Peringatan Stok!</h4>
              <p className="text-secondary">
                Terdapat <strong>{stockKritis.length} produk</strong> di cabang Anda yang stoknya menipis (≤ 20) atau sudah habis.
              </p>
            </div>
            <div className="p-3 bg-light rounded-bottom-4 d-flex gap-2 border-top">
              <button className="btn btn-light fw-bold border flex-grow-1 rounded-pill" onClick={() => setShowWarningModal(false)}>Nanti Saja</button>
              <button className="btn text-white fw-bold flex-grow-1 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => { setShowWarningModal(false); navigate("/admin/stock"); }}>
                Cek & Update Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOverview;