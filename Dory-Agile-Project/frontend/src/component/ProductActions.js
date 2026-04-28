import React from "react";
import "./ProductActions.css";

const ProductActions = ({ selectedProduct, onAction }) => {
  if (!selectedProduct) {
    return (
      <div className="p-4 text-center border rounded-4 bg-light text-secondary border-dashed">
        <i className="fa-solid fa-arrow-pointer mb-2 fs-4 d-block"></i>
        Pilih salah satu produk di tabel untuk mengelola data
      </div>
    );
  }

  return (
    <div className="actions-box shadow-sm rounded-4 p-4 d-flex align-items-center justify-content-between bg-white border animate__animated animate__fadeIn">
      <div className="selected-info">
        <small className="text-secondary d-block fw-bold">
          PRODUK TERPILIH
        </small>
        <h5 className="fw-bold text-dark mb-0">{selectedProduct.name}</h5>
      </div>

      <div className="action-buttons-group d-flex flex-wrap gap-2">
        <button
          className="btn btn-action edit"
          onClick={() => onAction("edit")}
        >
          <i className="fa-solid fa-pen-to-square me-2"></i> Edit
        </button>
        <button
          className="btn btn-action hapus"
          onClick={() => onAction("hapus")}
        >
          <i className="fa-solid fa-trash me-2"></i> Hapus
        </button>
        <button
          className="btn btn-action detail"
          onClick={() => onAction("detail")}
        >
          <i className="fa-solid fa-circle-info me-2"></i> Detail
        </button>
        <button
          className="btn btn-action history-jual"
          onClick={() => onAction("history-jual")}
        >
          <i className="fa-solid fa-chart-line me-2"></i> History Penjualan
        </button>
        <button
          className="btn btn-action history-beli"
          onClick={() => onAction("history-beli")}
        >
          <i className="fa-solid fa-clock-rotate-left me-2"></i> History
          Pembelian
        </button>
      </div>
    </div>
  );
};

export default ProductActions;
