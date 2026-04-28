import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import ConfirmModal from '../component/ConfirmModal';
import "./AdminOverview.css";
import "./AdminDashboard.css";

const MasterCategory = () => {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeModal, setActiveModal] = useState(null);
  const [iconType, setIconType] = useState("font-awesome");
  const [formData, setFormData] = useState({ name: "", icon_class: "", description: "", parent_id: "", image_file: null });
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, id: null });

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/categories/flat");
      setCategories(res.data);
    } catch (err) {
      showToast("Gagal memuat data", "danger");
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (type, data = null) => {
    if (type === "edit") {
      setFormData({ 
        id: data.id, name: data.name, icon_class: data.icon_class || "", 
        description: data.description || "", parent_id: data.parent_id || "",
        image_file: null 
      });
      setIconType(data.icon_class && data.icon_class.startsWith('/uploads') ? "upload" : "font-awesome");
    } else {
      setFormData({ name: "", icon_class: "", description: "", parent_id: "", image_file: null });
      setIconType("font-awesome");
    }
    setActiveModal(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("parent_id", formData.parent_id);
    
    if (iconType === "font-awesome") {
      data.append("icon_class", formData.icon_class);
      data.append("remove_image", "true");
    } else {
      if (formData.image_file) data.append("image", formData.image_file);
      data.append("icon_class", "");
    }

    try {
      const config = { headers: { "Content-Type": "multipart/form-data" } };
      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/categories", data, config);
        showToast("Kategori ditambahkan!");
      } else {
        await axios.put(`http://localhost:5000/api/categories/${formData.id}`, data, config);
        showToast("Kategori diperbarui!");
      }
      setActiveModal(null);
      fetchCategories();
    } catch (err) {
      showToast(err.response?.data?.message || "Terjadi kesalahan", "danger");
    }
  };

  const executeDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/categories/${confirmDialog.id}`);
      showToast("Kategori berhasil dihapus!", "success");
      fetchCategories();
    } catch (err) {
      showToast(err.response?.data?.message || "Gagal menghapus", "danger");
    } finally {
      setConfirmDialog({ show: false, id: null });
    }
  };

  const level1Categories = categories.filter(c => c.parent_id === null);
  const parentOptions = categories.filter(c => {
    if (c.parent_id === null) return true; 
    const parent = categories.find(p => p.id === c.parent_id);
    if (parent && parent.parent_id === null) return true; 
    return false;
  });

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ minHeight: "100vh", overflowY: "auto" }}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bold text-dark">Master Kategori Produk</h2>
          <p className="text-secondary mb-0">Kelola hierarki etalase kategori apotek.</p>
        </div>
        <button className="btn text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenModal("add")}>
          <i className="fa-solid fa-plus me-2"></i> Tambah Kategori
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "350px" }}>
          <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
          <input type="text" className="form-control border-0 bg-transparent shadow-none" placeholder="Cari nama kategori..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>

      {level1Categories.length === 0 ? (
        <div className="text-center py-5">
          <i className="fa-solid fa-tags fs-1 text-secondary opacity-25 mb-3"></i>
          <h5 className="text-secondary">Belum ada kategori utama.</h5>
        </div>
      ) : (
        level1Categories.map(l1 => {
          const l2s = categories.filter(c => c.parent_id === l1.id);
          let treeItems = [l1];
          l2s.forEach(l2 => {
            treeItems.push(l2);
            const l3s = categories.filter(c => c.parent_id === l2.id);
            treeItems.push(...l3s);
          });

          const filteredTreeItems = treeItems.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
          
          if (searchTerm && filteredTreeItems.length === 0) return null;

          const itemsToDisplay = searchTerm ? filteredTreeItems : treeItems;

          return (
            <div key={l1.id} className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
              <div className="p-3 border-bottom d-flex align-items-center gap-3" style={{ backgroundColor: "#f8fcfc" }}>
                <div className="bg-white rounded-circle d-flex align-items-center justify-content-center icon-brand-color shadow-sm" style={{ width: "35px", height: "35px", zIndex: 2 }}>
                  {l1.icon_class && l1.icon_class.startsWith('/uploads') ? (
                    <img src={`http://localhost:5000${l1.icon_class}`} alt="" style={{ width: "20px", height: "20px", objectFit: "contain" }} />
                  ) : (
                    <i className={`fa-solid ${l1.icon_class || 'fa-tag'}`}></i>
                  )}
                </div>
                <h6 className="fw-bold mb-0 text-dark text-uppercase">{l1.name}</h6>
                <span className="badge bg-secondary ms-auto rounded-pill fw-bold">{itemsToDisplay.length} Item</span>
              </div>
              <div className="table-responsive">
                <table className="table table-hover mb-0 admin-table align-middle">
                  <thead className="bg-light">
                    <tr>
                      <th className="ps-4">Struktur Kategori</th>
                      <th>Level</th>
                      <th className="text-end pe-4">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsToDisplay.map(item => {
                      let indent = item.parent_id === l1.id ? 30 : (item.parent_id !== null && item.id !== l1.id ? 60 : 0);
                      if (searchTerm) indent = 0;
                      let levelText = item.parent_id === null ? "Level 1" : (categories.find(c => c.id === item.parent_id)?.parent_id === null ? "Level 2" : "Level 3");
                      
                      return (
                        <tr key={item.id}>
                          <td className="ps-4">
                            <div className="d-flex align-items-center" style={{ paddingLeft: `${indent}px` }}>
                              {indent > 0 && <i className="fa-solid fa-arrow-turn-up text-secondary opacity-50 me-2" style={{ transform: "rotate(90deg)" }}></i>}
                              <div className="me-2 d-inline-flex align-items-center justify-content-center" style={{ width: "24px", zIndex: 2 }}>
                                {item.icon_class && item.icon_class.startsWith('/uploads') ? (
                                  <img src={`http://localhost:5000${item.icon_class}`} alt="" style={{ width: "18px", height: "18px", objectFit: "contain" }} />
                                ) : (
                                  <i className={`fa-solid ${item.icon_class || 'fa-tag'} small icon-brand-color`}></i>
                                )}
                              </div>
                              <span className={indent === 0 ? "fw-bold text-dark" : "fw-bold text-secondary"}>{item.name}</span>
                            </div>
                          </td>
                          <td><span className="badge bg-light text-secondary border fw-bold">{levelText}</span></td>
                          <td className="text-end pe-4">
                            <button className="btn btn-sm btn-light border me-2 shadow-none" onClick={() => handleOpenModal("edit", item)}><i className="fa-solid fa-pen-to-square"></i></button>
                            <button className="btn btn-sm btn-outline-danger shadow-none" onClick={() => setConfirmDialog({ show: true, id: item.id })}><i className="fa-solid fa-trash"></i></button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })
      )}

      {activeModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-4 shadow-lg rounded-4 bg-white" style={{ maxWidth: "500px" }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">{activeModal === "add" ? "Tambah Kategori" : "Edit Kategori"}</h5>
              <button type="button" className="btn-close shadow-none" onClick={() => setActiveModal(null)}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Nama Kategori</label>
                <input type="text" className="form-control shadow-none" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              
              <div className="mb-3">
                <label className="small fw-bold text-secondary mb-1">Induk Kategori</label>
                <select className="form-select shadow-none" value={formData.parent_id} onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}>
                  <option value="">Kategori Utama (Level 1)</option>
                  {parentOptions.filter(p => p.id !== formData.id).map(p => (
                    <option key={p.id} value={p.id}>{p.parent_id === null ? `📂 ${p.name}` : `└─ ${p.name}`}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="small fw-bold text-secondary d-block mb-2">Pilih Tipe Ikon</label>
                <div className="d-flex bg-light p-1 rounded-3 border">
                  <button 
                    type="button" 
                    className={`btn w-50 fw-bold border-0 rounded-2 py-2 ${iconType === 'font-awesome' ? 'bg-white shadow-sm' : 'text-secondary bg-transparent'}`} 
                    style={{ transition: 'all 0.2s ease', color: iconType === 'font-awesome' ? '#0FA39D' : 'inherit' }}
                    onClick={() => setIconType("font-awesome")}
                  >
                    <i className="fa-solid fa-icons me-2"></i> Font Awesome
                  </button>
                  <button 
                    type="button" 
                    className={`btn w-50 fw-bold border-0 rounded-2 py-2 ${iconType === 'upload' ? 'bg-white shadow-sm' : 'text-secondary bg-transparent'}`} 
                    style={{ transition: 'all 0.2s ease', color: iconType === 'upload' ? '#0FA39D' : 'inherit' }}
                    onClick={() => setIconType("upload")}
                  >
                    <i className="fa-solid fa-cloud-arrow-up me-2"></i> Upload Gambar
                  </button>
                </div>
              </div>

              {iconType === "font-awesome" ? (
                <div className="mb-3">
                  <label className="small fw-bold text-secondary mb-1">FA Icon Class</label>
                  <input type="text" className="form-control shadow-none" placeholder="Contoh: fa-pills" value={formData.icon_class} onChange={(e) => setFormData({ ...formData, icon_class: e.target.value })} />
                </div>
              ) : (
                <div className="mb-3">
                  <label className="small fw-bold text-secondary mb-1">Upload Ikon</label>
                  <input type="file" className="form-control shadow-none bg-light" accept="image/*" onChange={(e) => setFormData({ ...formData, image_file: e.target.files[0] })} />
                </div>
              )}

              <div className="mb-4">
                <label className="small fw-bold text-secondary mb-1">Deskripsi</label>
                <textarea className="form-control shadow-none" rows="2" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-light border w-100 fw-bold shadow-none" onClick={() => setActiveModal(null)}>Batal</button>
                <button type="submit" className="btn text-white w-100 fw-bold shadow-sm" style={{ backgroundColor: "#0FA39D" }}>Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal show={confirmDialog.show} title="Hapus Kategori?" message="Hapus kategori ini secara permanen?" onCancel={() => setConfirmDialog({ show: false, id: null })} onConfirm={executeDelete} />
      
      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default MasterCategory;