import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./KategoriBelanja.css";

const KategoriBelanja = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [mainCategories, setMainCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/categories");
        setMainCategories(res.data);
        if (res.data.length > 0) setActiveTab(res.data[0].name);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const toSlug = (text) => {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  };

  const goToToko = (categoryName) => {
    navigate(`/toko/${toSlug(categoryName)}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim() === "") return;
    navigate("/toko", { state: { searchQuery } });
  };

  const activeCategoryData = mainCategories.find(cat => cat.name === activeTab);
  const currentSubData = activeCategoryData?.subCategories || [];

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-info" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4 mb-5">
      <form onSubmit={handleSearch} className="mb-5">
        <div className="input-group shadow-sm rounded-pill overflow-hidden border">
          <input
            type="text"
            className="form-control border-0 px-4 py-3 shadow-none"
            placeholder="Example: Covid - 19, vitamin C or Redoxon"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="input-group-text bg-white border-0 text-secondary pe-3">
            <i className="fa-solid fa-magnifying-glass"></i>
          </span>
          <button
            className="btn px-4 fw-bold text-white btn-search-hidoc"
            type="submit"
          >
            Cari
          </button>
        </div>
      </form>

      <h4 className="fw-bold mb-4">Belanja sesuai Kategori</h4>

      <div className="position-relative mb-5">
        <div className="kategori-scroll d-flex gap-4">
          {mainCategories.map((cat, index) => (
            <div
              key={index}
              className="kategori-wrapper kategori-item text-center"
              onClick={() => setActiveTab(cat.name)}
            >
              <div className={`kategori-circle shadow-sm mx-auto d-flex align-items-center justify-content-center rounded-circle ${activeTab === cat.name ? "active" : ""}`} style={{ zIndex: 2 }}>
                {cat.icon && cat.icon.startsWith('/uploads') ? (
                    <img src={`http://localhost:5000${cat.icon}`} alt="" style={{ width: "35px", height: "35px", objectFit: "contain" }} />
                ) : (
                    <i className={`fa-solid ${cat.icon || 'fa-tag'} fs-4`}></i>
                )}
              </div>
              <p className={`fw-medium small mt-2 mb-0 ${activeTab === cat.name ? "text-dark fw-bold" : "text-secondary"}`}>
                {cat.name}
              </p>
            </div>
          ))}
        </div>
      </div>

      <hr className="mb-5 text-secondary opacity-25" />

      {activeTab && (
        <h4 className="fw-bold mb-4" style={{ color: "#0FA39D" }}>
          {activeTab}
        </h4>
      )}

      <div className="row g-5">
        {currentSubData.map((group, idx) => (
          <div className="col-md-6 mb-4" key={idx}>
            <div 
              className="subkategori-title d-flex align-items-center fw-bold mb-3 fs-5 hover-teal-title"
              onClick={() => goToToko(group.title)}
            >
              <div className="subkategori-icon-wrapper shadow-sm rounded-circle d-flex align-items-center justify-content-center me-3 text-white" style={{ zIndex: 2 }}>
                {group.icon && group.icon.startsWith('/uploads') ? (
                    <img src={`http://localhost:5000${group.icon}`} alt="" style={{ width: "20px", height: "20px", objectFit: "contain" }} />
                ) : (
                    <i className={`fa-solid ${group.icon || 'fa-tag'}`}></i>
                )}
              </div>
              {group.title}
            </div>
            <div className="row subkategori-list ms-5">
              {group.items.map((item, itemIdx) => (
                <div className="col-12 mb-2" key={itemIdx}>
                  <p
                    className="mb-0 text-secondary hover-teal"
                    onClick={() => goToToko(item)}
                  >
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KategoriBelanja;