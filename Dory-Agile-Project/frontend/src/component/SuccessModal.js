import React from "react";

const SuccessModal = ({ show, onClose, productName }) => {
  if (!show) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content border-0 rounded-4 shadow">
          <div className="modal-header border-0 pb-0 justify-content-end">
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>
          <div className="modal-body text-center pb-5 pt-0">
            <div className="mb-3">
              <i
                className="fa-solid fa-circle-check"
                style={{ color: "#0FA39D", fontSize: "4rem" }}
              ></i>
            </div>
            <h4 className="fw-bold mb-2">Berhasil!</h4>
            <p className="text-secondary mb-0">
              <strong>{productName}</strong> berhasil ditambahkan ke keranjang
              belanja Anda.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
