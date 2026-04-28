import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import ConfirmModal from '../component/ConfirmModal';
import "./AdminOverview.css";
import "./AdminDashboard.css";

const MasterProduct = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeModal, setActiveModal] = useState(null);
  const [toastMsg, setToastMsg] = useState({ show: false, message: "", type: "success" });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, id: null });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [formData, setFormData] = useState({
    name: "", category_id: "", medical_class: "bebas", 
    description: "", price: "", discount: 0, image: null
  });

  const fetchData = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        axios.get("http://localhost:5000/api/products/admin"),
        axios.get("http://localhost:5000/api/categories/flat")
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (err) {
      showToast("Gagal memuat data", "danger");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const showToast = (message, type = "success") => {
    setToastMsg({ show: true, message, type });
    setTimeout(() => setToastMsg({ show: false, message: "", type: "success" }), 3000);
  };

  const handleOpenModal = (type, data = null) => {
    if (type === "edit") {
      setFormData({ 
        id: data.id, name: data.name, category_id: data.category_id || "", 
        medical_class: data.medical_class, description: data.description || "", 
        price: data.price, discount: data.discount || 0, image: null 
      });
    } else {
      setFormData({ name: "", category_id: "", medical_class: "bebas", description: "", price: "", discount: 0, image: null });
    }
    setActiveModal(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("category_id", formData.category_id);
    data.append("medical_class", formData.medical_class);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("discount", formData.discount);
    if (formData.image) data.append("image", formData.image);

    try {
      const config = { headers: { "Content-Type": "multipart/form-data" } };
      if (activeModal === "add") {
        await axios.post("http://localhost:5000/api/products", data, config);
        showToast("Produk berhasil ditambahkan!");
      } else {
        await axios.put(`http://localhost:5000/api/products/${formData.id}`, data, config);
        showToast("Data produk diperbarui!");
      }
      setActiveModal(null);
      fetchData();
    } catch (err) {
      showToast("Terjadi kesalahan sistem", "danger");
    }
  };

  const executeDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/products/${confirmDialog.id}`);
      showToast("Produk telah dihapus", "success");
      fetchData();
    } catch (err) {
      showToast("Gagal menghapus produk", "danger");
    } finally {
      setConfirmDialog({ show: false, id: null });
    }
  };

  const renderCategoryDropdown = () => {
    const parentIds = new Set(categories.map(c => c.parent_id).filter(id => id !== null));
    const level1 = categories.filter(c => c.parent_id === null);
    let options = [];

    level1.forEach(l1 => {
      options.push(
        <option key={l1.id} value={l1.id} disabled={parentIds.has(l1.id)} className={parentIds.has(l1.id) ? "fw-bold text-secondary bg-light" : "text-dark"}>
          {parentIds.has(l1.id) ? `📁 ${l1.name} (Pilih Sub)` : `• ${l1.name}`}
        </option>
      );
      const level2 = categories.filter(c => c.parent_id === l1.id);
      level2.forEach(l2 => {
        options.push(
          <option key={l2.id} value={l2.id} disabled={parentIds.has(l2.id)} className={parentIds.has(l2.id) ? "fw-bold text-secondary bg-light" : "text-dark"}>
            {"\u00A0\u00A0\u00A0"}{parentIds.has(l2.id) ? `📂 ${l2.name} (Pilih Sub)` : `└─ ${l2.name}`}
          </option>
        );
        const level3 = categories.filter(c => c.parent_id === l2.id);
        level3.forEach(l3 => {
          options.push(<option key={l3.id} value={l3.id} className="text-dark">{"\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0"}└─ {l3.name}</option>);
        });
      });
    });
    return options;
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  
  const indexOfLastItem = itemsPerPage === "all" ? filteredProducts.length : currentPage * itemsPerPage;
  const indexOfFirstItem = itemsPerPage === "all" ? 0 : indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = itemsPerPage === "all" ? 1 : Math.ceil(filteredProducts.length / itemsPerPage);

  const renderPageNumbers = () => {
    const pages = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
      pages.push(<button key="1" className="btn btn-sm btn-light border mx-1" onClick={() => setCurrentPage(1)}>1</button>);
      if (startPage > 2) pages.push(<span key="dots1" className="mx-1 text-secondary">...</span>);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button 
          key={i} 
          className={`btn btn-sm mx-1 ${currentPage === i ? "text-white fw-bold shadow-sm" : "btn-light border"}`}
          style={{ backgroundColor: currentPage === i ? "#0FA39D" : "" }}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) pages.push(<span key="dots2" className="mx-1 text-secondary">...</span>);
      pages.push(<button key={totalPages} className="btn btn-sm btn-light border mx-1" onClick={() => setCurrentPage(totalPages)}>{totalPages}</button>);
    }

    return pages;
  };

  return (
    <div className="flex-grow-1 p-4 p-md-5 bg-nature" style={{ minHeight: "100vh", overflowY: "auto" }}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bold text-dark">Master Data Produk</h2>
          <p className="text-secondary mb-0">Kelola katalog obat dan produk kesehatan di seluruh cabang.</p>
        </div>
        <button className="btn text-white fw-bold px-4 rounded-pill shadow-sm" style={{ backgroundColor: "#0FA39D" }} onClick={() => handleOpenModal("add")}>
          <i className="fa-solid fa-plus me-2"></i> Tambah Produk
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="input-group border rounded-3 overflow-hidden bg-light" style={{ maxWidth: "350px" }}>
            <span className="input-group-text bg-transparent border-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input type="text" className="form-control border-0 bg-transparent shadow-none" placeholder="Cari nama produk..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          
          <div className="d-flex flex-wrap align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-secondary">Tampilkan:</span>
              <select
                className="form-select form-select-sm border shadow-sm fw-bold text-dark pe-4"
                style={{ width: "110px" }}
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(e.target.value === "all" ? "all" : Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={100}>100</option>
                <option value="all">Semua</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
        <div className="table-responsive">
          <table className="table table-hover mb-0 admin-table align-middle">
            <thead className="bg-light">
              <tr>
                <th className="ps-4">Produk</th>
                <th>Kategori & Golongan</th>
                <th>Harga Dasar</th>
                <th>Diskon</th>
                <th className="text-end pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-5 text-secondary">Data produk tidak ditemukan.</td></tr>
              ) : (
                currentItems.map((p) => (
                  <tr key={p.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-light rounded-3 d-flex align-items-center justify-content-center border overflow-hidden" style={{ width: "45px", height: "45px" }}>
                          <img src={p.image_url.startsWith('/uploads') ? `http://localhost:5000${p.image_url}` : p.image_url} alt="img" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.target.src = "https://cdn-icons-png.flaticon.com/512/883/883356.png"; }} />
                        </div>
                        <div>
                          <h6 className="fw-bold mb-0 text-dark">{p.name}</h6>
                          <small className="text-secondary fw-bold">ID: #{p.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex flex-column gap-1 align-items-start">
                        <span className="badge bg-light text-dark border fw-bold">{p.Category?.name || "Tanpa Kategori"}</span>
                        <span className={`badge ${p.medical_class === 'keras' ? 'bg-danger' : p.medical_class === 'bebas_terbatas' ? 'bg-primary' : p.medical_class === 'bebas' ? 'bg-success' : 'bg-secondary'}`}>
                          {p.medical_class.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td className="fw-bold text-dark">Rp {parseInt(p.price).toLocaleString('id-ID')}</td>
                    <td>{p.discount > 0 ? <span className="text-danger fw-bold">{p.discount}%</span> : <span className="text-secondary fw-bold">-</span>}</td>
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-light border me-2 shadow-none" onClick={() => handleOpenModal("edit", p)}><i className="fa-solid fa-pen-to-square"></i></button>
                      <button className="btn btn-sm btn-outline-danger shadow-none" onClick={() => setConfirmDialog({ show: true, id: p.id })}><i className="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-top d-flex justify-content-between align-items-center bg-light flex-wrap gap-3">
          <div className="d-flex align-items-center">
            <span className="small text-secondary fw-bold">Total {filteredProducts.length} data</span>
          </div>
          
          {itemsPerPage !== "all" && totalPages > 1 && (
            <div className="d-flex align-items-center">
              <button 
                className="btn btn-sm btn-light border me-1" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <i className="fa-solid fa-chevron-left"></i>
              </button>
              {renderPageNumbers()}
              <button 
                className="btn btn-sm btn-light border ms-1" 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      {(activeModal === "add" || activeModal === "edit") && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content p-0 shadow-lg rounded-4 bg-white" style={{ maxWidth: "700px", maxHeight: "90vh", display: "flex", flexDirection: "column" }}>
            <div className="p-4 border-bottom flex-shrink-0 d-flex justify-content-between">
               <h5 className="fw-bold mb-0">{activeModal === "add" ? "Tambah Produk Baru" : "Edit Data Produk"}</h5>
               <button type="button" className="btn-close shadow-none" onClick={() => setActiveModal(null)}></button>
            </div>
            <form onSubmit={handleSubmit} className="d-flex flex-column" style={{ overflow: "hidden" }}>
              <div className="p-4 overflow-auto form-container-scroll" style={{ maxHeight: "calc(90vh - 140px)" }}>
                <div className="row g-3 mb-3">
                  <div className="col-md-8">
                    <label className="small fw-bold text-secondary mb-1">Nama Produk</label>
                    <input type="text" className="form-control shadow-none" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="small fw-bold text-secondary mb-1">Golongan Obat</label>
                    <select className="form-select shadow-none" value={formData.medical_class} onChange={(e) => setFormData({ ...formData, medical_class: e.target.value })}>
                      <option value="bebas">Obat Bebas</option>
                      <option value="bebas_terbatas">Bebas Terbatas</option>
                      <option value="keras">Obat Keras</option>
                      <option value="non_obat">Non Obat/Alkes</option>
                    </select>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="small fw-bold text-secondary mb-1">Kategori (Pilih Sub Terdalam)</label>
                  <select className="form-select border-2 shadow-none" required value={formData.category_id} onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}>
                    <option value="">-- Pilih Kategori Spesifik --</option>
                    {renderCategoryDropdown()}
                  </select>
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="small fw-bold text-secondary mb-1">Harga Satuan (Rp)</label>
                    <input type="number" className="form-control shadow-none fw-bold" required min="0" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="small fw-bold text-secondary mb-1">Diskon (%)</label>
                    <input type="number" className="form-control shadow-none fw-bold" min="0" max="100" value={formData.discount} onChange={(e) => setFormData({ ...formData, discount: e.target.value })} />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="small fw-bold text-secondary mb-1">Gambar Produk</label>
                  <input type="file" className="form-control shadow-none bg-light" accept="image/*" onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })} />
                </div>
                <div className="mb-2">
                  <label className="small fw-bold text-secondary mb-1">Deskripsi Lengkap</label>
                  <textarea className="form-control shadow-none" rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
                </div>
              </div>
              <div className="p-3 border-top bg-light d-flex gap-2 flex-shrink-0" style={{ borderBottomLeftRadius: "1rem", borderBottomRightRadius: "1rem" }}>
                <button type="button" className="btn btn-outline-secondary w-50 fw-bold bg-white shadow-none" onClick={() => setActiveModal(null)}>Batal</button>
                <button type="submit" className="btn text-white w-50 fw-bold shadow-sm" style={{ backgroundColor: "#0FA39D" }}>Simpan Produk</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal show={confirmDialog.show} title="Hapus Produk?" message="Semua stok produk ini di seluruh cabang akan ikut terhapus. Lanjutkan?" onCancel={() => setConfirmDialog({ show: false, id: null })} onConfirm={executeDelete} />
      {toastMsg.show && (
        <div className={`alert alert-${toastMsg.type} shadow-lg d-flex align-items-center`} style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, borderRadius: "12px" }}>
          <i className={`fa-solid ${toastMsg.type === "success" ? "fa-circle-check text-success" : "fa-triangle-exclamation text-danger"} fs-4 me-3`}></i>
          <span className="fw-bold">{toastMsg.message}</span>
        </div>
      )}
    </div>
  );
};

export default MasterProduct;