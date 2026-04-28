import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useOutletContext } from "react-router-dom";
import axios from "axios";
import "./Checkout.css";

const PayConsultation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useOutletContext();
  
  const [doctor, setDoctor] = useState(null);
  const [hiCoins, setHiCoins] = useState(0);
  const [useCoins, setUseCoins] = useState(false);
  const [activeTab, setActiveTab] = useState("elektronik");
  const [selectedMethod, setSelectedMethod] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const docRes = await axios.get(`http://localhost:5000/api/doctors/${id}`);
        setDoctor(docRes.data);

        if (user?.role === "patient") {
          const userId = user.id || user._id;
          const userRes = await axios.get(`http://localhost:5000/api/patients/${userId}`);
          setHiCoins(userRes.data.hi_coins || 0);
        }
      } catch (err) {
        navigate("/tanya-dokter");
      }
    };
    fetchData();
  }, [id, user, navigate]);

  const getProfilePicUrl = (picPath) => {
    if (!picPath) return "/source/images/default-doctor.png";
    if (picPath.startsWith("http")) return picPath;
    if (picPath.startsWith("/uploads")) return `http://localhost:5000${picPath}`;
    return `/source/images/${picPath}`;
  };

  const paymentData = {
    elektronik: [
      { id: "qris", name: "QRIS", icon: "fa-solid fa-qrcode" },
      { id: "gopay", name: "GoPay", icon: "fa-brands fa-google-pay" },
      { id: "shopeepay", name: "ShopeePay", icon: "fa-solid fa-bag-shopping" },
      { id: "dana", name: "DANA", icon: "fa-solid fa-wallet" },
      { id: "ovo", name: "OVO", icon: "fa-solid fa-circle-o" },
      { id: "linkaja", name: "LinkAja", icon: "fa-solid fa-link" },
      { id: "astrapay", name: "AstraPay", icon: "fa-solid fa-a" },
    ],
    virtual: [
      { id: "bca_va", name: "BCA Virtual Account", icon: "fa-solid fa-building-columns" },
      { id: "mandiri_va", name: "Mandiri Virtual Account", icon: "fa-solid fa-building-columns" },
      { id: "bni_va", name: "BNI Virtual Account", icon: "fa-solid fa-building-columns" },
      { id: "permata_va", name: "Permata Virtual Account", icon: "fa-solid fa-building-columns" },
    ],
    kartu: [
      { id: "cc_debit", name: "Kartu Kredit / Debit", icon: "fa-solid fa-credit-card" },
    ],
  };

  if (!doctor) return null;

  const sessionFee = Number(doctor.price_per_session);
  const serviceFee = 2000;
  const maxCoinsToUse = Math.min(hiCoins, sessionFee);
  const coinDiscount = useCoins ? maxCoinsToUse : 0;
  const grandTotal = sessionFee + serviceFee - coinDiscount;

  const handleBayar = async () => {
    if (!user) {
      alert("Kamu harus login terlebih dahulu.");
      navigate("/login");
      return;
    }

    if (selectedMethod) {
      let methodDetail = null;
      Object.values(paymentData).forEach((category) => {
        const found = category.find((m) => m.id === selectedMethod);
        if (found) methodDetail = found;
      });

      try {
        const dummyTransactionId = "CONS-" + Math.floor(Math.random() * 1000000);
        
        navigate("/payment-confirm", {
          state: {
            grandTotal: grandTotal,
            paymentMethod: methodDetail,
            transactionId: dummyTransactionId,
            orderedAt: new Date().toISOString(),
            isConsultation: true,
            doctorId: doctor.id
          },
        });
      } catch (err) {
        alert("Terjadi kesalahan saat memproses pembayaran.");
      }
    }
  };

  return (
    <div className="checkout-wrapper py-4 min-vh-100 bg-light">
      <div className="container checkout-container" style={{ maxWidth: "800px" }}>
        <div className="pb-3">
          <Link to={`/tanya-dokter/${id}`} className="text-dark text-decoration-none fw-bold">
            <i className="fa-solid fa-arrow-left me-2"></i> Batal
          </Link>
        </div>

        <div className="checkout-card shadow-sm mb-4">
          <div className="p-4 border-bottom bg-white">
            <h6 className="fw-bold mb-3">Detail Konsultasi</h6>
            <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 border">
              <img 
                src={getProfilePicUrl(doctor.profile_picture)} 
                alt="doctor" 
                className="rounded-circle object-fit-cover" 
                style={{ width: "50px", height: "50px" }} 
              />
              <div>
                <h6 className="fw-bold mb-0 text-dark">{doctor.full_name}</h6>
                <p className="mb-0 text-secondary small">{doctor.Specialization?.name}</p>
                <span className="badge bg-success bg-opacity-10 text-success mt-1 border border-success border-opacity-25">Sesi 60 Menit</span>
              </div>
            </div>
          </div>

          <div className="p-4 border-bottom">
            <div className="d-flex justify-content-between mb-1">
              <span className="text-secondary small">Biaya Konsultasi</span>
              <span className="text-secondary small">Rp {sessionFee.toLocaleString("id-ID")}</span>
            </div>
            <div className="d-flex justify-content-between mb-1">
              <span className="text-secondary small">Biaya Layanan</span>
              <span className="text-secondary small">Rp {serviceFee.toLocaleString("id-ID")}</span>
            </div>
            {useCoins && (
              <div className="d-flex justify-content-between mb-1">
                <span className="text-success small">Potongan Hi-Coins</span>
                <span className="text-success small">-Rp {coinDiscount.toLocaleString("id-ID")}</span>
              </div>
            )}
            <div className="d-flex justify-content-between fw-bold mt-2 pt-2 border-top">
              <span>Total Pembayaran</span>
              <span style={{ color: "#0FA39D" }}>Rp {grandTotal.toLocaleString("id-ID")}</span>
            </div>
          </div>

          <div className="p-4 border-bottom bg-light bg-opacity-10">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="d-flex align-items-center gap-3">
                <i className="fa-solid fa-coins fs-3" style={{ color: "#0FA39D" }}></i>
                <div>
                  <div className="fw-bold" style={{ fontSize: "0.95rem" }}>Saldo Hi-Coins</div>
                  <div className="text-secondary" style={{ fontSize: "0.85rem" }}>{hiCoins.toLocaleString("id-ID")} Koin</div>
                </div>
              </div>
              <div className="form-check form-switch m-0 p-0">
                <input
                  className="form-check-input custom-switch m-0"
                  type="checkbox"
                  role="switch"
                  checked={useCoins}
                  onChange={(e) => setUseCoins(e.target.checked)}
                  disabled={hiCoins === 0}
                />
              </div>
            </div>
          </div>

          <div className="checkout-tabs">
            <div className={`checkout-tab-item ${activeTab === "elektronik" ? "active" : ""}`} onClick={() => setActiveTab("elektronik")}>Uang Elektronik</div>
            <div className={`checkout-tab-item ${activeTab === "virtual" ? "active" : ""}`} onClick={() => setActiveTab("virtual")}>Virtual Account</div>
            <div className={`checkout-tab-item ${activeTab === "kartu" ? "active" : ""}`} onClick={() => setActiveTab("kartu")}>Kartu Kredit</div>
          </div>

          <div className="payment-list-container">
            {paymentData[activeTab].map((method) => (
              <label key={method.id} className="payment-item">
                <div className="payment-icon-box shadow-sm"><i className={method.icon} style={{ color: "#0FA39D" }}></i></div>
                <div className="flex-grow-1"><div className="payment-label">{method.name}</div></div>
                <input type="radio" name="paymentMethod" className="payment-radio form-check-input" checked={selectedMethod === method.id} onChange={() => setSelectedMethod(method.id)} />
              </label>
            ))}
          </div>

          <div className="p-4 bg-white border-top">
            <button
              className="btn w-100 rounded-pill py-3 fw-bold shadow-sm"
              disabled={!selectedMethod}
              onClick={handleBayar}
              style={{ backgroundColor: selectedMethod ? "#0FA39D" : "#e0e0e0", color: "#fff", border: "none", fontSize: "1.05rem" }}
            >
              Bayar & Mulai Chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayConsultation;