import React, { useState, useEffect } from "react";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";
import "./PengingatObat.css";

const PengingatObat = () => {
  const { user } = useOutletContext();
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null); 
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    medicine_name: "",
    dosage: "",
    rules: "",
    times: ["08:00"]
  });

  const fetchReminders = async () => {
    if (!user) return;
    try {
      const userId = user.id || user._id;
      const res = await axios.get(`http://localhost:5000/api/reminders/${userId}`);
      setReminders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, [user]);

  const handleOpenModal = (mode, item = null) => {
    if (mode === "edit" && item) {
      setEditId(item.id);
      setFormData({
        medicine_name: item.medicine_name,
        dosage: item.dosage,
        rules: item.rules,
        times: item.reminder_times.split(", ")
      });
    } else {
      setEditId(null);
      setFormData({ medicine_name: "", dosage: "", rules: "", times: ["08:00"] });
    }
    setActiveModal(mode);
  };

  const handleToggle = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/api/reminders/${id}/toggle`);
      fetchReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/reminders/${id}`);
      fetchReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTimeChange = (index, value) => {
    const newTimes = [...formData.times];
    newTimes[index] = value;
    setFormData({ ...formData, times: newTimes });
  };

  const addTimeField = () => {
    setFormData({ ...formData, times: [...formData.times, "12:00"] });
  };

  const removeTimeField = (index) => {
    const newTimes = formData.times.filter((_, i) => i !== index);
    setFormData({ ...formData, times: newTimes });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const userId = user.id || user._id;
      const payload = {
        patient_id: userId,
        medicine_name: formData.medicine_name,
        dosage: formData.dosage,
        rules: formData.rules,
        reminder_times: formData.times.join(", ")
      };

      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/reminders", payload);
      } else {
        await axios.put(`http://localhost:5000/api/reminders/${editId}`, payload);
      }

      setActiveModal(null);
      setFormData({ medicine_name: "", dosage: "", rules: "", times: ["08:00"] });
      fetchReminders();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-info"></div></div>;

  return (
    <div className="pengingat-wrapper py-5">
      <div className="container" style={{ maxWidth: "800px" }}>
        <div className="d-flex justify-content-between align-items-center mb-5">
          <div className="d-flex align-items-center">
            <Link to="/" className="text-dark text-decoration-none me-3 fs-5">
              <i className="fa-solid fa-arrow-left"></i>
            </Link>
            <h2 className="fw-bold mb-0">Pengingat Obat</h2>
          </div>
          <button className="btn btn-hidoc-primary rounded-pill px-4" onClick={() => handleOpenModal("add")}>
            <i className="fa-solid fa-plus me-2"></i> Tambah Pengingat
          </button>
        </div>

        <div className="row g-4">
          {reminders.length === 0 ? (
            <div className="col-12 text-center py-5 bg-white rounded-4 border">
              <i className="fa-solid fa-clock-rotate-left fs-1 text-secondary opacity-25 mb-3"></i>
              <h5 className="text-secondary">Belum ada jadwal minum obat.</h5>
            </div>
          ) : (
            reminders.map((item) => (
              <div key={item.id} className="col-12">
                <div className="reminder-card p-4">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="d-flex align-items-center gap-3">
                      <div className={`med-icon-box ${!item.is_active ? 'inactive' : ''}`}>
                        <i className="fa-solid fa-pills"></i>
                      </div>
                      <div>
                        <h5 className={`fw-bold mb-1 ${!item.is_active ? 'text-secondary' : 'text-dark'}`}>
                          {item.medicine_name}
                        </h5>
                        <p className="text-secondary mb-0 small">
                          <i className="fa-solid fa-prescription-bottle me-1"></i> {item.dosage} • {item.rules}
                        </p>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      <div className="form-check form-switch">
                        <input 
                          className="form-check-input" 
                          type="checkbox" 
                          checked={item.is_active} 
                          onChange={() => handleToggle(item.id)}
                        />
                      </div>
                      <button className="btn btn-sm btn-light border-0 text-primary shadow-none" onClick={() => handleOpenModal("edit", item)}>
                        <i className="fa-solid fa-pen-to-square"></i>
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-4 d-flex justify-content-between align-items-end border-top pt-3">
                    <div className="d-flex flex-wrap gap-2">
                      {item.reminder_times.split(", ").map((time, idx) => (
                        <span key={idx} className={`time-bubble ${!item.is_active ? 'inactive' : ''}`}>
                          <i className="fa-regular fa-clock me-1"></i> {time}
                        </span>
                      ))}
                    </div>
                    <button className="btn btn-sm text-danger shadow-none" onClick={() => handleDelete(item.id)}>
                      <i className="fa-solid fa-trash"></i> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {activeModal && (
        <div className="modal-overlay d-flex align-items-center justify-content-center" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1050 }}>
          <div className="bg-white rounded-4 shadow-lg p-4" style={{ width: "100%", maxWidth: "500px" }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">{activeModal === "add" ? "Tambah Jadwal Obat" : "Edit Jadwal Obat"}</h5>
              <button className="btn-close shadow-none" onClick={() => setActiveModal(null)}></button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Nama Obat</label>
                <input type="text" className="form-control" required value={formData.medicine_name} onChange={(e) => setFormData({...formData, medicine_name: e.target.value})} placeholder="Contoh: Amoxicillin 500mg" />
              </div>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Dosis</label>
                <input type="text" className="form-control" required value={formData.dosage} onChange={(e) => setFormData({...formData, dosage: e.target.value})} placeholder="Contoh: 1 Kapsul" />
              </div>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Aturan Minum</label>
                <select className="form-select" required value={formData.rules} onChange={(e) => setFormData({...formData, rules: e.target.value})}>
                  <option value="">Pilih Aturan</option>
                  <option value="Sesudah Makan">Sesudah Makan</option>
                  <option value="Sebelum Makan">Sebelum Makan</option>
                  <option value="Saat Makan">Saat Makan</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="small fw-bold text-secondary mb-2">Waktu Minum (Jam)</label>
                {formData.times.map((time, index) => (
                  <div key={index} className="time-input-group">
                    <input type="time" className="form-control" required value={time} onChange={(e) => handleTimeChange(index, e.target.value)} />
                    {formData.times.length > 1 && (
                      <button type="button" className="btn btn-outline-danger shadow-none" onClick={() => removeTimeField(index)}>
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn btn-sm btn-light border w-100 mt-2 text-primary fw-bold shadow-none" onClick={addTimeField}>
                  <i className="fa-solid fa-plus"></i> Tambah Waktu
                </button>
              </div>

              <button type="submit" className="btn btn-hidoc-primary w-100 py-2 fw-bold rounded-pill shadow-none">
                {activeModal === "add" ? "Simpan Jadwal" : "Perbarui Jadwal"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PengingatObat;