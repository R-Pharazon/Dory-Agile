import React from 'react';

export const KonsultasiRow = ({ data, onShowResep }) => {
  let diagnosis = data.soap_notes || '-';
  if (diagnosis.includes('A:')) {
     const parts = diagnosis.split('A:');
     const aPart = parts[1].split('P:')[0];
     diagnosis = aPart.trim();
  }

  return (
    <tr>
      <td className="ps-4 fw-bold text-secondary small">
        {new Date(data.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
      </td>
      <td className="fw-bold text-dark">{data.Doctor?.full_name}</td>
      <td style={{ color: "#0FA39D" }} className="fw-medium small">{data.Doctor?.Specialization?.name}</td>
      <td style={{ maxWidth: '250px' }} className="text-truncate small text-secondary" title={data.soap_notes}>{diagnosis}</td>
      <td className="text-center pe-4">
        {data.Prescription ? (
          <button className="btn btn-sm btn-light border text-secondary fw-bold rounded-pill px-3 shadow-sm hover-scale" onClick={onShowResep}>
            <i className="fa-solid fa-pills me-1 text-info"></i> Lihat Resep
          </button>
        ) : (
          <span className="badge bg-light text-secondary border">Tidak ada resep</span>
        )}
      </td>
    </tr>
  );
};