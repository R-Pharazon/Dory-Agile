import React, { useState, useEffect } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import axios from "axios";

const EditDoctorProfile = () => {
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    experience_years: "",
    bio: "",
    specialization: "",
    str_number: ""
  });

  const [educations, setEducations] = useState([]);
  const [previewImage, setPreviewImage] = useState("/source/images/default-doctor.png");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });

  useEffect(() => {
    const fetchDoctorData = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const userId = user.id || user._id;
        
        const response = await axios.get(`http://localhost:5000/api/doctors/user/${userId}`);
        const data = response.data;

        setFormData({
          full_name: data.full_name || "",
          email: user.email || "",
          experience_years: data.experience_years || "",
          bio: data.bio || "",
          specialization: data.Specialization?.name || "Dokter Umum",
          str_number: data.str_number || ""
        });

        if (data.DoctorEducations && data.DoctorEducations.length > 0) {
          setEducations(data.DoctorEducations);
        } else {
          setEducations([{ degree: "", university: "", graduation_year: "" }]);
        }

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
          full_name: user.profile?.full_name || user.name || "",
          email: user.email || "",
        }));
        showToast("Gagal memuat data profil dokter.", "warning");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctorData();
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEduChange = (index, field, value) => {
    const newEducations = [...educations];
    newEducations[index][field] = value;
    setEducations(newEducations);
  };

  const handleAddEducation = () => {
    setEducations([...educations, { degree: "", university: "", graduation_year: "" }]);
  };

  const handleRemoveEducation = (index) => {
    const newEducations = educations.filter((_, i) => i !== index);
    setEducations(newEducations);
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
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.full_name.trim()) {
      showToast("Nama lengkap tidak boleh kosong.", "danger");
      return;
    }

    const validEducations = educations.filter(edu => edu.degree.trim() !== "" && edu.university.trim() !== "");

    setIsSaving(true);
    try {
      const userId = user.id || user._id;

      const payload = new FormData();
      payload.append("full_name", formData.full_name.trim());
      payload.append("experience_years", formData.experience_years);
      payload.append("bio", formData.bio);
      payload.append("educations", JSON.stringify(validEducations));

      if (selectedFile) {
        payload.append("profile_picture", selectedFile);
      }

      const res = await axios.put(`http://localhost:5000/api/doctors/${userId}/profile`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const savedUser = JSON.parse(localStorage.getItem("userData") || "{}");
      savedUser.full_name = formData.full_name.trim();
      savedUser.name = formData.full_name.trim();
      
      if (!savedUser.profile) savedUser.profile = {};
      savedUser.profile.full_name = formData.full_name.trim();
      
      if (res.data.profile_picture) {
        savedUser.profile.profile_picture = res.data.profile_picture;
      }
      
      localStorage.setItem("userData", JSON.stringify(savedUser));

      showToast("Profil medis berhasil diperbarui!", "success");
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      const errMsg = error.response?.data?.message || "Gagal memperbarui profil. Silakan coba lagi.";
      showToast(errMsg, "danger");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <div className="spinner-border mb-3" role="status" style={{ color: "#0FA39D" }}></div>
          <p className="text-secondary">Memuat data profil dokter...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ minHeight: "100vh" }}>
      <div className="d-flex align-items-center mb-4">
        <h2 className="fw-bold mb-0 text-dark">Pengaturan Profil</h2>
      </div>

      <div className="row g-4">
        <div className="col-xl-3 col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center d-flex flex-column justify-content-center align-items-center bg-white h-100">
            <div className="position-relative mb-4 mt-3">
              <img
                src={previewImage}
                alt="Profile Preview"
                className="rounded-circle object-fit-cover border shadow-sm"
                style={{ width: "160px", height: "160px", padding: "4px" }}
                onError={(e) => { e.target.src = "/source/images/default-doctor.png"; }}
              />
              <label
                htmlFor="profileUpload"
                className="position-absolute bottom-0 end-0 bg-white border shadow-sm rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "40px", height: "40px", cursor: "pointer", color: "#0FA39D" }}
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
            <h6 className="fw-bold text-dark mb-1">{formData.full_name || "Nama Dokter"}</h6>
            <p className="text-secondary small mb-0">{formData.specialization}</p>
            <p className="text-muted mt-4" style={{ fontSize: "0.75rem" }}>Maksimal ukuran file foto adalah 2MB.</p>
          </div>
        </div>

        <div className="col-xl-9 col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
            <form onSubmit={handleSubmit}>
              <h5 className="fw-bold mb-4" style={{ color: "#0FA39D" }}>Informasi Profesional</h5>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">Nama Lengkap & Gelar <span className="text-danger">*</span></label>
                  <input type="text" name="full_name" className="form-control rounded-3 py-2 shadow-none border" placeholder="Cth: dr. Andi Pratama, Sp.PD" value={formData.full_name} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">Pengalaman Praktik (Tahun)</label>
                  <input type="number" name="experience_years" className="form-control rounded-3 py-2 shadow-none border" placeholder="Cth: 5" value={formData.experience_years} onChange={handleChange} min="0" />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-secondary">Email Terdaftar</label>
                  <input type="email" className="form-control rounded-3 py-2 shadow-none border bg-light text-muted" value={formData.email} readOnly />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-secondary">Spesialisasi</label>
                  <input type="text" className="form-control rounded-3 py-2 shadow-none border bg-light fw-bold text-muted" value={formData.specialization} readOnly />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-secondary">Nomor STR</label>
                  <input type="text" className="form-control rounded-3 py-2 shadow-none border bg-light text-muted font-monospace" value={formData.str_number} readOnly />
                </div>
              </div>

              <div className="row g-3 mb-5">
                <div className="col-md-12">
                  <label className="form-label small fw-bold text-secondary">Bio / Profil Singkat</label>
                  <textarea name="bio" className="form-control rounded-3 py-2 shadow-none border" rows="4" placeholder="Ceritakan pengalaman dan keahlian Anda secara singkat..." value={formData.bio} onChange={handleChange}></textarea>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-3 border-top pt-4">
                <h5 className="fw-bold mb-0" style={{ color: "#0FA39D" }}>Riwayat Pendidikan</h5>
                <button type="button" className="btn btn-sm btn-outline-info rounded-pill fw-bold px-3" onClick={handleAddEducation}>
                  <i className="fa-solid fa-plus me-1"></i> Tambah
                </button>
              </div>

              {educations.map((edu, index) => (
                <div key={index} className="row g-2 mb-3 align-items-end p-3 bg-light rounded-3 border">
                  <div className="col-md-4">
                    <label className="form-label small fw-bold text-secondary mb-1">Gelar / Jurusan <span className="text-danger">*</span></label>
                    <input type="text" className="form-control shadow-none border bg-white" placeholder="Cth: S1 Kedokteran" value={edu.degree} onChange={(e) => handleEduChange(index, 'degree', e.target.value)} required />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label small fw-bold text-secondary mb-1">Nama Universitas <span className="text-danger">*</span></label>
                    <input type="text" className="form-control shadow-none border bg-white" placeholder="Cth: Universitas Indonesia" value={edu.university} onChange={(e) => handleEduChange(index, 'university', e.target.value)} required />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label small fw-bold text-secondary mb-1">Tahun Lulus</label>
                    <input type="number" className="form-control shadow-none border bg-white" placeholder="Cth: 2015" value={edu.graduation_year} onChange={(e) => handleEduChange(index, 'graduation_year', e.target.value)} />
                  </div>
                  <div className="col-md-1 text-center">
                    <button type="button" className="btn btn-outline-danger shadow-none w-100" onClick={() => handleRemoveEducation(index)} title="Hapus Pendidikan">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                </div>
              ))}

              {educations.length === 0 && (
                <div className="text-center p-3 bg-light rounded-3 border border-dashed text-secondary small fst-italic mb-3">
                  Belum ada data riwayat pendidikan.
                </div>
              )}

              <div className="d-flex justify-content-end gap-3 mt-4 pt-4 border-top">
                <button type="button" className="btn btn-light rounded-pill px-4 fw-bold border" onClick={() => navigate("/doctor")} disabled={isSaving}>
                  Batal
                </button>
                <button type="submit" className="btn rounded-pill px-5 fw-bold text-white shadow-sm" style={{ backgroundColor: "#0FA39D" }} disabled={isSaving}>
                  {isSaving ? <><span className="spinner-border spinner-border-sm me-2" role="status"></span> Menyimpan...</> : "Simpan Profil"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {toastMsg.show && (
        <div
          className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`}
          style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px", minWidth: "320px" }}
        >
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : toastMsg.type === "warning" ? "fa-triangle-exclamation text-warning" : "fa-circle-xmark text-danger"} fs-4 me-3 flex-shrink-0`}></i>
          <span className="fw-semibold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default EditDoctorProfile;