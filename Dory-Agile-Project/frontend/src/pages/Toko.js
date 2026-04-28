import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useParams, useNavigate, useOutletContext } from "react-router-dom";
import axios from "axios";
import ProductCard from "../component/ProductCard";
import CartPopup from "../component/CartPopUp";
import SuccessModal from "../component/SuccessModal";
import "./Toko.css";

const toSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
};

const Toko = () => {
  const { categorySlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useOutletContext();  

  const [products, setProducts] = useState([]);
  const [flatCategories, setFlatCategories] = useState([]);
  const [expandedCats, setExpandedCats] = useState({});
  const [searchQuery, setSearchQuery] = useState(
    location.state?.searchQuery || "",
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(40);

  const [cartItems, setCartItems] = useState([]);

  const fetchCart = useCallback(async () => {
    if (!user) return;
    try {
      const userId = user.id || user._id;
      const res = await axios.get(`http://localhost:5000/api/cart/${userId}`);
      setCartItems(res.data);
    } catch (err) {}
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const [showCart, setShowCart] = useState(false);
  const [modalData, setModalData] = useState({ show: false, productName: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catRes = await axios.get(
          "http://localhost:5000/api/categories/flat",
        );
        setFlatCategories(catRes.data);

        const prodRes = await axios.get("http://localhost:5000/api/products");
        setProducts(prodRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categorySlug, itemsPerPage]);

  const handleAddToCart = async (product, qty) => {
    if (!user) {
      alert("Silakan login terlebih dahulu untuk mulai belanja.");
      navigate("/login");
      return;
    }
    
    try {
      const userId = user.id || user._id;
      await axios.post(`http://localhost:5000/api/cart/${userId}`, {
        medicine_id: product._id,
        quantity: qty
      });
      
      await fetchCart(); 
      
      setModalData({ show: true, productName: product.name });
      setShowCart(true);
    } catch (err) {
      alert("Gagal menambahkan barang ke keranjang.");
    }
  };

  const handleRemoveFromCart = async (indexToRemove) => {
    const itemToDelete = cartItems[indexToRemove];
    if (!itemToDelete) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/cart/item/${itemToDelete.cart_item_id}`);
      await fetchCart(); 
    } catch (err) {
      console.error("Gagal menghapus item dari keranjang");
    }
  };

  const toggleExpand = (id, e) => {
    e.stopPropagation();
    setExpandedCats((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getRootLevel1Id = (catId, flatCats) => {
    let current = flatCats.find((c) => c.id === catId);
    while (current && current.parent_id !== null) {
      const targetParentId = current.parent_id;
      current = flatCats.find((c) => c.id === targetParentId);
    }
    return current ? current.id : null;
  };

  let activeLevel1Id = null;
  if (categorySlug) {
    const activeCategory = flatCategories.find(
      (c) => toSlug(c.name) === categorySlug,
    );
    if (activeCategory) {
      activeLevel1Id = getRootLevel1Id(activeCategory.id, flatCategories);
    }
  }

  let displayLevel2Categories = [];
  if (activeLevel1Id) {
    displayLevel2Categories = flatCategories.filter(
      (c) => c.parent_id === activeLevel1Id,
    );
  } else {
    const l1Ids = flatCategories
      .filter((c) => c.parent_id === null)
      .map((c) => c.id);
    displayLevel2Categories = flatCategories.filter((c) =>
      l1Ids.includes(c.parent_id),
    );
  }

  let allowedCategoryIds = [];
  if (!categorySlug) {
    allowedCategoryIds = flatCategories.map((c) => c.id);
  } else {
    const activeCategory = flatCategories.find(
      (c) => toSlug(c.name) === categorySlug,
    );
    if (activeCategory) {
      allowedCategoryIds.push(activeCategory.id);

      const childrenLevel3 = flatCategories.filter(
        (c) => c.parent_id === activeCategory.id,
      );
      childrenLevel3.forEach((c) => allowedCategoryIds.push(c.id));

      const childrenLevel4 = flatCategories.filter((c) =>
        childrenLevel3.map((l3) => l3.id).includes(c.parent_id),
      );
      childrenLevel4.forEach((c) => allowedCategoryIds.push(c.id));
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchCategory =
      !categorySlug || allowedCategoryIds.includes(product.category_id);
    const matchSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description &&
        product.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCategory && matchSearch;
  });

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
    <div className="container py-5">
      <div className="toko-hero rounded-4 p-5 mb-4 position-relative overflow-hidden">
        <h1 className="fw-bold text-dark mb-4 position-relative z-1">
          Katalog Obat dan Kesehatan
        </h1>
        <div className="search-bar-container bg-white rounded-pill shadow-sm d-flex align-items-center p-2 position-relative z-1 w-75">
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none ms-3"
            placeholder="Cari nama atau deskripsi obat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="btn rounded-circle text-white d-flex align-items-center justify-content-center btn-search-icon">
            <i className="fa-solid fa-magnifying-glass"></i>
          </button>
        </div>
        <img
          src="/source/images/suster.png"
          alt="Ilustrasi Suster"
          className="position-absolute bottom-0 end-0 d-none d-md-block hero-suster-img"
        />
      </div>

      <div className="row">
        <div className="col-lg-3 mb-4">
          <button
            className="btn btn-light shadow-sm rounded-pill px-4 py-2 mb-4 w-100 d-flex justify-content-center align-items-center fw-bold text-secondary border"
            onClick={() => navigate("/kategori")}
          >
            <i className="fa-solid fa-arrow-left me-2"></i> Kembali ke Kategori
          </button>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-3">
              <h6 className="fw-bold mb-3 ms-2">Kategori Obat</h6>
              <ul className="sidebar-menu">
                <li
                  className={`sidebar-item ${!categorySlug ? "active" : ""}`}
                  onClick={() => navigate("/toko")}
                >
                  Semua Produk
                </li>
                {displayLevel2Categories.map((l2) => {
                  const children = flatCategories.filter(
                    (c) => c.parent_id === l2.id,
                  );
                  const hasChildren = children.length > 0;
                  const isActive = toSlug(l2.name) === categorySlug;
                  const isExpanded = expandedCats[l2.id];

                  return (
                    <React.Fragment key={l2.id}>
                      <li
                        className={`sidebar-item ${isActive ? "active" : ""}`}
                        onClick={() => navigate(`/toko/${toSlug(l2.name)}`)}
                      >
                        <span className="text-truncate">{l2.name}</span>
                        {hasChildren && (
                          <button
                            className="btn-toggle-sub"
                            onClick={(e) => toggleExpand(l2.id, e)}
                          >
                            <i
                              className={`fa-solid ${isExpanded ? "fa-chevron-down" : "fa-chevron-right"}`}
                            ></i>
                          </button>
                        )}
                      </li>
                      {hasChildren && isExpanded && (
                        <ul className="sidebar-sub-menu">
                          {children.map((l3) => {
                            const isL3Active = toSlug(l3.name) === categorySlug;
                            return (
                              <li
                                key={l3.id}
                                className={`sidebar-sub-item text-truncate ${isL3Active ? "active" : ""}`}
                                onClick={() =>
                                  navigate(`/toko/${toSlug(l3.name)}`)
                                }
                              >
                                {l3.name}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </React.Fragment>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className="col-lg-9">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0 text-dark">Daftar Produk</h5>
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-bold text-secondary">Tampilkan:</span>
              <select
                className="form-select form-select-sm border shadow-sm fw-bold text-dark pe-4"
                style={{ width: "90px" }}
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(e.target.value === "all" ? "all" : Number(e.target.value))}
              >
                <option value={20}>20</option>
                <option value={40}>40</option>
                <option value={80}>80</option>
                <option value="all">Semua</option>
              </select>
            </div>
          </div>

          <div className="row g-3">
            {currentItems.length > 0 ? (
              currentItems.map((product) => (
                <div className="col-lg-3 col-md-4 col-6" key={product._id}>
                  <ProductCard
                    product={product}
                    onAddToCart={handleAddToCart}
                  />
                </div>
              ))
            ) : (
              <div className="col-12 text-center py-5">
                <i className="fa-solid fa-box-open fs-1 text-secondary opacity-25 mb-3"></i>
                <h5 className="text-secondary">
                  Maaf, obat di kategori ini belum tersedia.
                </h5>
              </div>
            )}
          </div>

          {currentItems.length > 0 && (
            <div className="p-3 mt-4 border-top d-flex justify-content-between align-items-center bg-white rounded-4 shadow-sm border flex-wrap gap-3">
              <div className="d-flex align-items-center">
                <span className="small text-secondary fw-bold">Total {filteredProducts.length} produk</span>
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
          )}
        </div>
      </div>

      {/* CartPopup kita kirim cartItems dan onRemoveItem persis seperti versi aslimu agar tidak perlu ubah desain popup */}
      <CartPopup
        showCart={showCart}
        setShowCart={setShowCart}
        cartItems={cartItems}
        onRemoveItem={handleRemoveFromCart}
      />
      
      <SuccessModal
        show={modalData.show}
        onClose={() => setModalData({ show: false, productName: "" })}
        productName={modalData.productName}
      />
    </div>
  );
};

export default Toko;