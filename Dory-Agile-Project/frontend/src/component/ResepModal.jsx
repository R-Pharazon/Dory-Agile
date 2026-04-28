import React from 'react';

export const ResepModal = ({ resep, onClose }) => {
  if (!resep) return null;
  return (
    <div className="modal fade show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0" style={{ borderRadius: '1.2rem' }}>
          <div className="modal-header bg-teal text-white">
            <h5 className="modal-title">Detail Resep {resep.id}</h5>
            <button className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <h6>Dokter: {resep.nama_dokter}</h6>
            <hr />
            {resep.obat.map((o, i) => (
              <div key={i} className="mb-2 p-2 bg-light rounded">
                <div className="fw-bold">{o.nama}</div>
                <small className="text-muted">Dosis: {o.dosis} | Jml: {o.jumlah}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};