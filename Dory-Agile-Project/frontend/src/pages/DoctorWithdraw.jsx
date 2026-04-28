import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";

const DoctorWithdraw = () => {
  const { user } = useOutletContext();
  const [availableBalance, setAvailableBalance] = useState(0);
  const [withdrawals, setWithdrawals] = useState([]);
  
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });

  const fetchFinance = async () => {
    try {
      const userId = user?.id || user?._id;
      if (userId) {
        const res = await axios.get(`http://localhost:5000/api/doctors/${userId}/finance`);
        setAvailableBalance(res.data.availableBalance || 0);
        setWithdrawals(res.data.withdrawals || []);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinance();
  }, [user]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3500);
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const amountNum = Number(withdrawAmount);
    
    if (!selectedBank || !accountNumber || !withdrawAmount) {
      showToast("Harap lengkapi semua data formulir penarikan.", "danger");
      return;
    }
    if (amountNum < 50000) {
      showToast("Minimal penarikan dana adalah Rp 50.000", "danger");
      return;
    }
    if (amountNum > availableBalance) {
      showToast("Saldo tidak mencukupi untuk penarikan ini.", "danger");
      return;
    }

    setSubmitting(true);
    try {
      const userId = user?.id || user?._id;
      await axios.post(`http://localhost:5000/api/doctors/${userId}/withdraw`, {
        amount: amountNum,
        bank_name: selectedBank,
        account_number: accountNumber
      });

      showToast(`Berhasil! Permintaan penarikan Rp ${amountNum.toLocaleString("id-ID")} sedang diproses.`, "success");
      setWithdrawAmount("");
      setAccountNumber("");
      setSelectedBank("");
      
      fetchFinance(); 
    } catch (error) {
      showToast(error.response?.data?.message || "Gagal memproses penarikan dana.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex-grow-1 p-5 d-flex justify-content-center"><div className="spinner-border text-info"></div></div>;
  }

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ maxHeight: "100vh", overflowY: "auto" }}>
      <div className="mb-4">
        <h2 className="fw-bold text-dark mb-1">Tarik Dana (Withdraw)</h2>
        <p className="text-secondary">Pindahkan penghasilan Anda ke rekening bank pribadi kapan saja.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white h-100 d-flex flex-column justify-content-center">
            <div className="bg-light rounded-circle mx-auto d-flex align-items-center justify-content-center mb-3" style={{ width: "80px", height: "80px" }}>
              <i className="fa-solid fa-sack-dollar fs-1" style={{ color: "#0FA39D" }}></i>
            </div>
            <p className="text-secondary fw-bold mb-1">Saldo Dapat Ditarik</p>
            <h1 className="fw-bold text-dark mb-4">Rp {availableBalance.toLocaleString("id-ID")}</h1>
            <p className="small text-muted border-top pt-3 mt-auto">
              <i className="fa-solid fa-clock-rotate-left me-1"></i> Proses pencairan memakan waktu 1x24 jam kerja.
            </p>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h6 className="fw-bold mb-4 border-bottom pb-3">Formulir Penarikan Bank</h6>
            <form onSubmit={handleWithdraw}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary">Pilih Bank Tujuan</label>
                <select 
                  className="form-select bg-light border-0 shadow-none" 
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                >
                  <option value="">-- Pilih Bank --</option>
                  <option value="BCA">Bank BCA</option>
                  <option value="Mandiri">Bank Mandiri</option>
                  <option value="BNI">Bank BNI</option>
                  <option value="BRI">Bank BRI</option>
                  <option value="BSI">Bank Syariah Indonesia (BSI)</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold text-secondary">Nomor Rekening</label>
                <input 
                  type="number" 
                  className="form-control bg-light border-0 shadow-none" 
                  placeholder="Contoh: 1234567890" 
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
                <small className="text-muted" style={{ fontSize: "0.7rem" }}>Pastikan nama rekening sesuai dengan nama profil dokter Anda.</small>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-bold text-secondary">Nominal Penarikan (Rp)</label>
                <div className="input-group mb-1">
                  <span className="input-group-text bg-light border-0 fw-bold">Rp</span>
                  <input 
                    type="number" 
                    className="form-control bg-light border-0 shadow-none fs-5 fw-bold text-dark" 
                    placeholder="Min. 50000" 
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline-info fw-bold bg-light border-0" onClick={() => setWithdrawAmount(availableBalance)}>
                    Tarik Semua
                  </button>
                </div>
                <small className="text-danger fw-medium" style={{ fontSize: "0.75rem" }}>*Minimal penarikan adalah Rp 50.000</small>
              </div>

              <button 
                type="submit" 
                className={`btn w-100 py-3 fw-bold text-white rounded-pill shadow-sm ${availableBalance < 50000 ? 'disabled' : ''}`}
                style={{ backgroundColor: availableBalance < 50000 ? "#ccc" : "#0FA39D" }}
                disabled={availableBalance < 50000 || submitting}
              >
                {submitting ? "Memproses..." : (availableBalance < 50000 ? "Saldo Belum Mencukupi" : "Kirim Permintaan Tarik Dana")}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 mt-4 overflow-hidden">
        <div className="p-4 border-bottom bg-white">
          <h6 className="mb-0 fw-bold">Riwayat Penarikan Dana</h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="bg-light">
              <tr>
                <th className="ps-4 py-3 text-secondary small">Tanggal</th>
                <th className="text-secondary small">Bank</th>
                <th className="text-secondary small">No. Rekening</th>
                <th className="text-secondary small">Status</th>
                <th className="text-end pe-4 text-secondary small">Nominal (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {withdrawals.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4 text-secondary">Belum ada riwayat penarikan.</td></tr>
              ) : (
                withdrawals.map(w => (
                  <tr key={w.id}>
                    <td className="ps-4 text-secondary small">
                      {new Date(w.requested_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="fw-medium text-dark small">{w.bank_name}</td>
                    <td className="text-secondary small">{w.account_number}</td>
                    <td>
                      <span className={`badge rounded-pill ${
                        w.status === 'approved' ? 'bg-success bg-opacity-10 text-success border border-success' : 
                        w.status === 'rejected' ? 'bg-danger bg-opacity-10 text-danger border border-danger' : 
                        'bg-warning bg-opacity-10 text-warning border border-warning'
                      }`}>
                        {w.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-end pe-4 fw-bold text-dark">
                      Rp {Number(w.amount).toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center animate__animated animate__fadeInDown`} style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 9999, borderRadius: "12px", minWidth: "300px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default DoctorWithdraw;