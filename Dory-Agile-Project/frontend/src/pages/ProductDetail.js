import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate, useOutletContext } from "react-router-dom";
import axios from "axios";
import SuccessModal from "../component/SuccessModal";
import CartPopup from "../component/CartPopUp";
import "./ProductDetail.css";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useOutletContext();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [qty, setQty] = useState(1);

  const [cartItems, setCartItems] = useState([]);

  const [showCart, setShowCart] = useState(false);
  const [modalData, setModalData] = useState({ show: false, productName: "" });

  const expertDoctors = [
    {
      id: 1,
      name: "dr. Ahmad Hidayat",
      spesialis: "Spesialis Farmakologi",
      image: "https://via.placeholder.com/50",
    },
    {
      id: 2,
      name: "dr. Siti Aminah",
      spesialis: "Dokter Umum",
      image: "https://via.placeholder.com/50",
    },
  ];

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

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/products/${id}`);
        setProduct(res.data);

        const simRes = await axios.get(
          `http://localhost:5000/api/products?category=${res.data.category}`,
        );
        const similar = simRes.data.filter((p) => p._id !== id).slice(0, 4);
        setSimilarProducts(similar);
      } catch (err) {
        navigate("/toko");
      }
    };
    fetchProductData();
  }, [id, navigate]);

  const getDiscountedPrice = (price, discount) => {
    const p = Number(price);
    const d = Number(discount || 0);
    return p - (p * d) / 100;
  };

  const handleAddToCart = async () => {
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

  const handleRemoveFromCart = async (cartItemId) => {
    if (!cartItemId) return;
    try {
      await axios.delete(`http://localhost:5000/api/cart/item/${cartItemId}`);
      await fetchCart();
    } catch (err) {}
  };

  if (!product) return null;

  return (
    <div className="product-detail-wrapper py-5">
      <div className="container">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/toko">Toko</Link>
            </li>
            <li className="breadcrumb-item active">{product.name}</li>
          </ol>
        </nav>

        <div className="row g-5">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <div className="row g-4">
                <div className="col-md-5 text-center">
                  <div className="product-img-container p-3 bg-light rounded-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="img-fluid"
                    />
                  </div>
                </div>
                <div className="col-md-7">
                  <span className="badge bg-light text-info border mb-2">
                    {product.category}
                  </span>
                  <h2 className="fw-bold text-dark mb-3">{product.name}</h2>

                  <div className="price-section mb-4">
                    {product.discount > 0 && (
                      <span className="text-decoration-line-through text-secondary me-2">
                        Rp {Number(product.price).toLocaleString("id-ID")}
                      </span>
                    )}
                    <h3
                      className="fw-bold d-inline"
                      style={{ color: "#0FA39D" }}
                    >
                      Rp{" "}
                      {getDiscountedPrice(
                        product.price,
                        product.discount,
                      ).toLocaleString("id-ID")}
                    </h3>
                  </div>

                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="input-group" style={{ width: "120px" }}>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => setQty(Math.max(1, qty - 1))}
                      >
                        -
                      </button>
                      <input
                        type="text"
                        className="form-control text-center"
                        value={qty}
                        readOnly
                      />
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => setQty(qty + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="btn btn-hidoc-primary flex-grow-1 py-2 fw-bold text-white rounded-pill"
                      onClick={handleAddToCart}
                      style={{ backgroundColor: "#0FA39D" }}
                    >
                      <i className="fa-solid fa-cart-plus me-2"></i> Tambah ke
                      Keranjang
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h5 className="fw-bold border-bottom pb-3 mb-4">
                Informasi Produk
              </h5>

              <section className="mb-4">
                <h6 className="fw-bold text-dark">Deskripsi</h6>
                <p className="text-secondary small">{product.description}</p>
              </section>

              <section className="mb-4">
                <h6 className="fw-bold text-dark">Manfaat</h6>
                <p className="text-secondary small">
                  Digunakan untuk membantu meredakan gejala, mendukung sistem
                  imun, dan memproses pemulihan kondisi tubuh sesuai dengan
                  indikasi medis yang tertera pada kemasan.
                </p>
              </section>

              <div className="row">
                <div className="col-md-6 mb-4">
                  <h6 className="fw-bold text-dark">Dosis & Cara Pakai</h6>
                  <p className="text-secondary small">
                    Dewasa: 1 tablet, 2-3 kali sehari setelah makan. Anak-anak:
                    Sesuai petunjuk dokter.
                  </p>
                </div>
                <div className="col-md-6 mb-4">
                  <h6 className="fw-bold text-dark">Kandungan</h6>
                  <p className="text-secondary small">
                    Tiap unit mengandung zat aktif yang telah teruji secara
                    klinis untuk efektivitas terapi maksimal.
                  </p>
                </div>
              </div>

              <section className="mb-0">
                <h6 className="fw-bold text-danger">Informasi Keamanan</h6>
                <p className="text-secondary small mb-0">
                  Efek Samping: Mual, pusing, atau kantuk pada beberapa
                  individu. Jika gejala berlanjut, hubungi dokter. Simpan di
                  tempat sejuk di bawah suhu 30°C.
                </p>
              </section>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="position-sticky" style={{ top: "100px" }}>
              <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                <h6 className="fw-bold mb-3">Tanya Dokter Ahli</h6>
                <p className="text-secondary small mb-4">
                  Ragu dengan dosis atau kegunaan obat ini? Konsultasikan dengan
                  ahlinya.
                </p>

                {expertDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="d-flex align-items-center gap-3 p-2 mb-3 rounded-3 border-bottom pb-3"
                  >
                    <img
                      src={doc.image}
                      alt={doc.name}
                      className="rounded-circle"
                      style={{ width: "45px", height: "45px" }}
                    />
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-0 small">{doc.name}</h6>
                      <p
                        className="text-muted mb-0"
                        style={{ fontSize: "0.75rem" }}
                      >
                        {doc.spesialis}
                      </p>
                    </div>
                    <button
                      className="btn btn-sm btn-outline-info rounded-pill px-3 fw-bold"
                      style={{ fontSize: "0.7rem" }}
                    >
                      Chat
                    </button>
                  </div>
                ))}

                <button className="btn btn-light w-100 rounded-pill small fw-bold text-secondary border mt-2">
                  Lihat Dokter Lainnya
                </button>
              </div>

              <div className="bg-white p-3 rounded-4 border shadow-sm">
                <div className="d-flex gap-3 align-items-center">
                  <i className="fa-solid fa-shield-halved text-success fs-3"></i>
                  <div>
                    <h6 className="fw-bold mb-0 small">100% Produk Original</h6>
                    <p
                      className="text-muted small mb-0"
                      style={{ fontSize: "0.7rem" }}
                    >
                      Jaminan uang kembali jika produk palsu.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4">
          <h4 className="fw-bold mb-4">Produk Sejenis</h4>
          <div className="row g-4">
            {similarProducts.map((p) => (
              <div className="col-md-3" key={p._id}>
                <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden p-3 text-center">
                  <Link
                    to={`/product/${p._id}`}
                    className="text-decoration-none text-dark"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="img-fluid mb-3"
                      style={{ height: "120px", objectFit: "contain" }}
                    />
                    <h6 className="fw-bold small mb-1">{p.name}</h6>
                    <p className="text-info fw-bold small">
                      Rp{" "}
                      {getDiscountedPrice(p.price, p.discount).toLocaleString(
                        "id-ID",
                      )}
                    </p>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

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

export default ProductDetail;