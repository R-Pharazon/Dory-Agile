import React from 'react';

const FilterSidebar = ({ onSearch, onFilter, currentSpecialization, specializations }) => {
  return (
    <aside className="bg-white p-4 rounded-4 shadow-sm border position-sticky" style={{ top: "100px" }}>
      <h6 className="fw-bold mb-3 text-dark">Cari Dokter</h6>
      <div className="input-group mb-4 border rounded-3 overflow-hidden bg-light">
        <span className="input-group-text bg-transparent border-0">
          <i className="fa-solid fa-magnifying-glass text-secondary"></i>
        </span>
        <input 
          type="text" 
          className="form-control border-0 bg-transparent shadow-none px-1" 
          placeholder="Nama dokter..." 
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      
      <h6 className="fw-bold mb-3 text-dark">Spesialisasi</h6>
      <div className="d-flex flex-column gap-2" style={{ maxHeight: "400px", overflowY: "auto" }}>
        <button 
          className={`btn btn-sm text-start fw-medium rounded-3 py-2 ${currentSpecialization === 'Semua' ? 'btn-info text-white' : 'btn-light border text-secondary'}`}
          style={{ backgroundColor: currentSpecialization === 'Semua' ? '#0FA39D' : '' }}
          onClick={() => onFilter('Semua')}
        >
          Semua Spesialis
        </button>
        {specializations.map(cat => (
          <button 
            key={cat.id}
            className={`btn btn-sm text-start fw-medium rounded-3 py-2 ${currentSpecialization === cat.name ? 'btn-info text-white' : 'btn-light border text-secondary'}`}
            style={{ backgroundColor: currentSpecialization === cat.name ? '#0FA39D' : '' }}
            onClick={() => onFilter(cat.name)}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </aside>
  );
};

export default FilterSidebar;