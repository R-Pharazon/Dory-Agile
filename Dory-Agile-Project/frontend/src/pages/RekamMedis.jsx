import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';
import { KonsultasiRow } from '../component/KonsultasiRow';
import { ResepModal } from '../component/ResepModal';

const RekamMedis = () => {
  const { user } = useOutletContext();
  const [data, setData] = useState([]);
  const [activeResep, setActiveResep] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) {
      const userId = user.id || user._id;
      axios.get(`http://localhost:5000/api/consultations/user/${userId}`)
        .then(res => setData(res.data))
        .catch(err => {});
    }
  }, [user]);

  const handleShowResep = (consultation) => {
    if (consultation.Prescription) {
      setActiveResep({
        id: consultation.Prescription.id,
        nama_dokter: consultation.Doctor?.full_name,
        medicine_details: consultation.Prescription.medicine_details
      });
    }
  };

  const filteredKonsul = data.filter(k => {
    const docName = k.Doctor?.full_name || '';
    const diagnosis = k.soap_notes || '';
    return docName.toLowerCase().includes(search.toLowerCase()) ||
           diagnosis.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <main className="container py-5 mb-5">
      <header className="mb-4">
        <h2 className="fw-bold text-dark">Rekam Medis</h2>
        <p className="text-secondary">Daftar riwayat diagnosa dan resep Anda.</p>
      </header>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="p-4 border-bottom bg-white d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <h5 className="mb-0 fw-bold">Riwayat Konsultasi</h5>
          <div className="input-group" style={{ maxWidth: "300px" }}>
            <span className="input-group-text bg-light border-end-0"><i className="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input 
              type="text" 
              className="form-control bg-light border-start-0 shadow-none" 
              placeholder="Cari dokter atau diagnosa..." 
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="bg-light">
              <tr>
                <th className="ps-4 py-3">Tanggal</th>
                <th>Dokter</th>
                <th>Spesialis</th>
                <th>Catatan Medis (Diagnosa)</th>
                <th className="text-center pe-4">Resep Obat</th>
              </tr>
            </thead>
            <tbody>
              {filteredKonsul.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-secondary">Belum ada riwayat rekam medis.</td>
                </tr>
              ) : (
                filteredKonsul.map(k => (
                  <KonsultasiRow key={k.id} data={k} onShowResep={() => handleShowResep(k)} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ResepModal resep={activeResep} onClose={() => setActiveResep(null)} />
    </main>
  );
};

export default RekamMedis;