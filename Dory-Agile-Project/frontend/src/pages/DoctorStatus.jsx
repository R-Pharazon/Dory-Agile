import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import "./AdminOverview.css";

const dayOrder = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const DoctorStatus = () => {
  const { user } = useOutletContext();
  const [schedules, setSchedules] = useState([]);
  const [doctorId, setDoctorId] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [activeModal, setActiveModal] = useState(null);
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  
  const [formData, setFormData] = useState({ id: null, hari: "Senin", jam_mulai: "08:00", jam_selesai: "12:00", kuota_pasien: 10 });

  const fetchSchedules = async () => {
    try {
      const userId = user?.id || user?._id;
      if (userId) {
        const res = await axios.get(`http://localhost:5000/api/schedules/user/${userId}`);
        setDoctorId(res.data.doctorId);
        
        const sorted = res.data.schedules.sort((a, b) => {
          if (dayOrder.indexOf(a.hari) !== dayOrder.indexOf(b.hari)) {
            return dayOrder.indexOf(a.hari) - dayOrder.indexOf(b.hari);
          }
          return a.jam_mulai.localeCompare(b.jam_mulai);
        });
        
        setSchedules(sorted);
      }
    } catch (error) {
      showToast("Gagal mengambil jadwal.", "danger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, [user]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (type, data = null) => {
    if (type === "edit" && data) {
      setFormData({
        id: data.id,
        hari: data.hari,
        jam_mulai: data.jam_mulai.substring(0, 5),
        jam_selesai: data.jam_selesai.substring(0, 5),
        kuota_pasien: data.kuota_pasien
      });
    } else {
      setFormData({ id: null, hari: "Senin", jam_mulai: "08:00", jam_selesai: "12:00", kuota_pasien: 10 });
    }
    setActiveModal(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/schedules", {
          doctor_id: doctorId,
          ...formData
        });
        showToast("Jadwal baru berhasil ditambahkan!", "success");
      } else {
        await axios.put(`http://localhost:5000/api/schedules/${formData.id}`, formData);
        showToast("Jadwal berhasil diperbarui!", "success");
      }
      setActiveModal(null);
      fetchSchedules();
    } catch (error) {
      showToast("Gagal menyimpan jadwal.", "danger");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus jadwal ini?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/schedules/${id}`);
      showToast("Jadwal berhasil dihapus.", "success");
      fetchSchedules();
    } catch (error) {
      showToast("Gagal menghapus jadwal.", "danger");
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/schedules/${id}/toggle`);
      fetchSchedules();
    } catch (error) {
      showToast("Gagal mengubah status.", "danger");
    }
  };

  if (loading) return <div className="flex-grow-1 p-5 d-flex justify-content-center"><div className="spinner-border text-info"></div></div>;

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ minHeight: "100vh" }}>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
        <div>
          <h2 className="fw-bold text-dark mb-1">Manajemen Status Praktik</h2>
          <p className="text-secondary mb-0">Atur jadwal rutin mingguan dan matikan status jika Anda berhalangan hadir.</p>
        </div>
        <button className="btn text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenModal("add")}>
          <i className="fa-solid fa-plus me-2"></i> Tambah Jadwal
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th className="ps-4 py-3">Hari Praktik</th>
                <th>Jam Mulai</th>
                <th>Jam Selesai</th>
                <th className="text-center">Kuota Pasien</th>
                <th className="text-center">Status / Libur</th>
                <th className="text-end pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-5 text-secondary">Belum ada jadwal praktik.</td></tr>
              ) : (
                schedules.map((s) => (
                  <tr key={s.id} className={s.status === 'Libur' ? 'bg-light opacity-75' : ''}>
                    <td className="ps-4 fw-bold text-dark">{s.hari}</td>
                    <td className="fw-medium text-secondary">{s.jam_mulai.substring(0, 5)} WIB</td>
                    <td className="fw-medium text-secondary">{s.jam_selesai.substring(0, 5)} WIB</td>
                    <td className="text-center fw-bold">{s.kuota_pasien}</td>
                    <td className="text-center">
                      <div className="form-check form-switch d-flex justify-content-center m-0">
                        <input 
                          className="form-check-input shadow-none" 
                          type="checkbox" 
                          role="switch" 
                          checked={s.status === 'Aktif'}
                          onChange={() => handleToggleStatus(s.id)}
                          style={{ cursor: "pointer" }}
                        />
                      </div>
                      <small className={`fw-bold mt-1 d-block ${s.status === 'Aktif' ? 'text-success' : 'text-danger'}`}>
                        {s.status}
                      </small>
                    </td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-light border me-2 shadow-none" onClick={() => handleOpenModal("edit", s)}>
                        <i className="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger shadow-none" onClick={() => handleDelete(s.id)}>
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-4 shadow-lg rounded-4 bg-white" style={{ maxWidth: "450px" }}>
            <div className="d-flex justify-content-between mb-4">
              <h5 className="fw-bold mb-0">{activeModal === "add" ? "Tambah Jadwal Praktik" : "Edit Jadwal Praktik"}</h5>
              <button type="button" className="btn-close shadow-none" onClick={() => setActiveModal(null)}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Hari</label>
                <select className="form-select bg-light border-0 shadow-none" value={formData.hari} onChange={(e) => setFormData({...formData, hari: e.target.value})}>
                  {dayOrder.map(hari => <option key={hari} value={hari}>{hari}</option>)}
                </select>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="small fw-bold text-secondary mb-1">Jam Mulai</label>
                  <input type="time" className="form-control bg-light border-0 shadow-none" required value={formData.jam_mulai} onChange={(e) => setFormData({...formData, jam_mulai: e.target.value})} />
                </div>
                <div className="col-6">
                  <label className="small fw-bold text-secondary mb-1">Jam Selesai</label>
                  <input type="time" className="form-control bg-light border-0 shadow-none" required value={formData.jam_selesai} onChange={(e) => setFormData({...formData, jam_selesai: e.target.value})} />
                </div>
              </div>
              <div className="mb-4">
                <label className="small fw-bold text-secondary mb-1">Batas Kuota Pasien / Sesi</label>
                <input type="number" className="form-control bg-light border-0 shadow-none" min="1" max="100" required value={formData.kuota_pasien} onChange={(e) => setFormData({...formData, kuota_pasien: e.target.value})} />
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-light border w-100 fw-bold shadow-none" onClick={() => setActiveModal(null)}>Batal</button>
                <button type="submit" className="btn text-white w-100 fw-bold shadow-sm" style={{ backgroundColor: "#0FA39D" }}>Simpan Jadwal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center animate__animated animate__fadeInDown`} style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 9999, borderRadius: "12px", minWidth: "300px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default DoctorStatus;