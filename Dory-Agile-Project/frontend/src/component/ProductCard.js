import React, { useState } from "react";
import { Link } from "react-router-dom";

const ProductCard = ({ product, onAddToCart }) => {
  const [qty, setQty] = useState(1);

  const getDiscountedPrice = (price, discount) => {
    const p = Number(price);
    const d = Number(discount || 0);
    return p - (p * d) / 100;
  };

  return (
    <div
      className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden product-card-hover"
      style={{ transition: "transform 0.2s" }}
    >
      <Link to={`/product/${product._id}`} className="text-decoration-none">
        <div
          className="position-relative d-flex align-items-center justify-content-center overflow-hidden"
          style={{
            height: "140px",
            backgroundColor: "#f8f9fa",
            cursor: "pointer",
          }}
        >
          {product.discount > 0 && (
            <span
              className="badge bg-danger position-absolute top-0 start-0 m-2 shadow-sm"
              style={{ fontSize: "0.65rem", zIndex: 1 }}
            >
              {product.discount}% OFF
            </span>
          )}
          {/* Gambar kembali utuh menyentuh atas-bawah tanpa terpotong (cover) */}
          <img
            src={product.image}
            alt={product.name}
            style={{
              height: "100%",
              width: "auto",
              maxWidth: "none",
            }}
          />
        </div>
      </Link>

      <div className="card-body d-flex flex-column p-3">
        <span
          className="badge bg-light text-secondary border mb-1 align-self-start text-truncate"
          style={{ fontSize: "0.6rem", fontWeight: "600", maxWidth: "100%" }}
        >
          {product.category}
        </span>

        <Link
          to={`/product/${product._id}`}
          className="text-decoration-none text-dark"
        >
          <h6
            className="fw-bold mb-1 text-dark hover-teal"
            style={{
              fontSize: "0.85rem",
              lineHeight: "1.2",
              cursor: "pointer",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "2.4em", 
            }}
          >
            {product.name}
          </h6>
        </Link>

        <p
          className="text-secondary mb-2"
          style={{
            fontSize: "0.75rem",
            lineHeight: "1.2",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: "2.4em", 
          }}
        >
          {product.description}
        </p>

        <div className="mt-auto mb-2">
          {product.discount > 0 ? (
            <div>
              <span
                className="text-decoration-line-through text-secondary small me-1"
                style={{ fontSize: "0.7rem" }}
              >
                Rp {Number(product.price).toLocaleString("id-ID")}
              </span>
              <span
                className="fw-bold d-block"
                style={{ color: "#0FA39D", fontSize: "0.95rem", lineHeight: "1" }}
              >
                Rp{" "}
                {getDiscountedPrice(
                  product.price,
                  product.discount,
                ).toLocaleString("id-ID")}
              </span>
            </div>
          ) : (
            <div>
              <span
                className="fw-bold d-block"
                style={{ color: "#0FA39D", fontSize: "0.95rem", lineHeight: "1" }}
              >
                Rp {Number(product.price).toLocaleString("id-ID")}
              </span>
            </div>
          )}
        </div>

        <div className="d-flex align-items-center gap-2 mb-2">
          <div className="input-group input-group-sm flex-grow-1">
            <button
              className="btn btn-outline-secondary"
              onClick={() => setQty(Math.max(1, qty - 1))}
              style={{ fontSize: '0.7rem' }}
            >
              -
            </button>
            <input
              type="text"
              className="form-control text-center px-0 fw-bold border-secondary border-opacity-25"
              value={qty}
              readOnly
              style={{ fontSize: '0.75rem' }}
            />
            <button
              className="btn btn-outline-secondary"
              onClick={() => setQty(qty + 1)}
              style={{ fontSize: '0.7rem' }}
            >
              +
            </button>
          </div>
        </div>

        <button
          className="btn w-100 rounded-pill fw-bold text-white shadow-sm mt-1 py-1"
          style={{
            backgroundColor: "#0FA39D",
            fontSize: "0.75rem",
            transition: "all 0.2s",
          }}
          onClick={() => {
            onAddToCart(product, qty);
            setQty(1);
          }}
        >
          <i className="fa-solid fa-cart-plus me-1"></i>Tambah
        </button>
      </div>
    </div>
  );
};

export default ProductCard;