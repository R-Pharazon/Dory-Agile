import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../component/Navbar';
import '../styles/DoctorDetail.css';

const DoctorDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getDoctorDetail = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/api/doctors/${id}`);
        setDoctor(res.data);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    getDoctorDetail();
  }, [id]);

  const getProfilePicUrl = (picPath) => {
    if (!picPath) return "/source/images/default-doctor.png";
    if (picPath.startsWith("http")) return picPath;
    if (picPath.startsWith("/uploads")) return `http://localhost:5000${picPath}`;
    return `/source/images/${picPath}`;
  };

  if (loading) {
    return (
      <div className="text-center p-5">
        <div className="spinner-border" style={{ color: "#0FA39D" }} role="status"></div>
        <p className="mt-2 text-secondary">Memuat data dokter...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="text-center p-5">
        <h4 className="text-muted">Data dokter tidak ditemukan.</h4>
        <Link to="/tanya-dokter" className="btn mt-3 text-white fw-bold" style={{ backgroundColor: "#0FA39D" }}>Kembali ke Daftar</Link>
      </div>
    );
  }

  const reviews = doctor.Consultations || [];

  return (
    <div className="bg-light min-vh-100">
      <Navbar />
      <div className="container py-5">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/tanya-dokter" className="text-decoration-none" style={{ color: "#0FA39D" }}>Daftar Dokter</Link>
            </li>
            <li className="breadcrumb-item active fw-bold text-dark">
              {doctor.full_name}
            </li>
          </ol>
        </nav>

        <div className="row g-4 mt-1">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm p-4 mb-4 rounded-4">
              <div className="d-flex flex-column flex-md-row gap-4 align-items-md-center mb-4 border-bottom pb-4">
                <div className="position-relative mx-auto mx-md-0" style={{ width: "130px", height: "130px", flexShrink: 0 }}>
                  <div className="rounded-circle overflow-hidden bg-light border shadow-sm w-100 h-100">
                    <img src={getProfilePicUrl(doctor.profile_picture)} alt={doctor.full_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <span className={`position-absolute bottom-0 end-0 p-2 border border-white border-2 rounded-circle ${doctor.is_online ? 'bg-success' : 'bg-secondary'}`} style={{ width: "24px", height: "24px", right: "10px", bottom: "5px" }}></span>
                </div>
                <div className="text-center text-md-start">
                  <h3 className="fw-bold mb-1 text-dark">{doctor.full_name}</h3>
                  <p className="fw-bold mb-2" style={{ color: "#0FA39D", fontSize: "1.1rem" }}>{doctor.Specialization?.name || "Dokter Umum"}</p>
                  
                  <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-md-start mt-3">
                    <span className="badge bg-light text-secondary border px-3 py-2"><i className="fa-solid fa-briefcase me-2 text-info"></i>{doctor.experience_years ? `${doctor.experience_years} Tahun Pengalaman` : 'Baru Praktik'}</span>
                    <span className="badge bg-light text-secondary border px-3 py-2"><i className="fa-solid fa-id-card me-2 text-secondary"></i>STR: {doctor.str_number}</span>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6 className="fw-bold text-dark"><i className="fa-solid fa-graduation-cap me-2" style={{ color: "#0FA39D" }}></i>Riwayat Pendidikan</h6>
                <div className="mt-3">
                  {doctor.DoctorEducations && doctor.DoctorEducations.length > 0 ? (
                    doctor.DoctorEducations.map((edu, idx) => (
                      <div key={idx} className="d-flex gap-3 mb-3">
                        <div className="text-center" style={{ width: "40px" }}>
                          <div className="rounded-circle bg-light border d-flex align-items-center justify-content-center mx-auto" style={{ width: "30px", height: "30px" }}>
                            <small className="fw-bold text-secondary">{idx + 1}</small>
                          </div>
                          {idx !== doctor.DoctorEducations.length - 1 && <div className="bg-light mx-auto" style={{ width: "2px", height: "20px" }}></div>}
                        </div>
                        <div>
                          <p className="mb-0 fw-bold text-dark" style={{ fontSize: "0.9rem" }}>{edu.university}</p>
                          <p className="mb-0 text-secondary small">{edu.degree} {edu.graduation_year ? `• Lulus Tahun ${edu.graduation_year}` : ''}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <span className="text-secondary small fst-italic">Informasi pendidikan belum dilengkapi.</span>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <h6 className="fw-bold text-dark"><i className="fa-solid fa-user-doctor me-2" style={{ color: "#0FA39D" }}></i>Profil Singkat</h6>
                <p className="text-secondary small" style={{ lineHeight: "1.6" }}>
                  {doctor.bio || `${doctor.full_name} merupakan dokter berpengalaman dengan keahlian di bidang ${doctor.Specialization?.name || 'umum'}. Berdedikasi memberikan layanan kesehatan terbaik bagi pasien.`}
                </p>
              </div>

              <div>
                <h6 className="fw-bold text-dark"><i className="fa-solid fa-hospital me-2" style={{ color: "#0FA39D" }}></i>Tempat Praktik Offline</h6>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {doctor.Hospitals && doctor.Hospitals.length > 0 ? (
                    doctor.Hospitals.map((rs, idx) => (
                      <span key={idx} className="badge bg-light text-dark border p-2 fw-medium"><i className="fa-regular fa-building me-2 text-danger"></i>{rs.name}, {rs.city}</span>
                    ))
                  ) : (
                    <span className="text-secondary small fst-italic">Hanya melayani konsultasi online.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm p-4 rounded-4">
              <h6 className="fw-bold mb-3 text-dark">
                Ulasan Pasien ({reviews.length})
              </h6>

              {reviews.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="border-bottom pb-3">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <img 
                           src={rev.Patient?.profile_picture?.startsWith('http') ? rev.Patient.profile_picture : `https://ui-avatars.com/api/?name=${rev.Patient?.full_name}&background=random`}
                           alt="user" 
                           className="rounded-circle" 
                           style={{ width: '30px', height: '30px' }} 
                        />
                        <span className="fw-bold small text-dark">{rev.Patient?.full_name}</span>
                        <div className="ms-auto text-warning" style={{ fontSize: '0.75rem' }}>
                          {[...Array(5)].map((_, i) => (
                            <i key={i} className={`fa-solid fa-star ${i < rev.rating ? 'text-warning' : 'text-light'}`}></i>
                          ))}
                        </div>
                      </div>
                      <p className="text-secondary mb-1" style={{ fontSize: '0.85rem' }}>{rev.review}</p>
                      <small className="text-muted" style={{ fontSize: '0.7rem' }}>{new Date(rev.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</small>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <i className="fa-regular fa-comment-dots fs-1 text-secondary opacity-25 mb-2"></i>
                  <p className="text-secondary small fst-italic">Belum ada ulasan untuk dokter ini.</p>
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm p-4 sticky-top rounded-4" style={{ top: '100px', zIndex: 1 }}>
              <h6 className="fw-bold mb-4 text-dark border-bottom pb-3">Mulai Konsultasi</h6>

              <div className="d-flex justify-content-between mb-2">
                <span className="text-secondary fw-medium">Biaya Sesi</span>
                <span className="fw-bold text-dark">
                  Rp {Number(doctor.price_per_session).toLocaleString('id-ID')}
                </span>
              </div>
              
              <div className="d-flex justify-content-between mb-4 pb-3 border-bottom">
                <span className="text-secondary fw-medium">Batas Durasi</span>
                <span className="fw-bold text-dark">60 Menit</span>
              </div>

              {doctor.is_online ? (
                <>
                  <div className="alert alert-success d-flex align-items-center py-2 mb-4" style={{ fontSize: "0.85rem" }}>
                    <i className="fa-solid fa-circle-check me-2"></i> Dokter sedang online dan siap melayani.
                  </div>
                  <button
                    className="btn w-100 py-3 fw-bold text-white shadow-sm rounded-pill"
                    style={{ backgroundColor: "#0FA39D" }}
                    onClick={() => navigate(`/pay-consultation/${doctor.id}`)}
                  >
                    Lanjut Pembayaran
                  </button>
                </>
              ) : (
                <>
                  <div className="alert alert-secondary d-flex flex-column py-2 mb-4" style={{ fontSize: "0.85rem" }}>
                    <div className="fw-bold text-dark mb-1"><i className="fa-solid fa-bed me-2"></i>Sedang Offline</div>
                    <span>
                      {doctor.next_available ? `Aktif kembali: ${doctor.next_available} WIB` : 'Jadwal belum tersedia.'}
                    </span>
                  </div>
                  <button
                    className="btn w-100 py-3 fw-bold text-white shadow-sm rounded-pill disabled"
                    style={{ backgroundColor: "#ccc" }}
                  >
                    Lanjut Pembayaran
                  </button>
                </>
              )}
              
              <div className="mt-4 small text-secondary text-center fw-medium bg-light py-2 rounded-3">
                <i className="fa-solid fa-shield-halved me-2 text-success"></i>
                Pembayaran aman & terverifikasi
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailPage;