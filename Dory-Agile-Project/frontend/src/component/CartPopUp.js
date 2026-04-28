import React from "react";
import { Link } from "react-router-dom";

const CartPopup = ({ showCart, setShowCart, cartItems, onRemoveItem }) => {
  const getDiscountedPrice = (price, discount) => {
    return price - (price * (discount || 0)) / 100;
  };

  const totalAmount = cartItems.reduce(
    (acc, item) =>
      acc + getDiscountedPrice(item.price, item.discount) * item.qty,
    0,
  );

  if (!showCart) {
    return (
      <button
        onClick={() => setShowCart(true)}
        className="position-fixed bottom-0 end-0 m-4 rounded-circle shadow-lg d-flex align-items-center justify-content-center border-0"
        style={{
          width: "65px",
          height: "65px",
          backgroundColor: "#0FA39D",
          color: "white",
          zIndex: 1040,
          transition: "transform 0.2s ease"
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <i className="fa-solid fa-cart-shopping fs-4"></i>
        {cartItems.length > 0 && (
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-white border-2"
            style={{ fontSize: "0.75rem", padding: "6px 8px" }}
          >
            {cartItems.length}
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      className="position-fixed bottom-0 end-0 m-4 shadow-lg bg-white rounded-4 p-3 animate__animated animate__fadeInUp"
      style={{ width: "320px", zIndex: 1040, border: "1px solid #e0e0e0" }}
    >
      <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
        <h6 className="fw-bold mb-0">Keranjang Belanja</h6>
        <button
          type="button"
          className="btn-close shadow-none"
          style={{ fontSize: "0.8rem" }}
          onClick={() => setShowCart(false)}
        ></button>
      </div>

      <div
        className="cart-items-container mb-3"
        style={{ maxHeight: "150px", overflowY: "auto" }}
      >
        {cartItems.length === 0 ? (
          <p className="text-center text-secondary small my-4">
            Keranjang masih kosong
          </p>
        ) : (
          cartItems.map((item, index) => (
            <div
              key={item.cart_item_id || index}
              className="d-flex align-items-center justify-content-between mb-2"
            >
              <div className="d-flex align-items-center gap-2">
                <img
                  src={item.image || "https://via.placeholder.com/30"}
                  alt={item.name}
                  style={{
                    width: "30px",
                    height: "30px",
                    objectFit: "contain",
                  }}
                />
                <div>
                  <div
                    className="small fw-bold text-truncate"
                    style={{ fontSize: "0.85rem", maxWidth: "180px" }}
                    title={item.name}
                  >
                    {item.name}
                  </div>
                  <div
                    className="text-secondary"
                    style={{ fontSize: "0.75rem" }}
                  >
                    {item.qty} x Rp{" "}
                    {getDiscountedPrice(
                      item.price,
                      item.discount,
                    ).toLocaleString("id-ID")}
                  </div>
                </div>
              </div>

              <button
                className="btn btn-sm text-danger p-0 ms-2 shadow-none"
                onClick={() => onRemoveItem(item.cart_item_id)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          ))
        )}
      </div>

      {cartItems.length > 0 && (
        <>
          <div
            className="d-flex justify-content-between fw-bold mb-3"
            style={{ fontSize: "0.9rem" }}
          >
            <span>Subtotal:</span>
            <span>Rp {totalAmount.toLocaleString("id-ID")}</span>
          </div>
          <Link
            to="/cart"
            onClick={() => setShowCart(false)}
            className="btn w-100 rounded-pill text-white fw-bold d-block text-center text-decoration-none py-2 shadow-sm"
            style={{ backgroundColor: "#0FA39D" }}
          >
            Lihat Keranjang
          </Link>
        </>
      )}
    </div>
  );
};

export default CartPopup;