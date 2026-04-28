import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import axios from "axios";
import "./Cart.css";

const daftarProvinsi = [
  "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Jambi", "Sumatera Selatan", 
  "Bengkulu", "Lampung", "Kepulauan Bangka Belitung", "Kepulauan Riau", "DKI Jakarta", 
  "Jawa Barat", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Banten", "Bali", 
  "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah", 
  "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara", 
  "Sulawesi Tengah", "Sulawesi Selatan", "Sulawesi Tenggara", "Gorontalo", "Sulawesi Barat", 
  "Maluku", "Maluku Utara", "Papua Barat", "Papua", "Papua Selatan", "Papua Tengah", 
  "Papua Pegunungan", "Papua Barat Daya"
];

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useOutletContext();
  const [cartItems, setCartItems] = useState([]);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState("");
  const [alamatLengkap, setAlamatLengkap] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const userId = user.id || user._id;
      const res = await axios.get(`http://localhost:5000/api/cart/${userId}`);
      setCartItems(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    const fetchSuggested = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/products");
        setSuggestedProducts(res.data.slice(-8));
      } catch (err) {
        console.error(err);
      }
    };
    fetchSuggested();
  }, []);

  const handleKurang = async (cartItemId, currentQty) => {
    if (currentQty <= 1) return;
    try {
      await axios.put(`http://localhost:5000/api/cart/item/${cartItemId}`, { quantity: currentQty - 1 });
      fetchCart();
    } catch (err) {}
  };

  const handleTambah = async (cartItemId, currentQty) => {
    try {
      await axios.put(`http://localhost:5000/api/cart/item/${cartItemId}`, { quantity: currentQty + 1 });
      fetchCart();
    } catch (err) {}
  };

  const handleHapus = async (cartItemId, fromPrescriptionId) => {
    try {
      if (fromPrescriptionId) {
        const itemsToDelete = cartItems.filter(item => item.from_prescription_id === fromPrescriptionId);
        await Promise.all(itemsToDelete.map(item => axios.delete(`http://localhost:5000/api/cart/item/${item.cart_item_id}`)));
      } else {
        await axios.delete(`http://localhost:5000/api/cart/item/${cartItemId}`);
      }
      fetchCart();
    } catch (err) {}
  };

  const handleAddSuggested = async (prod) => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const userId = user.id || user._id;
      await axios.post(`http://localhost:5000/api/cart/${userId}`, {
        medicine_id: prod._id,
        quantity: 1
      });
      fetchCart();
    } catch (err) {}
  };

  const handleCheckout = () => {
    if (cartItems.length > 0) {
      if (!selectedProvince || !alamatLengkap) {
        alert("Mohon lengkapi provinsi dan alamat pengiriman Anda.");
        return;
      }
      navigate("/checkout", {
        state: {
          provinsi: selectedProvince,
          alamat: alamatLengkap
        }
      });
    }
  };

  const getDiscountedPrice = (price, discount) => {
    return price - (price * (discount || 0)) / 100;
  };

  const originalItemTotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.qty,
    0,
  );

  const totalDiscountAmount = cartItems.reduce(
    (acc, item) => acc + ((item.price * (item.discount || 0)) / 100) * item.qty,
    0,
  );

  const finalItemTotal = originalItemTotal - totalDiscountAmount;
  const shippingFee = finalItemTotal > 0 ? 23000 : 0;
  const serviceFee = finalItemTotal > 0 ? 2000 : 0;
  const grandTotal = finalItemTotal + shippingFee + serviceFee;

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border text-info"></div></div>;
  }

  return (
    <div className="container py-4 mb-5">
      <div className="row g-4">
        <div className="col-lg-8">
          <Link
            to="/toko"
            className="btn btn-light shadow-sm rounded-pill px-4 py-2 mb-4 d-inline-flex align-items-center text-dark text-decoration-none fw-medium"
          >
            <i className="fa-solid fa-arrow-left me-2"></i> Kembali ke Toko
          </Link>

          <h5 className="fw-bold mb-3 text-dark">Daftar Pesanan</h5>

          {cartItems.length === 0 ? (
            <div className="text-center py-5 bg-light rounded-4 border border-dashed mb-4">
              <i className="fa-solid fa-cart-shopping fs-1 text-secondary opacity-25 mb-3"></i>
              <h5 className="text-secondary">Keranjang belanja Anda kosong</h5>
              <Link
                to="/toko"
                className="btn btn-hidoc-primary rounded-pill mt-2"
              >
                Mulai Belanja
              </Link>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.cart_item_id} className="cart-item-card p-3 mb-3 shadow-sm">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="d-flex gap-3">
                    <div
                      className="bg-light rounded p-2 d-flex align-items-center justify-content-center"
                      style={{ width: "85px", height: "85px" }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                        }}
                      />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">{item.name}</h6>
                      <p className="text-secondary mb-0 small">
                        {item.unit || "Per Unit"} 
                        {item.from_prescription_id && <span className="badge bg-warning text-dark ms-2 border">Paket Resep</span>}
                      </p>

                      <h6 className="fw-bold mt-2" style={{ color: "#0FA39D" }}>
                        {item.discount > 0 && (
                          <span
                            className="text-decoration-line-through text-secondary small me-2"
                            style={{ fontSize: "0.75rem" }}
                          >
                            Rp {item.price.toLocaleString("id-ID")}
                          </span>
                        )}
                        Rp{" "}
                        {getDiscountedPrice(
                          item.price,
                          item.discount,
                        ).toLocaleString("id-ID")}
                      </h6>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <button
                      className="btn-trash"
                      onClick={() => handleHapus(item.cart_item_id, item.from_prescription_id)}
                    >
                      <i className="fa-regular fa-trash-can"></i>
                    </button>
                    <div className="d-flex align-items-center border rounded-3 p-1 bg-white">
                      {item.from_prescription_id ? (
                        <span className="qty-value px-3 text-secondary bg-light rounded" style={{ cursor: "not-allowed" }}>{item.qty}</span>
                      ) : (
                        <>
                          <button
                            className="qty-control-btn border-0"
                            onClick={() => handleKurang(item.cart_item_id, item.qty)}
                          >
                            -
                          </button>
                          <span className="qty-value">{item.qty}</span>
                          <button
                            className="qty-control-btn border-0"
                            onClick={() => handleTambah(item.cart_item_id, item.qty)}
                          >
                            +
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {cartItems.length > 0 && (
            <div className="info-pesanan-box p-4 rounded-4 mt-4">
              <h6 className="fw-bold mb-3">
                <i className="fa-solid fa-circle-info me-2 text-info"></i>{" "}
                Informasi & Aturan Pakai
              </h6>
              <div className="row g-3">
                <div className="col-md-6 border-end border-2 border-white">
                  <small className="fw-bold text-dark d-block mb-1">
                    Panduan Konsumsi
                  </small>
                  <p className="small text-secondary mb-0">
                    Konsumsi obat sesuai dosis pada kemasan. Hindari penggunaan
                    berlebih tanpa resep dokter.
                  </p>
                </div>
                <div className="col-md-6">
                  <small className="fw-bold text-dark d-block mb-1">
                    Penyimpanan
                  </small>
                  <p className="small text-secondary mb-0">
                    Simpan di suhu ruangan (dibawah 30°C) dan jauhkan dari
                    jangkauan anak-anak.
                  </p>
                </div>
              </div>
            </div>
          )}

          <h6 className="fw-bold mt-5 mb-3">Sering Dibeli Berbarengan</h6>
          <div className="suggested-carousel-wrapper">
            <div className="suggested-scroll-container pb-3">
              {suggestedProducts.map((prod) => (
                <div
                  key={prod._id}
                  className="suggested-card p-3 shadow-sm d-flex flex-column h-100"
                >
                  <Link
                    to={`/product/${prod._id}`}
                    className="text-decoration-none text-dark flex-grow-1"
                  >
                    <div
                      className="text-center mb-2"
                      style={{ height: "70px", cursor: "pointer" }}
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        style={{ height: "100%", objectFit: "contain" }}
                      />
                    </div>
                    <p
                      className="fw-bold mb-1 text-truncate small hover-teal"
                      title={prod.name}
                      style={{ cursor: "pointer" }}
                    >
                      {prod.name}
                    </p>
                    <p className="text-info small mb-3 fw-bold">
                      Rp {prod.price.toLocaleString()}
                    </p>
                  </Link>
                  <button
                    className="btn btn-sm w-100 rounded-pill text-white fw-bold mt-auto"
                    style={{ backgroundColor: "#0FA39D", fontSize: "0.75rem" }}
                    onClick={() => handleAddSuggested(prod)}
                  >
                    + Tambah
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="position-sticky" style={{ top: "100px" }}>
            <div className="mb-4">
              <h6 className="fw-bold mb-2 small text-dark">
                Promo / Kode Diskon
              </h6>
              <div className="input-group shadow-sm rounded-3 overflow-hidden border bg-white">
                <input
                  type="text"
                  className="form-control border-0 shadow-none px-3 py-2"
                  placeholder="Masukkan kode promo"
                />
                <button
                  className="btn btn-light border-start text-secondary fw-medium px-4"
                  type="button"
                >
                  Terapkan
                </button>
              </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h6 className="fw-bold mb-3">Ringkasan Pembayaran</h6>

              <div className="d-flex justify-content-between mb-2 small text-secondary">
                <span>
                  Subtotal ({cartItems.reduce((acc, i) => acc + i.qty, 0)} Item)
                </span>
                <span>Rp {originalItemTotal.toLocaleString("id-ID")}</span>
              </div>
              {totalDiscountAmount > 0 && (
                <div className="d-flex justify-content-between mb-2 small text-success fw-medium">
                  <span>Total Diskon</span>
                  <span>-Rp {totalDiscountAmount.toLocaleString("id-ID")}</span>
                </div>
              )}

              <div className="d-flex justify-content-between mb-2 small text-secondary">
                <span>Total Pengiriman</span>
                <span>Rp {shippingFee.toLocaleString("id-ID")}</span>
              </div>
              <div className="d-flex justify-content-between mb-3 small text-secondary">
                <span>Biaya Layanan</span>
                <span>Rp {serviceFee.toLocaleString("id-ID")}</span>
              </div>

              <div className="dashed-divider"></div>

              <div className="d-flex justify-content-between align-items-center mb-4">
                <span className="fw-bold">Total Tagihan</span>
                <h5 className="fw-bold mb-0" style={{ color: "#0FA39D" }}>
                  Rp {grandTotal.toLocaleString("id-ID")}
                </h5>
              </div>

              <div className="alamat-box p-3 rounded-3 mb-4 border bg-white">
                <h6 className="fw-bold small mb-3">
                  <i className="fa-solid fa-location-dot me-2 text-danger"></i> Alamat Pengiriman
                </h6>
                <div className="mb-3">
                  <label className="small text-secondary fw-bold mb-1">Provinsi</label>
                  <select 
                    className="form-select form-select-sm bg-light" 
                    value={selectedProvince}
                    onChange={(e) => setSelectedProvince(e.target.value)}
                  >
                    <option value="">Pilih Provinsi...</option>
                    {daftarProvinsi.map((prov, idx) => (
                      <option key={idx} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="small text-secondary fw-bold mb-1">Alamat Lengkap</label>
                  <textarea
                    className="form-control form-control-sm bg-light"
                    rows="2"
                    placeholder="Cth: Jl. Blok A, Lantai 2, Pagar Hitam..."
                    value={alamatLengkap}
                    onChange={(e) => setAlamatLengkap(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <button
                className="btn w-100 rounded-pill text-white fw-bold py-3 shadow-sm"
                style={{
                  backgroundColor: cartItems.length === 0 || !selectedProvince || !alamatLengkap ? "#ccc" : "#0FA39D",
                }}
                disabled={cartItems.length === 0 || !selectedProvince || !alamatLengkap}
                onClick={handleCheckout}
              >
                Pilih Pembayaran
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;