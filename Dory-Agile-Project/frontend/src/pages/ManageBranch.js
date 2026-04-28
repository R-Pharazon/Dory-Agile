import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import ConfirmModal from '../component/ConfirmModal';
import "./AdminOverview.css";
import "./AdminDashboard.css";

const ManageBranch = () => {
  const [admins, setAdmins] = useState([]);
  const [branches, setBranches] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeModal, setActiveModal] = useState(null);
  
  const [formData, setFormData] = useState({ id: "", email: "", password: "", branch_id: "" });
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, id: null });

  const fetchData = useCallback(async () => {
    try {
      const [adminRes, branchRes] = await Promise.all([
        axios.get("http://localhost:5000/api/branch-admins"),
        axios.get("http://localhost:5000/api/branch-admins/branches")
      ]);
      setAdmins(adminRes.data);
      setBranches(branchRes.data);
    } catch (err) {
      showToast("Gagal memuat data dari server", "danger");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (type, data = null) => {
    if (type === "edit") {
      setFormData({ id: data.id, email: data.email, password: "", branch_id: data.branch_id || "" });
    } else {
      setFormData({ id: "", email: "", password: "", branch_id: "" });
    }
    setActiveModal(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeModal === "add" && formData.password.length < 6) {
      return showToast("Password minimal 6 karakter!", "warning");
    }

    try {
      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/branch-admins", formData);
        showToast("Akun Admin Cabang berhasil dibuat!");
      } else {
        await axios.put(`http://localhost:5000/api/branch-admins/${formData.id}`, formData);
        showToast("Data akun berhasil diperbarui!");
      }
      setActiveModal(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || "Terjadi kesalahan sistem", "danger");
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmDialog({ show: true, id: id });
  };

  const executeDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/branch-admins/${confirmDialog.id}`);
      showToast("Akun telah dihapus", "success");
      fetchData();
    } catch (err) {
      showToast("Gagal menghapus data", "danger");
    } finally {
      setConfirmDialog({ show: false, id: null });
    }
  };

  const mappedAdmins = admins.map(admin => {
    const branchInfo = branches.find(b => b.id === admin.branch_id);
    return {
      ...admin,
      province: branchInfo ? branchInfo.province : "Belum Dialokasikan",
      branchName: branchInfo ? branchInfo.name : "Tidak ada cabang"
    };
  });

  const filteredAdmins = mappedAdmins.filter(a => 
    a.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.province.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.branchName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedAdmins = filteredAdmins.reduce((acc, admin) => {
    if (!acc[admin.province]) acc[admin.province] = [];
    acc[admin.province].push(admin);
    return acc;
  }, {});

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ minHeight: "100vh", overflowY: "auto" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-dark">Manajemen Admin Cabang</h2>
          <p className="text-secondary mb-0">Kelola akses akun operasional cabang berdasarkan provinsi.</p>
        </div>
        <button className="btn text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenModal("add")}>
          <i className="fa-solid fa-user-plus me-2"></i> Tambah Admin
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "400px" }}>
          <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
          <input type="text" className="form-control border-0 bg-transparent shadow-none" placeholder="Cari email, cabang, atau provinsi..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>

      {Object.keys(groupedAdmins).length === 0 ? (
        <div className="text-center py-5">
          <i className="fa-solid fa-users-slash fs-1 text-secondary opacity-25 mb-3"></i>
          <h5 className="text-secondary">Tidak ada data admin cabang yang ditemukan.</h5>
        </div>
      ) : (
        Object.keys(groupedAdmins).sort().map(province => (
          <div key={province} className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
            <div className="p-3 border-bottom d-flex align-items-center gap-2" style={{ backgroundColor: "#f8fcfc" }}>
              <i className="fa-solid fa-map-location-dot text-info"></i>
              <h6 className="fw-bold mb-0 text-dark text-uppercase tracking-wide">Provinsi {province}</h6>
              <span className="badge bg-secondary ms-auto rounded-pill">{groupedAdmins[province].length} Admin</span>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0 admin-table align-middle">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4">Email Login</th>
                    <th>Penempatan Cabang</th>
                    <th>Tgl. Terdaftar</th>
                    <th className="text-end pe-4">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedAdmins[province].map(admin => (
                    <tr key={admin.id}>
                      <td className="ps-4 fw-bold">{admin.email}</td>
                      <td>
                        <span className={`badge border px-3 ${admin.branch_id ? 'bg-success-subtle text-success border-success-subtle' : 'bg-danger-subtle text-danger border-danger-subtle'}`}>
                          {admin.branchName}
                        </span>
                      </td>
                      <td className="small text-secondary">{new Date(admin.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                      <td className="text-end pe-4">
                        <button className="btn btn-sm btn-light border me-2" onClick={() => handleOpenModal("edit", admin)}><i className="fa-solid fa-pen-to-square"></i></button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteClick(admin.id)}><i className="fa-solid fa-trash"></i></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}

      {(activeModal === "add" || activeModal === "edit") && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-4 shadow-lg rounded-4 bg-white" style={{ maxWidth: "500px" }}>
            <h5 className="fw-bold mb-4">{activeModal === "add" ? "Tambah Akun Admin" : "Edit Akun Admin"}</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Email Login</label>
                <input type="email" className="form-control" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">
                  Password {activeModal === "edit" && <span className="text-muted fw-normal">(Kosongkan jika tidak ingin diubah)</span>}
                </label>
                <input type="text" className="form-control" required={activeModal === "add"} minLength={6} placeholder={activeModal === "add" ? "Minimal 6 karakter" : "Ketik untuk mengganti password lama"} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
              </div>
              <div className="mb-4">
                <label className="small fw-bold text-secondary mb-1">Pilih Cabang Penempatan</label>
                <select className="form-select border-2" required value={formData.branch_id} onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}>
                  <option value="">-- Pilih Cabang --</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.province})</option>
                  ))}
                </select>
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-light border w-100 fw-bold" onClick={() => setActiveModal(null)}>Batal</button>
                <button type="submit" className="btn text-white w-100 fw-bold" style={{ backgroundColor: "#0FA39D" }}>Simpan Akun</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}

      <ConfirmModal 
        show={confirmDialog.show}
        title="Hapus Akun Admin?"
        message="Akun ini tidak akan bisa login lagi ke portal admin cabang. Lanjutkan?"
        onCancel={() => setConfirmDialog({ show: false, id: null })}
        onConfirm={executeDelete}
      />
    </div>
  );
};

export default ManageBranch;