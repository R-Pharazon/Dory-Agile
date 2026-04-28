import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useOutletContext } from "react-router-dom";
import axios from "axios";
import "./Checkout.css";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useOutletContext();
  
  const [savedCart, setSavedCart] = useState([]);

  const { provinsi, alamat } = location.state || {};

  const [hiCoins, setHiCoins] = useState(0);
  const [useCoins, setUseCoins] = useState(false);

  useEffect(() => {
    const fetchCheckoutData = async () => {
      if (user?.role === "patient") {
        try {
          const userId = user.id || user._id;
          const [userRes, cartRes] = await Promise.all([
            axios.get(`http://localhost:5000/api/patients/${userId}`),
            axios.get(`http://localhost:5000/api/cart/${userId}`)
          ]);
          setHiCoins(userRes.data.hi_coins || 0);
          setSavedCart(cartRes.data);
        } catch (err) {}
      }
    };
    fetchCheckoutData();
  }, [user]);

  const getDiscountedPrice = (price, discount) => {
    return price - (price * (discount || 0)) / 100;
  };

  const itemTotal = savedCart.reduce(
    (acc, item) =>
      acc + getDiscountedPrice(item.price, item.discount) * item.qty,
    0,
  );
  const shippingFee = itemTotal > 0 ? 23000 : 0;
  const serviceFee = itemTotal > 0 ? 2000 : 0;

  const maxCoinsToUse = Math.min(hiCoins, itemTotal);
  const coinDiscount = useCoins ? maxCoinsToUse : 0;
  
  const grandTotal = itemTotal + shippingFee + serviceFee - coinDiscount;

  const [activeTab, setActiveTab] = useState("elektronik");
  const [selectedMethod, setSelectedMethod] = useState("");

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
      {
        id: "bca_va",
        name: "BCA Virtual Account",
        icon: "fa-solid fa-building-columns",
      },
      {
        id: "mandiri_va",
        name: "Mandiri Virtual Account",
        icon: "fa-solid fa-building-columns",
      },
      {
        id: "bni_va",
        name: "BNI Virtual Account",
        icon: "fa-solid fa-building-columns",
      },
      {
        id: "permata_va",
        name: "Permata Virtual Account",
        icon: "fa-solid fa-building-columns",
      },
    ],
    kartu: [
      {
        id: "cc_debit",
        name: "Kartu Kredit / Debit",
        icon: "fa-solid fa-credit-card",
      },
    ],
  };

  const handleBayar = async () => {
    if (!user) {
      alert("Kamu harus login terlebih dahulu untuk melakukan pembayaran.");
      navigate("/login");
      return;
    }

    if (selectedMethod) {
      let methodDetail = null;
      Object.values(paymentData).forEach((category) => {
        const found = category.find((m) => m.id === selectedMethod);
        if (found) methodDetail = found;
      });

      const prescriptionItem = savedCart.find(item => item.from_prescription_id);
      const prescriptionId = prescriptionItem ? prescriptionItem.from_prescription_id : null;

      try {
        const userId = user.id || user._id;
        const payload = {
          userId: userId,
          items: savedCart,
          totalAmount: grandTotal,
          paymentMethod: methodDetail.name,
          shippingFee,
          serviceFee,
          discount: coinDiscount,
          address: alamat || "Alamat Default",
          province: provinsi || "DKI Jakarta",
          prescription_id: prescriptionId 
        };

        const res = await axios.post("http://localhost:5000/api/transactions", payload);

        await axios.delete(`http://localhost:5000/api/cart/clear/${userId}`);

        navigate("/payment-confirm", {
          state: {
            grandTotal: grandTotal,
            paymentMethod: methodDetail,
            transactionId: res.data.transactionId || res.data._id,
            orderedAt: res.data.ordered_at
          },
        });
      } catch (err) {
        alert(err.response?.data?.message || "Terjadi kesalahan saat menghubungi server pembayaran. Coba lagi.");
      }
    }
  };

  return (
    <div className="checkout-wrapper py-4">
      <div className="container checkout-container">
        <div className="pb-3">
          <Link to="/cart" className="text-dark text-decoration-none fw-bold">
            <i className="fa-solid fa-arrow-left me-2"></i> Kembali
          </Link>
        </div>

        <div className="checkout-card shadow-sm mb-4">
          <div className="p-4 border-bottom bg-white">
            <h6 className="fw-bold mb-3">
              <i className="fa-solid fa-location-dot me-2 text-danger"></i> Alamat Pengiriman
            </h6>
            <div className="p-3 bg-light rounded-3 border">
              {provinsi && alamat ? (
                <>
                  <p className="mb-1 fw-bold text-dark">{user?.profile?.full_name || user?.email}</p>
                  <p className="mb-0 text-secondary small">{alamat}</p>
                  <p className="mb-0 text-secondary small fw-medium">Provinsi {provinsi}</p>
                </>
              ) : (
                <p className="mb-0 text-danger small"><i className="fa-solid fa-circle-exclamation me-1"></i> Alamat belum diatur dari keranjang.</p>
              )}
            </div>
          </div>
        </div>

        <div className="checkout-card shadow-sm mb-5">
          <div className="p-4 border-bottom">
            <div className="d-flex justify-content-between mb-1">
              <span className="text-secondary small">Total Tagihan</span>
              <span className="text-secondary small">
                Rp
                {(itemTotal + shippingFee + serviceFee).toLocaleString("id-ID")}
              </span>
            </div>
            {useCoins && (
              <div className="d-flex justify-content-between mb-1">
                <span className="text-success small">Potongan Hi-Coins</span>
                <span className="text-success small">-Rp{coinDiscount.toLocaleString("id-ID")}</span>
              </div>
            )}
            <div className="d-flex justify-content-between fw-bold">
              <span>Pembayaranmu</span>
              <span style={{ color: "#0FA39D" }}>
                Rp{grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <div className="p-4 border-bottom bg-light bg-opacity-10">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="d-flex align-items-center gap-3">
                <i
                  className="fa-solid fa-coins fs-3"
                  style={{ color: "#0FA39D" }}
                ></i>
                <div>
                  <div className="fw-bold" style={{ fontSize: "0.95rem" }}>
                    Saldo Hi-Coins
                  </div>
                  <div
                    className="text-secondary"
                    style={{ fontSize: "0.85rem" }}
                  >
                    {hiCoins.toLocaleString("id-ID")} Koin
                  </div>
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

            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-3">
                <i
                  className="fa-solid fa-wallet fs-3"
                  style={{ color: "#0FA39D" }}
                ></i>
                <div>
                  <div className="fw-bold" style={{ fontSize: "0.95rem" }}>
                    Saldo Hi-Wallet
                  </div>
                  <div
                    className="text-secondary"
                    style={{ fontSize: "0.85rem" }}
                  >
                    Rp0
                  </div>
                </div>
              </div>
              <div className="form-check form-switch m-0 p-0">
                <input
                  className="form-check-input custom-switch m-0"
                  type="checkbox"
                  role="switch"
                  disabled
                />
              </div>
            </div>
          </div>

          <div className="checkout-tabs">
            <div
              className={`checkout-tab-item ${activeTab === "elektronik" ? "active" : ""}`}
              onClick={() => setActiveTab("elektronik")}
            >
              Uang Elektronik
            </div>
            <div
              className={`checkout-tab-item ${activeTab === "virtual" ? "active" : ""}`}
              onClick={() => setActiveTab("virtual")}
            >
              Virtual Account
            </div>
            <div
              className={`checkout-tab-item ${activeTab === "kartu" ? "active" : ""}`}
              onClick={() => setActiveTab("kartu")}
            >
              Kartu Kredit
            </div>
          </div>

          <div className="payment-list-container">
            {paymentData[activeTab].map((method) => (
              <label key={method.id} className="payment-item">
                <div className="payment-icon-box shadow-sm">
                  <i className={method.icon} style={{ color: "#0FA39D" }}></i>
                </div>
                <div className="flex-grow-1">
                  <div className="payment-label">{method.name}</div>
                </div>
                <input
                  type="radio"
                  name="paymentMethod"
                  className="payment-radio form-check-input"
                  checked={selectedMethod === method.id}
                  onChange={() => setSelectedMethod(method.id)}
                />
              </label>
            ))}
          </div>

          <div className="p-4 bg-white border-top">
            <button
              className="btn w-100 rounded-pill py-3 fw-bold shadow-sm"
              disabled={!selectedMethod}
              onClick={handleBayar}
              style={{
                backgroundColor: selectedMethod ? "#0FA39D" : "#e0e0e0",
                color: "#fff",
                border: "none",
                fontSize: "1.05rem",
              }}
            >
              Bayar Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;