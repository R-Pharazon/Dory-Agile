import React, { useState, useEffect, useCallback } from "react";
import { Link, useOutletContext, useNavigate } from "react-router-dom";
import axios from "axios";
import "./TebusResep.css";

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

const TebusResep = () => {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("upload");
  const [selectedImage, setSelectedImage] = useState(null);
  const [resepDigital, setResepDigital] = useState([]);

  const [provinsi, setProvinsi] = useState("");
  const [alamat, setAlamat] = useState("");
  const [catatan, setCatatan] = useState("");

  const [toastMsg, setToastMsg] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(
      () => setToastMsg({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  const fetchResep = useCallback(async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/prescriptions/digital/${user.id || user._id}`);
      setResepDigital(res.data);
    } catch (err) {}
  }, [user]);

  useEffect(() => {
    fetchResep();
  }, [fetchResep]);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleSubmitUpload = async () => {
    if (!user) return showToast("Silakan login terlebih dahulu", "warning");
    if (!provinsi || !alamat) return showToast("Lengkapi provinsi dan alamat pengiriman", "warning");

    const formData = new FormData();
    formData.append("image", selectedImage);
    formData.append("userId", user.id || user._id);
    formData.append("provinsi", provinsi);
    formData.append("alamat", alamat);
    formData.append("catatan", catatan);

    try {
      await axios.post("http://localhost:5000/api/prescriptions/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      showToast("Resep fisik berhasil diunggah! Apoteker kami sedang meninjaunya.", "success");
      
      setTimeout(() => {
        setSelectedImage(null);
        setProvinsi("");
        setAlamat("");
        setCatatan("");
        setActiveTab("digital");
        fetchResep(); 
      }, 1500);
    } catch (err) {
      showToast("Gagal mengunggah resep fisik", "danger");
    }
  };

  const handleTebusObat = async (resep) => {
    try {
      let currentCart = JSON.parse(localStorage.getItem("hiDocCart") || "[]");
      const obatList = JSON.parse(resep.raw_obat);

      for (let obat of obatList) {
        const res = await axios.get(`http://localhost:5000/api/products/${obat.medicine_id}`);
        const product = res.data;
        currentCart.push({ 
          ...product, 
          qty: obat.qty,
          from_prescription_id: resep.id 
        });
      }
      localStorage.setItem("hiDocCart", JSON.stringify(currentCart));
      navigate("/cart");
    } catch (err) {
      showToast("Gagal memproses resep. Pastikan server terhubung.", "danger");
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case "Berlaku": return <span className="badge bg-success">Berlaku (Bisa Ditebus)</span>;
      case "Ditolak": return <span className="badge bg-danger">Ditolak</span>;
      case "Sedang ditinjau": return <span className="badge bg-warning text-dark">Sedang Ditinjau Admin</span>;
      case "Sudah Ditebus": return <span className="badge bg-secondary">Sudah Ditebus</span>;
      default: return <span className="badge bg-secondary">{status}</span>;
    }
  };

  return (
    <div className="tebus-resep-wrapper py-5">
      <div className="container">
        <div className="d-flex align-items-center mb-4">
          <Link to="/" className="text-dark text-decoration-none me-3 fs-5">
            <i className="fa-solid fa-arrow-left"></i>
          </Link>
          <h2 className="fw-bold mb-0">Tebus Resep</h2>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="bg-white p-4 rounded-4 shadow-sm border mb-4">
              <div className="resep-tabs shadow-sm">
                <div
                  className={`resep-tab-item ${activeTab === "upload" ? "active" : ""}`}
                  onClick={() => setActiveTab("upload")}
                >
                  <i className="fa-solid fa-camera me-2"></i> Upload Resep Fisik
                </div>
                <div
                  className={`resep-tab-item ${activeTab === "digital" ? "active" : ""}`}
                  onClick={() => setActiveTab("digital")}
                >
                  <i className="fa-solid fa-file-prescription me-2"></i> Resep
                  Digital Saya
                </div>
              </div>

              {activeTab === "upload" && (
                <div className="upload-section animate__animated animate__fadeIn">
                  <h5 className="fw-bold mb-3">Foto Resep Dokter</h5>
                  <p className="text-secondary small mb-4">
                    Pastikan foto resep terlihat jelas, terbaca, dan terdapat
                    nama dokter serta tanggal peresepan.
                  </p>

                  {!selectedImage ? (
                    <label className="upload-area d-block mb-4">
                      <input
                        type="file"
                        className="d-none"
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                      <i className="fa-solid fa-cloud-arrow-up upload-icon"></i>
                      <h6 className="fw-bold text-dark">
                        Klik untuk Upload atau Drag & Drop
                      </h6>
                      <p className="text-secondary small mb-0">
                        Format: JPG, PNG, max 5MB
                      </p>
                    </label>
                  ) : (
                    <div className="position-relative mb-4 text-center">
                      <img
                        src={URL.createObjectURL(selectedImage)}
                        alt="Preview Resep"
                        className="img-fluid rounded-3 border"
                        style={{ maxHeight: "300px" }}
                      />
                      <button
                        className="btn btn-danger position-absolute top-0 end-0 m-2 rounded-circle"
                        onClick={() => setSelectedImage(null)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  )}

                  <div className="row mb-3">
                    <div className="col-md-6 mb-3 mb-md-0">
                      <label className="fw-bold small mb-2">Provinsi Pengiriman</label>
                      <select 
                        className="form-select bg-light" 
                        value={provinsi} 
                        onChange={(e) => setProvinsi(e.target.value)}
                      >
                        <option value="">Pilih Provinsi</option>
                        {daftarProvinsi.map((prov, idx) => (
                          <option key={idx} value={prov}>{prov}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="fw-bold small mb-2">Alamat Lengkap</label>
                      <textarea
                        className="form-control bg-light"
                        rows="2"
                        placeholder="Cth: Jl. Sudirman No. 1, Medan..."
                        value={alamat}
                        onChange={(e) => setAlamat(e.target.value)}
                      ></textarea>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="fw-bold small mb-2">Catatan Tambahan (Opsional)</label>
                    <textarea
                      className="form-control bg-light"
                      rows="2"
                      placeholder="Tulis catatan untuk apoteker..."
                      value={catatan}
                      onChange={(e) => setCatatan(e.target.value)}
                    ></textarea>
                  </div>

                  <button
                    className="btn w-100 rounded-pill py-3 fw-bold text-white shadow-sm"
                    style={{
                      backgroundColor: selectedImage && provinsi && alamat ? "#0FA39D" : "#ccc",
                    }}
                    disabled={!selectedImage || !provinsi || !alamat}
                    onClick={handleSubmitUpload}
                  >
                    Kirim Resep
                  </button>
                </div>
              )}

              {activeTab === "digital" && (
                <div className="digital-section animate__animated animate__fadeIn">
                  <h5 className="fw-bold mb-4">
                    Riwayat Resep Saya
                  </h5>

                  {resepDigital.length === 0 ? (
                    <div className="text-center py-5 text-secondary">
                      <i className="fa-solid fa-file-prescription fs-1 mb-3 opacity-50"></i>
                      <p>Belum ada riwayat resep atau upload resep fisik.</p>
                    </div>
                  ) : (
                    resepDigital.map((resep) => (
                      <div key={resep.id} className={`resep-digital-card p-3 mb-3 ${resep.status === "Sudah Ditebus" ? "opacity-75 bg-light" : ""}`}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <span className="badge bg-light text-secondary border">
                            {resep.id}
                          </span>
                          {getStatusBadge(resep.status)}
                        </div>

                        <div className="d-flex align-items-center gap-3 mb-3">
                          <div className={`doctor-avatar ${resep.status === "Sudah Ditebus" ? "bg-white border text-secondary" : ""}`}>
                             {resep.id.startsWith('UPL') ? <i className="fa-solid fa-camera"></i> : resep.doctor.charAt(4)}
                          </div>
                          <div>
                            <h6 className="fw-bold mb-0">{resep.doctor}</h6>
                            <p className="text-secondary small mb-0">
                              {resep.spesialis} • {resep.tanggal}
                            </p>
                          </div>
                        </div>

                        {resep.status !== "Sedang ditinjau" && resep.status !== "Ditolak" && (
                          <div className="bg-white border p-2 rounded-3 mb-3 small">
                            <strong>Obat: </strong> {resep.obat}
                          </div>
                        )}

                        {resep.status === "Sedang ditinjau" && (
                          <div className="bg-light p-2 rounded-3 mb-3 small text-secondary fst-italic border">
                            Mohon tunggu, resep sedang divalidasi oleh apoteker kami.
                          </div>
                        )}

                        {resep.status === "Ditolak" && (
                          <div className="bg-danger-subtle text-danger p-2 rounded-3 mb-3 small fst-italic">
                            Maaf, resep fisik tidak valid atau obat tidak tersedia.
                          </div>
                        )}

                        {resep.status === "Berlaku" && (
                          <button
                            className="btn w-100 fw-bold rounded-pill"
                            style={{ backgroundColor: "#E6F5F5", color: "#0FA39D", border: "1px solid #0FA39D" }}
                            onClick={() => handleTebusObat(resep)}
                          >
                            Checkout Obat Ini
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div
              className="bg-white p-4 rounded-4 shadow-sm border position-sticky"
              style={{ top: "100px" }}
            >
              <h5 className="fw-bold mb-4 text-center">
                Cara Kerja Tebus Resep
              </h5>

              <div className="step-box">
                <div className="step-icon-wrapper">
                  <i className="fa-solid fa-camera"></i>
                </div>
                <h6 className="fw-bold">1. Upload/Pilih Resep</h6>
                <p className="text-secondary small">
                  Foto resep fisik Anda atau pilih resep dari riwayat
                  konsultasi.
                </p>
              </div>

              <div className="text-center text-secondary my-2">
                <i className="fa-solid fa-arrow-down"></i>
              </div>

              <div className="step-box">
                <div className="step-icon-wrapper">
                  <i className="fa-solid fa-user-doctor"></i>
                </div>
                <h6 className="fw-bold">2. Validasi Apoteker</h6>
                <p className="text-secondary small">
                  Apoteker kami akan mengecek ketersediaan dan validitas resep
                  serta mengarahkan ke cabang terdekat.
                </p>
              </div>

              <div className="text-center text-secondary my-2">
                <i className="fa-solid fa-arrow-down"></i>
              </div>

              <div className="step-box">
                <div className="step-icon-wrapper">
                  <i className="fa-solid fa-motorcycle"></i>
                </div>
                <h6 className="fw-bold">3. Bayar & Dikirim</h6>
                <p className="text-secondary small">
                  Lakukan pembayaran dan obat akan langsung diantar ke alamat
                  Anda.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {toastMsg.show && (
        <div
          className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center animate__animated animate__fadeInDown`}
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: 9999,
            minWidth: "300px",
            border: "none",
            borderRadius: "12px",
            fontWeight: "600",
          }}
        >
          <i
            className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : toastMsg.type === "warning" ? "fa-circle-exclamation text-warning" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}
          ></i>
          {toastMsg.message}
        </div>
      )}
    </div>
  );
};

export default TebusResep;