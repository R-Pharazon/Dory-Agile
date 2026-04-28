import React, { useState, useEffect } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import axios from "axios";

const EditProfile = () => {
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    blood_type: "",
    address: "",
  });

  const [previewImage, setPreviewImage] = useState(
    "/source/images/default-patient.png",
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    const fetchPatientData = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const userId = user.id || user._id;
        const response = await axios.get(
          `http://localhost:5000/api/patients/${userId}`,
        );
        const data = response.data;

        setFormData({
          full_name: data.full_name || "",
          email: data.User?.email || user.email || "",
          phone: data.phone || "",
          blood_type: data.blood_type || "",
          address: data.address || "",
        });

        if (data.profile_picture) {
          const picUrl = data.profile_picture.startsWith("http")
            ? data.profile_picture
            : data.profile_picture.startsWith("/uploads")
            ? `http://localhost:5000${data.profile_picture}`
            : `/source/images/${data.profile_picture}`;
          setPreviewImage(picUrl);
        }
      } catch (error) {
        setFormData((prev) => ({
          ...prev,
          full_name: user.full_name || user.name || "",
          email: user.email || "",
        }));

        const errMsg =
          error.response?.data?.message ||
          error.message ||
          "Gagal memuat data profil.";
        showToast(`Gagal memuat data: ${errMsg}`, "warning");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatientData();
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("Ukuran foto tidak boleh lebih dari 2MB.", "danger");
        return;
      }
      setSelectedFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(
      () => setToastMsg({ show: false, message: "", type: "success" }),
      4000,
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.full_name.trim()) {
      showToast("Nama lengkap tidak boleh kosong.", "danger");
      return;
    }

    if (formData.phone && formData.phone.trim() !== "") {
      const phoneRegex = /^(08|\+628|628)[0-9]{7,11}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        showToast("Format nomor HP tidak valid. Gunakan angka dengan awalan 08 atau +628 (10-14 digit).", "danger");
        return;
      }
    }

    setIsSaving(true);
    try {
      const userId = user.id || user._id;

      const payload = new FormData();
      payload.append("full_name", formData.full_name.trim());
      payload.append("phone", formData.phone.trim());
      payload.append("blood_type", formData.blood_type);
      payload.append("address", formData.address);
      if (selectedFile) {
        payload.append("profile_picture", selectedFile);
      }

      const res = await axios.put(`http://localhost:5000/api/patients/${userId}`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const savedUser = JSON.parse(localStorage.getItem("userData") || "{}");
      savedUser.full_name = formData.full_name.trim();
      savedUser.name = formData.full_name.trim();
      
      if (!savedUser.profile) {
        savedUser.profile = {};
      }
      
      savedUser.profile.full_name = formData.full_name.trim();
      
      if (res.data.profile_picture) {
        savedUser.profile.profile_picture = res.data.profile_picture;
      }
      
      localStorage.setItem("userData", JSON.stringify(savedUser));

      showToast("Profil berhasil diperbarui!", "success");
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      let errorMessage = "Gagal memperbarui profil. Silakan coba lagi.";

      if (error.response) {
        const serverMsg =
          error.response.data?.message || error.response.data?.error;
        const statusCode = error.response.status;

        if (statusCode === 400) {
          errorMessage = serverMsg || "Data yang dikirim tidak valid.";
        } else if (statusCode === 401) {
          errorMessage = "Sesi kamu sudah habis. Silakan login ulang.";
        } else if (statusCode === 403) {
          errorMessage = "Kamu tidak memiliki izin untuk mengubah profil ini.";
        } else if (statusCode === 404) {
          errorMessage = "Data pasien tidak ditemukan di server.";
        } else if (statusCode === 413) {
          errorMessage =
            "Ukuran file terlalu besar. Gunakan foto yang lebih kecil.";
        } else if (statusCode >= 500) {
          errorMessage = serverMsg
            ? `Kesalahan server: ${serverMsg}`
            : "Terjadi kesalahan pada server. Coba beberapa saat lagi.";
        } else if (serverMsg) {
          errorMessage = serverMsg;
        }
      } else if (error.request) {
        errorMessage =
          "Tidak dapat terhubung ke server. Periksa koneksi internet kamu.";
      } else {
        errorMessage = error.message || errorMessage;
      }

      showToast(errorMessage, "danger");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <div
            className="spinner-border mb-3"
            role="status"
            style={{ color: "#0FA39D" }}
          ></div>
          <p className="text-secondary">Memuat data profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container" style={{ maxWidth: "900px" }}>
        <div className="d-flex align-items-center mb-4">
          <Link to="/" className="text-dark text-decoration-none me-3 fs-5">
            <i className="fa-solid fa-arrow-left"></i>
          </Link>
          <h2 className="fw-bold mb-0">Edit Profil Saya</h2>
        </div>

        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="row g-0">
            <div className="col-md-4 bg-white border-end p-4 text-center d-flex flex-column align-items-center justify-content-center">
              <div className="position-relative mb-4">
                <img
                  src={previewImage}
                  alt="Profile Preview"
                  className="rounded-circle object-fit-cover border shadow-sm"
                  style={{ width: "160px", height: "160px", padding: "4px" }}
                  onError={(e) => {
                    e.target.src = "/source/images/default-patient.png";
                  }}
                />
                <label
                  htmlFor="profileUpload"
                  className="position-absolute bottom-0 end-0 bg-white border shadow-sm rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: "40px",
                    height: "40px",
                    cursor: "pointer",
                    color: "#0FA39D",
                  }}
                  title="Ganti foto profil"
                >
                  <i className="fa-solid fa-camera"></i>
                </label>
                <input
                  type="file"
                  id="profileUpload"
                  className="d-none"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </div>
              <h6 className="fw-bold text-dark mb-1">
                {formData.full_name || "Nama Pengguna"}
              </h6>
              <p className="text-secondary small mb-0">{formData.email}</p>
              <p className="text-muted" style={{ fontSize: "0.75rem" }}>
                Maks. ukuran foto 2MB
              </p>
            </div>

            <div className="col-md-8 bg-white p-4 p-md-5">
              <form onSubmit={handleSubmit}>
                <h5 className="fw-bold mb-4" style={{ color: "#0FA39D" }}>
                  Informasi Pribadi
                </h5>

                <div className="row g-3 mb-3">
                  <div className="col-md-12">
                    <label className="form-label small fw-bold text-secondary">
                      Nama Lengkap <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="full_name"
                      className="form-control rounded-3 py-2 shadow-none border"
                      placeholder="Masukkan nama lengkap"
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-secondary">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      className="form-control rounded-3 py-2 shadow-none border bg-light"
                      value={formData.email}
                      readOnly
                      title="Email tidak dapat diubah"
                    />
                    <small className="text-muted">
                      Email tidak dapat diubah.
                    </small>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-secondary">
                      Nomor HP / WhatsApp
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control rounded-3 py-2 shadow-none border"
                      placeholder="Contoh: 08123456789"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-secondary">
                      Golongan Darah
                    </label>
                    <select
                      name="blood_type"
                      className="form-select rounded-3 py-2 shadow-none border"
                      value={formData.blood_type}
                      onChange={handleChange}
                    >
                      <option value="">Pilih Golongan Darah</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="AB">AB</option>
                      <option value="O">O</option>
                    </select>
                  </div>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-md-12">
                    <label className="form-label small fw-bold text-secondary">
                      Alamat Lengkap
                    </label>
                    <textarea
                      name="address"
                      className="form-control rounded-3 py-2 shadow-none border"
                      rows="3"
                      placeholder="Masukkan alamat domisili saat ini"
                      value={formData.address}
                      onChange={handleChange}
                    ></textarea>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-4 fw-bold border"
                    onClick={() => navigate("/")}
                    disabled={isSaving}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn rounded-pill px-5 fw-bold text-white shadow-sm"
                    style={{ backgroundColor: "#0FA39D" }}
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        ></span>
                        Menyimpan...
                      </>
                    ) : (
                      "Simpan Perubahan"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {toastMsg.show && (
        <div
          className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`}
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: 9999,
            borderRadius: "12px",
            minWidth: "320px",
            maxWidth: "420px",
          }}
        >
          <i
            className={`fa-solid ${
              toastMsg.type === "success"
                ? "fa-circle-check text-success"
                : toastMsg.type === "warning"
                  ? "fa-triangle-exclamation text-warning"
                  : "fa-circle-xmark text-danger"
            } fs-4 me-3 flex-shrink-0`}
          ></i>
          <span className="fw-semibold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default EditProfile;