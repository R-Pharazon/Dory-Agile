import React from "react";
import { Link } from "react-router-dom";
import "./TransactionCanceled.css";

const TransactionCanceled = () => {
  return (
    <div className="canceled-wrapper d-flex align-items-center justify-content-center">
      <div
        className="text-center p-5 bg-white rounded-4 shadow-sm border"
        style={{ maxWidth: "450px" }}
      >
        <div className="icon-canceled-circle mb-4">
          <i className="fa-solid fa-xmark"></i>
        </div>
        <h3 className="fw-bold text-dark">Transaksi Dibatalkan</h3>
        <p className="text-secondary mb-5">
          Pesananmu telah dibatalkan. Jangan ragu untuk melihat-lihat produk
          kami kembali jika kamu berubah pikiran.
        </p>
        <Link
          to="/toko"
          className="btn btn-hidoc-primary w-100 rounded-pill py-3 fw-bold text-decoration-none text-white"
        >
          Kembali ke Beranda Toko
        </Link>
      </div>
    </div>
  );
};

export default TransactionCanceled;