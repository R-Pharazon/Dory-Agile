import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './SymptomChecker.css';

const toSlug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

const SymptomChecker = () => {
  const [dbSymptoms, setDbSymptoms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [recommendation, setRecommendation] = useState(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const fetchSymptoms = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/symptoms');
        setDbSymptoms(res.data);
      } catch (err) {}
    };
    fetchSymptoms();
  }, []);

  const filteredSymptoms = useMemo(() => {
    const available = dbSymptoms.filter(
      sym => !selectedSymptoms.some(s => s.id === sym.id)
    );
    
    if (!searchQuery.trim()) return available;
    
    return available.filter(sym => 
      sym.symptom_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sym.body_part.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, selectedSymptoms, dbSymptoms]);

  const handleSelectSymptom = async (symptom) => {
    const updatedSymptoms = [...selectedSymptoms, symptom];
    setSelectedSymptoms(updatedSymptoms);
    setSearchQuery('');
    
    try {
      const ids = updatedSymptoms.map(s => s.id);
      const res = await axios.post('http://localhost:5000/api/symptoms/check', { symptomIds: ids });
      setRecommendation(res.data);
    } catch (err) {}
  };

  const handleRemoveSymptom = async (id) => {
    const updatedSymptoms = selectedSymptoms.filter(sym => sym.id !== id);
    setSelectedSymptoms(updatedSymptoms);
    
    if (updatedSymptoms.length === 0) {
      setRecommendation(null);
      return;
    }

    try {
      const ids = updatedSymptoms.map(s => s.id);
      const res = await axios.post('http://localhost:5000/api/symptoms/check', { symptomIds: ids });
      setRecommendation(res.data);
    } catch (err) {}
  };

  return (
    <main className="bg-light min-vh-100 py-5">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            
            <div className="text-center mb-5">
              <h2 className="fw-bold text-dark">Symptom Checker</h2>
              <p className="text-secondary">Pilih gejala yang Anda rasakan untuk mendapatkan rekomendasi spesialis yang tepat.</p>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 mb-4 bg-white">
              
              <div className="mb-4 position-relative">
                <label className="form-label fw-bold text-dark mb-2">Cari atau Pilih Gejala</label>
                <input 
                  type="text" 
                  className="form-control form-control-lg bg-light border-0 custom-search-input" 
                  placeholder="Klik untuk melihat daftar gejala..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                />
                
                {isFocused && (
                  <ul className="list-group position-absolute w-100 mt-1 shadow search-dropdown border-0">
                    {filteredSymptoms.length > 0 ? (
                      filteredSymptoms.map(sym => (
                        <li 
                          key={sym.id} 
                          className="list-group-item list-group-item-action border-0 py-3 dropdown-item-custom d-flex justify-content-between align-items-center"
                          onMouseDown={() => handleSelectSymptom(sym)}
                        >
                          <div>
                            <i className="fa-solid fa-magnifying-glass text-muted me-2 small"></i>
                            {sym.symptom_name}
                          </div>
                          <span className="badge bg-light text-secondary fw-normal">{sym.body_part}</span>
                        </li>
                      ))
                    ) : (
                      <li className="list-group-item border-0 py-3 text-center text-muted">
                        Gejala tidak ditemukan
                      </li>
                    )}
                  </ul>
                )}
              </div>

              {selectedSymptoms.length > 0 && (
                <div className="mb-5 animation-fade-in">
                  <h6 className="text-secondary mb-3">Gejala terpilih:</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {selectedSymptoms.map(sym => (
                      <span 
                        key={sym.id} 
                        className="badge rounded-pill bg-white text-dark border py-2 px-3 d-flex align-items-center gap-2 symptom-badge shadow-sm"
                      >
                        {sym.symptom_name}
                        <i 
                          className="fa-solid fa-circle-xmark text-danger remove-icon fs-6" 
                          onClick={() => handleRemoveSymptom(sym.id)}
                        ></i>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {recommendation && (
                <div className="p-4 rounded-4 text-center mt-2 animation-fade-in result-box border">
                  <div className="bg-white p-3 rounded-circle d-inline-block shadow-sm mb-3">
                    <i className="fa-solid fa-stethoscope fs-3 brand-text-color" style={{ color: "#0FA39D" }}></i>
                  </div>
                  <h5 className="text-dark mb-1 fw-bold">Hasil Analisis Gejala</h5>
                  <p className="text-secondary mb-3">Kami menyarankan Anda untuk berkonsultasi dengan:</p>
                  <h2 className="fw-bold mb-4 brand-text-color" style={{ color: "#0FA39D" }}>
                    {recommendation.specialty}
                  </h2>
                  <div className="d-grid gap-2 col-md-8 mx-auto">
                    <Link 
                      to={`/tanya-dokter/kategori/${toSlug(recommendation.specialty)}`}
                      className="btn btn-lg fw-bold rounded-pill text-white shadow-sm"
                      style={{ backgroundColor: "#0FA39D" }}
                    >
                      Cari {recommendation.specialty}
                    </Link>
                    <button className="btn btn-link text-secondary text-decoration-none btn-sm" onClick={() => {
                        setSelectedSymptoms([]);
                        setRecommendation(null);
                    }}>
                      Reset Pencarian
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default SymptomChecker;