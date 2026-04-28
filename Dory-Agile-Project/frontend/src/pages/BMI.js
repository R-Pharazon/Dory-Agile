import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './BMI.css';

const BMI = () => {
  const [gender, setGender] = useState('laki-laki');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [result, setResult] = useState(null);

  const calculateBMI = (e) => {
    e.preventDefault();
    if (height > 0 && weight > 0) {
      const heightInMeters = height / 100;
      const bmiValue = (weight / (heightInMeters * heightInMeters)).toFixed(1);
      
      let status = '';
      let colorClass = '';
      let message = '';
      let ctaLink = '';
      let ctaText = '';
      let ctaState = null;

      if (bmiValue < 18.5) {
        status = 'Kekurangan Berat Badan';
        colorClass = 'text-warning';
        message = 'Berat badan Anda di bawah ideal. Tingkatkan asupan nutrisi dan kalori sehat.';
        ctaLink = '/tanya-dokter/kategori/spesialis-gizi-klinik';
        ctaText = 'Konsultasi Ahli Gizi';
      } else if (bmiValue >= 18.5 && bmiValue <= 24.9) {
        status = 'Normal (Ideal)';
        colorClass = 'text-success';
        message = 'Selamat! Berat badan Anda ideal. Pertahankan pola makan dan olahraga teratur.';
        ctaLink = '/toko/multivitamin';
        ctaText = 'Beli Vitamin Tubuh';
        ctaState = { selectedCategory: 'Vitamins & Supplements', searchQuery: '' }; 
      } else if (bmiValue >= 25 && bmiValue <= 29.9) {
        status = 'Kelebihan Berat Badan';
        colorClass = 'text-warning';
        message = 'Anda memiliki sedikit kelebihan berat badan. Mulailah program diet sehat.';
        ctaLink = '/tanya-dokter/kategori/spesialis-gizi-klinik';
        ctaText = 'Chat Dokter Gizi';
      } else {
        status = 'Obesitas';
        colorClass = 'text-danger';
        message = 'Anda masuk kategori obesitas. Kami sangat menyarankan Anda untuk berkonsultasi secara medis.';
        ctaLink = '/tanya-dokter/kategori/spesialis-gizi-klinik';
        ctaText = 'Cari Spesialis Gizi';
      }

      setResult({ score: bmiValue, status, colorClass, message, ctaLink, ctaText, ctaState });
    }
  };

  const resetCalculator = () => {
    setHeight('');
    setWeight('');
    setResult(null);
  };

  return (
    <main className="bg-light min-vh-100 py-5">
      <div className="container py-4">
        <div className="row g-5 align-items-center">
          
          <div className="col-lg-5">
            <h2 className="fw-bold mb-4 text-brand-dark">Kalkulator BMI</h2>
            <p className="text-secondary fs-5 mb-4">
              Berat badan ideal adalah impian semua orang. Tidak hanya memiliki bentuk tubuh yang menunjang penampilan, berat badan ideal juga menandakan kondisi tubuh yang sehat. Bagaimana denganmu? Yuk, hitung sekarang!
            </p>

            <h5 className="fw-bold mb-3 text-dark">Keunggulan fitur</h5>
            <ul className="list-unstyled mb-0">
              <li className="d-flex align-items-center gap-3 mb-3 text-secondary">
                <i className="fa-solid fa-circle-check fs-5 text-brand-primary"></i>
                Menghitung berat badan ideal
              </li>
              <li className="d-flex align-items-center gap-3 mb-3 text-secondary">
                <i className="fa-solid fa-circle-check fs-5 text-brand-primary"></i>
                Menentukan kategori risiko kesehatan
              </li>
              <li className="d-flex align-items-center gap-3 text-secondary">
                <i className="fa-solid fa-circle-check fs-5 text-brand-primary"></i>
                Mendapat rekomendasi layanan medis cerdas
              </li>
            </ul>
          </div>

          <div className="col-lg-7">
            <div className="card bmi-card border-0 shadow-sm p-4 p-md-5">
              
              {!result ? (
                <form onSubmit={calculateBMI}>
                  <div className="d-flex justify-content-center gap-4 mb-5">
                    <button 
                      type="button" 
                      className={`gender-btn ${gender === 'laki-laki' ? 'active' : ''}`}
                      onClick={() => setGender('laki-laki')}
                    >
                      <img src="https://cdn-icons-png.flaticon.com/512/4140/4140048.png" alt="Laki-laki" className="gender-icon mb-2" />
                      <span className="d-block fw-medium">Laki-laki</span>
                    </button>
                    
                    <button 
                      type="button" 
                      className={`gender-btn ${gender === 'perempuan' ? 'active' : ''}`}
                      onClick={() => setGender('perempuan')}
                    >
                      <img src="https://cdn-icons-png.flaticon.com/512/4140/4140047.png" alt="Perempuan" className="gender-icon mb-2" />
                      <span className="d-block fw-medium">Perempuan</span>
                    </button>
                  </div>

                  <div className="row g-4 mb-4">
                    <div className="col-md-6">
                      <label className="form-label text-secondary fw-medium">Tinggi (cm)*</label>
                      <input 
                        type="number" 
                        className="form-control bmi-input" 
                        placeholder="Contoh: 170" 
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        required
                        min="50"
                        max="300"
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label text-secondary fw-medium">Berat (kg)*</label>
                      <input 
                        type="number" 
                        className="form-control bmi-input" 
                        placeholder="Contoh: 65" 
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        required
                        min="10"
                        max="300"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-hidoc-primary w-100 py-3 fw-bold rounded-pill mt-3">
                    HITUNG BMI
                  </button>
                </form>

              ) : (

                <div className="text-center animation-fade-in">
                  <h4 className="fw-bold text-secondary mb-1">Hasil BMI Anda</h4>
                  <h1 className={`display-1 fw-bold mb-0 ${result.colorClass}`}>
                    {result.score}
                  </h1>
                  <h4 className={`fw-bold mb-4 ${result.colorClass}`}>
                    {result.status}
                  </h4>
                  
                  <div className="p-3 rounded-3 mb-4 bmi-result-box">
                    <p className="text-secondary mb-0">{result.message}</p>
                  </div>

                  <div className="d-grid gap-3 d-md-flex justify-content-center">
                    <button onClick={resetCalculator} className="btn btn-hidoc-outline px-4 py-2 fw-bold rounded-pill">
                      Hitung Ulang
                    </button>
                    
                    <Link 
                      to={result.ctaLink} 
                      state={result.ctaState} 
                      className="btn btn-hidoc-primary px-4 py-2 fw-bold rounded-pill shadow-sm"
                    >
                      {result.ctaText}
                    </Link>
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

export default BMI;