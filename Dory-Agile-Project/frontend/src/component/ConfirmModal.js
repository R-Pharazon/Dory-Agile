import React from 'react';

const ConfirmModal = ({ show, title, message, onConfirm, onCancel }) => {
  if (!show) return null;

  return (
    <div className="admin-modal-overlay" style={{ zIndex: 10000 }}>
      <div className="admin-modal-content p-4 shadow-lg rounded-4 bg-white text-center" style={{ maxWidth: "400px", animation: "fadeIn 0.2s ease-out" }}>
        
        <div className="mb-4 mt-2">
          <div className="d-inline-flex align-items-center justify-content-center bg-danger-subtle text-danger rounded-circle mb-3" style={{ width: "80px", height: "80px" }}>
            <i className="fa-solid fa-trash-can fs-1"></i>
          </div>
          <h5 className="fw-bold text-dark mb-2">{title || "Konfirmasi Hapus"}</h5>
          <p className="text-secondary small mb-0 px-3">
            {message || "Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan."}
          </p>
        </div>

        <div className="d-flex gap-2 justify-content-center mt-4">
          <button 
            type="button" 
            className="btn btn-light border fw-bold w-100 rounded-pill" 
            onClick={onCancel}
          >
            Batal
          </button>
          <button 
            type="button" 
            className="btn btn-danger fw-bold w-100 rounded-pill shadow-sm" 
            onClick={onConfirm}
          >
            Ya, Hapus
          </button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmModal;