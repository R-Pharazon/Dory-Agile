import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./PaymentConfirm.css";

const PaymentConfirm = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const grandTotal = location.state?.grandTotal || 0;
  const transactionId = location.state?.transactionId;
  const paymentMethod = location.state?.paymentMethod || {
    id: "va",
    name: "Virtual Account",
    icon: "fa-building-columns",
  };

  const [timeLeft, setTimeLeft] = useState(() => {
    const orderedAt = location.state?.orderedAt;
    if (orderedAt) {
      const orderTime = new Date(orderedAt).getTime();
      const expiryTime = orderTime + 15 * 60 * 1000;
      const remaining = Math.floor((expiryTime - Date.now()) / 1000);
      return remaining > 0 ? remaining : 0;
    }
    return 900;
  });

  const [copied, setCopied] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const [vaNumber] = useState(
    "21234822" + Math.floor(10000000 + Math.random() * 90000000),
  );

  useEffect(() => {
    if (timeLeft <= 0) {
      handleCancelPayment();
      return;
    }
    const intervalId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `00:${m}:${s}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(vaNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCheckStatus = async () => {
    setIsChecking(true);
    try {
      if (transactionId) {
        await axios.put(`http://localhost:5000/api/transactions/${transactionId}/pay`);
      }
      navigate("/riwayat-transaksi");
    } catch (err) {
      alert("Gagal memverifikasi pembayaran. Silakan coba lagi.");
      setIsChecking(false);
    }
  };

  const handleCancelPayment = async () => {
    setIsProcessing(true);
    try {
      if (transactionId) {
        await axios.delete(`http://localhost:5000/api/transactions/${transactionId}`);
      }
      navigate("/transaction-canceled");
    } catch (err) {
      alert("Gagal membatalkan transaksi. Silakan coba lagi.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="payment-confirm-wrapper py-5">
      <div className="container payment-confirm-container bg-white p-4 p-md-5 rounded-4 shadow-sm border">
        <div className="pb-3">
          <button
            onClick={() => setShowExitModal(true)}
            className="btn p-0 text-dark fw-bold border-0 bg-transparent"
            disabled={isChecking || isProcessing}
          >
            <i className="fa-solid fa-arrow-left me-2"></i> Kembali
          </button>
        </div>

        <h3 className="fw-bold text-dark mb-4">Selesaikan Pembayaran</h3>

        <div className="payment-info-alert mb-4">
          <i className="fa-solid fa-circle-info"></i>
          <span>Bayar sekarang untuk konfirmasi pesananmu.</span>
        </div>

        <div className="card border rounded-3 mb-4">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <div>
                <p className="text-secondary small mb-1">Bayar Sebelum</p>
                <h6 className="fw-bold mb-0">
                  Hari ini, {new Date(Date.now() + timeLeft * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </h6>
              </div>
              <div className="timer-box shadow-sm">{formatTime(timeLeft)}</div>
            </div>

            <div className="mb-4">
              <p
                className="text-white px-2 py-1 rounded small d-inline-block mb-1"
                style={{ backgroundColor: "#0FA39D" }}
              >
                Pembayaranmu
              </p>
              <h4 className="fw-bold">
                Rp{grandTotal.toLocaleString("id-ID")}
              </h4>
            </div>

            <div className="d-flex align-items-center gap-3 mb-4">
              <i
                className={`${paymentMethod.icon} fs-3`}
                style={{ color: "#0FA39D" }}
              ></i>
              <h5 className="fw-bold mb-0">{paymentMethod.name}</h5>
            </div>
            {paymentMethod.id === "qris" ? (
              <div className="text-center py-2">
                <p className="text-secondary small mb-3">
                  Silakan scan kode QR di bawah ini:
                </p>
                <div
                  className="qris-frame mx-auto shadow-sm border rounded-3 p-3 bg-white"
                  style={{ width: "280px" }}
                >
                  <img
                    src="/source/images/QRIS.png"
                    alt="QRIS Code"
                    className="w-100 h-auto"
                    style={{ aspectRatio: "1/1", objectFit: "contain" }}
                  />
                  <div
                    className="mt-2 fw-bold text-secondary"
                    style={{ fontSize: "0.7rem", letterSpacing: "2px" }}
                  >
                    HIDOC - PAYMENT
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-secondary small mb-2">
                  Nomor Virtual Account
                </p>
                <div className="va-number-box">
                  <span className="va-number-text">{vaNumber}</span>
                  <button className="btn-salin" onClick={handleCopy}>
                    {copied ? "Tersalin!" : "Salin"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5">
          <button 
            className="btn-cek-status shadow-sm" 
            onClick={handleCheckStatus}
            disabled={isChecking}
          >
            {isChecking ? "Memverifikasi..." : "Cek Status Pembayaran"}
          </button>
        </div>
      </div>

      {showExitModal && (
        <div className="custom-modal-overlay" style={{ zIndex: 1050 }}>
          <div className="custom-modal-content p-4 text-center shadow-lg bg-white rounded-4" style={{ maxWidth: "400px" }}>
            <i
              className="fa-solid fa-circle-exclamation text-warning mb-3"
              style={{ fontSize: "3rem" }}
            ></i>
            <h5 className="fw-bold">Batalkan Pembayaran?</h5>
            <p className="text-secondary small">
              Jika kamu keluar, transaksi ini akan dibatalkan otomatis dan stok akan dikembalikan.
            </p>
            <div className="d-flex gap-2 mt-4">
              <button
                className="btn btn-light w-100 rounded-pill fw-bold border"
                onClick={() => setShowExitModal(false)}
                disabled={isProcessing}
              >
                Lanjut Bayar
              </button>
              <button
                className="btn btn-danger w-100 rounded-pill fw-bold"
                onClick={handleCancelPayment}
                disabled={isProcessing}
              >
                {isProcessing ? "Membatalkan..." : "Ya, Batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentConfirm;