import React from 'react';

export const ReviewItem = ({ review }) => (
  <div className="d-flex gap-3 mb-3 border-bottom pb-3">
    <img src={review.avatar_user} className="rounded-circle" width="45" height="45" alt="user" />
    <div>
      <div className="d-flex justify-content-between">
        <h6 className="mb-0 fw-bold">{review.nama_user}</h6>
        <span className="text-warning small">
          {"★".repeat(review.bintang)}
        </span>
      </div>
      <small className="text-muted">{new Date(review.tanggal).toLocaleDateString('id-ID')}</small>
      <p className="small mt-2 mb-0">{review.komentar}</p>
    </div>
  </div>
);