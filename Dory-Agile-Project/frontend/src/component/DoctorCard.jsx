import React from 'react';
import { Link } from 'react-router-dom';

const DoctorCard = ({ doctor, mode = 'chat' }) => {
  const getProfilePicUrl = (picPath) => {
    if (!picPath) return "/source/images/default-doctor.png";
    if (picPath.startsWith("http")) return picPath;
    if (picPath.startsWith("/uploads")) return `http://localhost:5000${picPath}`;
    return `/source/images/${picPath}`;
  };

  const rating = doctor.rating_avg ? Number(doctor.rating_avg).toFixed(1) : null;
  const reviewCount = doctor.review_count ? Number(doctor.review_count) : 0;

  return (
    <div className="col-md-6 col-lg-4">
      <div className="card h-100 border-0 shadow-sm rounded-4 p-3 hover-scale" style={{ transition: "transform 0.2s" }}>
        <div className="d-flex gap-3 mb-3">
          <div className="position-relative" style={{ width: "65px", height: "65px", flexShrink: 0 }}>
            <div className="rounded-circle overflow-hidden bg-light border h-100 w-100">
              <img
                src={getProfilePicUrl(doctor.profile_picture)}
                alt={doctor.full_name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <span 
              className={`position-absolute bottom-0 end-0 p-1 border border-white border-2 rounded-circle ${doctor.is_online ? 'bg-success' : 'bg-secondary'}`}
              style={{ width: "16px", height: "16px" }}
            ></span>
          </div>

          <div className="min-w-0">
            <h6 className="fw-bold mb-1 text-dark text-truncate" style={{ fontSize: "0.95rem" }}>{doctor.full_name}</h6>
            <p className="small mb-1 fw-medium text-truncate" style={{ color: "#0FA39D", fontSize: "0.8rem" }}>
              {doctor.Specialization?.name || "Dokter Umum"}
            </p>
            
            {reviewCount > 0 ? (
              <div className="text-warning small fw-bold" style={{ fontSize: "0.75rem" }}>
                <i className="fa-solid fa-star me-1"></i>
                {rating} 
                <span className="text-secondary fw-normal ms-1">({reviewCount})</span>
              </div>
            ) : (
              <div className="badge bg-light text-secondary border fw-bold" style={{ fontSize: "0.65rem" }}>
                Baru
              </div>
            )}
          </div>
        </div>

        <div className="mt-auto border-top pt-3">
          {!doctor.is_online && doctor.next_available && (
            <p className="text-secondary mb-2 fw-medium" style={{ fontSize: "0.7rem" }}>
              <i className="fa-regular fa-clock me-1"></i> Aktif kembali: {doctor.next_available}
            </p>
          )}
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <p className="text-secondary small mb-0" style={{ fontSize: "0.7rem" }}>Mulai dari</p>
              <p className="fw-bold text-dark mb-0" style={{ fontSize: "0.95rem" }}>
                Rp {Number(doctor.price_per_session).toLocaleString("id-ID")}
              </p>
            </div>

            {mode === 'detail' && (
              <Link
                to={`/tanya-dokter/${doctor.id}`}
                className="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-bold"
              >
                Detail
              </Link>
            )}

            {mode === 'chat' && (
              <button
                className={`btn btn-sm rounded-pill px-3 fw-bold text-white shadow-sm ${doctor.is_online ? '' : 'disabled'}`}
                style={{ backgroundColor: doctor.is_online ? '#0FA39D' : '#ff4c4c' }}
              >
                Chat
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;