import React, { useState, useEffect } from "react";
import { Link, useOutletContext, useNavigate } from "react-router-dom";
import axios from "axios";
import "./RiwayatTransaksi.css";

const RiwayatTransaksi = () => {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState("toko");
  const [orders, setOrders] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchData = async () => {
    if (!user) return;
    try {
      const userId = user.id || user._id;
      const [orderRes, consultRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/transactions/user/${userId}`),
        axios.get(`http://localhost:5000/api/consultations/user/${userId}`)
      ]);
      setOrders(orderRes.data);
      setConsultations(consultRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const getOrderStatusClass = (status) => {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'paid': return 'status-paid';
      case 'processing': return 'status-processing';
      case 'shipped': return 'status-shipped';
      case 'completed': return 'status-completed';
      default: return 'status-pending';
    }
  };

  const getConsultationStatusClass = (status) => {
    switch (status) {
      case 'waiting': return 'status-waiting';
      case 'ongoing': return 'status-ongoing';
      case 'completed': return 'status-completed';
      default: return 'status-pending';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
  };

  const getPaymentMethodDetail = (methodName) => {
    const methods = [
      { id: "qris", name: "QRIS", icon: "fa-solid fa-qrcode" },
      { id: "gopay", name: "GoPay", icon: "fa-brands fa-google-pay" },
      { id: "shopeepay", name: "ShopeePay", icon: "fa-solid fa-bag-shopping" },
      { id: "dana", name: "DANA", icon: "fa-solid fa-wallet" },
      { id: "ovo", name: "OVO", icon: "fa-solid fa-circle-o" },
      { id: "linkaja", name: "LinkAja", icon: "fa-solid fa-link" },
      { id: "astrapay", name: "AstraPay", icon: "fa-solid fa-a" },
      { id: "bca_va", name: "BCA Virtual Account", icon: "fa-solid fa-building-columns" },
      { id: "mandiri_va", name: "Mandiri Virtual Account", icon: "fa-solid fa-building-columns" },
      { id: "bni_va", name: "BNI Virtual Account", icon: "fa-solid fa-building-columns" },
      { id: "permata_va", name: "Permata Virtual Account", icon: "fa-solid fa-building-columns" },
      { id: "cc_debit", name: "Kartu Kredit / Debit", icon: "fa-solid fa-credit-card" }
    ];
    return methods.find(m => m.name === methodName) || { id: "va", name: methodName || "Virtual Account", icon: "fa-building-columns" };
  };

  const handleBayar = (order) => {
    navigate("/payment-confirm", {
      state: {
        grandTotal: Number(order.total_price),
        transactionId: order.id,
        paymentMethod: getPaymentMethodDetail(order.payment_method),
        orderedAt: order.ordered_at
      }
    });
  };

  const handleCancelOrder = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/transactions/${id}`);
      fetchData();
    } catch (err) {
      alert("Gagal membatalkan pesanan.");
    }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-info"></div></div>;

  return (
    <div className="riwayat-wrapper py-5">
      <div className="container" style={{ maxWidth: "800px" }}>
        <div className="d-flex align-items-center mb-4">
          <Link to="/" className="text-dark text-decoration-none me-3 fs-5">
            <i className="fa-solid fa-arrow-left"></i>
          </Link>
          <h2 className="fw-bold mb-0">Aktivitas Saya</h2>
        </div>

        <div className="riwayat-tabs shadow-sm mb-4">
          <div 
            className={`riwayat-tab-item ${activeTab === "toko" ? "active" : ""}`}
            onClick={() => setActiveTab("toko")}
          >
            <i className="fa-solid fa-bag-shopping me-2"></i> Pesanan Obat
          </div>
          <div 
            className={`riwayat-tab-item ${activeTab === "konsultasi" ? "active" : ""}`}
            onClick={() => setActiveTab("konsultasi")}
          >
            <i className="fa-solid fa-stethoscope me-2"></i> Konsultasi Dokter
          </div>
        </div>

        {activeTab === "toko" && (
          <div>
            {orders.length === 0 ? (
              <div className="text-center py-5 bg-white rounded-4 border">
                <i className="fa-solid fa-box-open fs-1 text-secondary opacity-25 mb-3"></i>
                <h5 className="text-secondary">Belum ada riwayat pesanan.</h5>
                <Link to="/toko" className="btn btn-hidoc-primary rounded-pill mt-2">Mulai Belanja</Link>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="order-card p-4 mb-4 shadow-sm">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="d-flex align-items-center gap-3">
                      <div className="branch-avatar">
                        <i className="fa-solid fa-house-medical"></i>
                      </div>
                      <div>
                        <h6 className="fw-bold mb-0">{order.Branch?.name || "HiDoc Pusat"}</h6>
                        <p className="text-secondary small mb-0">{formatDate(order.ordered_at)}</p>
                      </div>
                    </div>
                    <span className={`status-badge ${getOrderStatusClass(order.status)}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="border-top border-bottom py-3 mb-3">
                    <div className="d-flex flex-column gap-2">
                      {order.OrderItems.slice(0, 2).map((item, idx) => (
                        <div key={idx} className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-2">
                            <img 
                              src={item.Medicine?.image_url || "/source/images/default-med.png"} 
                              alt="obat" 
                              className="medicine-thumb"
                            />
                            <span className="small fw-bold text-dark">{item.Medicine?.name}</span>
                            <span className="small text-secondary">x{item.quantity}</span>
                          </div>
                          <span className="small text-secondary">Rp{(item.price_at_time * item.quantity).toLocaleString("id-ID")}</span>
                        </div>
                      ))}
                      {order.OrderItems.length > 2 && (
                        <div className="text-center small text-secondary fst-italic mt-1">
                          + {order.OrderItems.length - 2} produk lainnya
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-secondary small mb-0">Total Pembayaran</p>
                      <h5 className="fw-bold mb-0" style={{ color: "#0FA39D" }}>
                        Rp{Number(order.total_price).toLocaleString("id-ID")}
                      </h5>
                    </div>
                    <div className="d-flex flex-wrap justify-content-end gap-2">
                      {order.status === 'pending' && (
                        <button className="btn btn-sm text-white rounded-pill px-4 fw-bold shadow-sm" style={{ backgroundColor: "#28a745" }} onClick={() => handleBayar(order)}>Bayar</button>
                      )}
                      {(order.status === 'pending' || order.status === 'paid') && (
                        <button className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-bold" onClick={() => handleCancelOrder(order.id)}>Batalkan</button>
                      )}
                      <button className="btn btn-sm btn-outline-secondary rounded-pill px-4 fw-bold" onClick={() => setSelectedOrder(order)}>Detail</button>
                      {order.status === 'shipped' && (
                        <button className="btn btn-sm text-white rounded-pill px-4 fw-bold" style={{ backgroundColor: "#0FA39D" }}>Lacak</button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "konsultasi" && (
          <div>
            {consultations.length === 0 ? (
              <div className="text-center py-5 bg-white rounded-4 border">
                <i className="fa-solid fa-comments-medical fs-1 text-secondary opacity-25 mb-3"></i>
                <h5 className="text-secondary">Belum ada riwayat konsultasi.</h5>
                <Link to="/chat" className="btn btn-hidoc-primary rounded-pill mt-2">Cari Dokter</Link>
              </div>
            ) : (
              consultations.map((cons) => (
                <div key={cons.id} className="order-card p-4 mb-4 shadow-sm">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="d-flex align-items-center gap-3">
                      <img 
                        src={cons.Doctor?.profile_picture?.startsWith('http') ? cons.Doctor.profile_picture : `/source/images/${cons.Doctor?.profile_picture || 'default-doctor.png'}`} 
                        alt="Dokter" 
                        className="doctor-avatar-riwayat"
                      />
                      <div>
                        <h6 className="fw-bold mb-0">{cons.Doctor?.full_name}</h6>
                        <p className="text-secondary small mb-0">
                          {cons.Doctor?.Specialization?.name} • {formatDate(cons.created_at)}
                        </p>
                      </div>
                    </div>
                    <span className={`status-badge ${getConsultationStatusClass(cons.status)}`}>
                      {cons.status === 'waiting' ? 'Menunggu' : cons.status === 'ongoing' ? 'Berlangsung' : 'Selesai'}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center border-top pt-3 mt-2">
                    <div>
                      <p className="text-secondary small mb-0">Biaya Konsultasi</p>
                      <h6 className="fw-bold mb-0" style={{ color: "#555" }}>
                        Rp{Number(cons.consultation_fee).toLocaleString("id-ID")}
                      </h6>
                    </div>
                    <div>
                      {cons.status === 'ongoing' && (
                        <button 
                          className="btn btn-sm text-white rounded-pill px-4 fw-bold shadow-sm" 
                          style={{ backgroundColor: "#0FA39D" }}
                          onClick={() => navigate('/chat')}
                        >
                          Chat Sekarang
                        </button>
                      )}
                      {cons.status === 'completed' && (
                        <button className="btn btn-sm btn-outline-info rounded-pill px-4 fw-bold">
                          Lihat Catatan
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="custom-modal-overlay" style={{ zIndex: 1050, position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="bg-white rounded-4 shadow-lg p-4 w-100" style={{ maxWidth: "500px", maxHeight: "80vh", overflowY: "auto" }}>
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <h5 className="fw-bold mb-0">Detail Pesanan</h5>
              <button className="btn-close shadow-none" onClick={() => setSelectedOrder(null)}></button>
            </div>
            
            <div className="mb-3">
              <p className="small text-secondary mb-1">Status</p>
              <span className={`status-badge ${getOrderStatusClass(selectedOrder.status)}`}>{selectedOrder.status}</span>
            </div>
            <div className="mb-3">
              <p className="small text-secondary mb-1">Tanggal Pemesanan</p>
              <p className="fw-bold mb-0">{formatDate(selectedOrder.ordered_at)}</p>
            </div>
            <div className="mb-3">
              <p className="small text-secondary mb-1">Alamat Pengiriman</p>
              <p className="fw-medium mb-0">{selectedOrder.address_delivery}</p>
            </div>

            <h6 className="fw-bold border-bottom pb-2 mt-4 mb-3">Daftar Produk</h6>
            <div className="d-flex flex-column gap-3 mb-4">
              {selectedOrder.OrderItems.map((item, idx) => (
                <div key={idx} className="d-flex align-items-center gap-3">
                  <img src={item.Medicine?.image_url || "/source/images/default-med.png"} alt="obat" style={{ width: "50px", height: "50px", objectFit: "contain", borderRadius: "8px", border: "1px solid #eaeaea", padding: "2px" }} />
                  <div className="flex-grow-1">
                    <h6 className="fw-bold mb-0 text-dark" style={{ fontSize: "0.9rem" }}>{item.Medicine?.name}</h6>
                    <p className="text-secondary mb-0 small">{item.quantity} x Rp{Number(item.price_at_time).toLocaleString("id-ID")}</p>
                  </div>
                  <div className="fw-bold text-dark">
                    Rp{(item.price_at_time * item.quantity).toLocaleString("id-ID")}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-top pt-3 d-flex justify-content-between align-items-center">
              <span className="fw-bold text-secondary">Total Pembayaran</span>
              <h4 className="fw-bold mb-0" style={{ color: "#0FA39D" }}>Rp{Number(selectedOrder.total_price).toLocaleString("id-ID")}</h4>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiwayatTransaksi;