import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DoctorCard from '../component/DoctorCard';
import FilterSidebar from '../component/FilterSidebar';

const toSlug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

const DoctorPage = () => {
  const { categorySlug } = useParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/specializations');
        setSpecializations(res.data);
      } catch (err) {}
    };
    fetchSpecializations();
  }, []);

  let currentSpecialization = 'Semua';
  if (categorySlug && specializations.length > 0) {
    const found = specializations.find(s => toSlug(s.name) === categorySlug);
    if (found) currentSpecialization = found.name;
  }

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/api/doctors`, {
          params: { search, specialization: currentSpecialization }
        });
        setDoctors(res.data);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    
    if (specializations.length > 0 || currentSpecialization === 'Semua') {
      fetchDoctors();
    }
  }, [search, currentSpecialization, specializations.length]);

  const handleFilterChange = (specName) => {
    if (specName === 'Semua') {
      navigate('/tanya-dokter');
    } else {
      navigate(`/tanya-dokter/kategori/${toSlug(specName)}`);
    }
  };

  return (
    <div className="bg-light min-vh-100">
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-3">
            <FilterSidebar 
              onSearch={setSearch} 
              onFilter={handleFilterChange} 
              currentSpecialization={currentSpecialization} 
              specializations={specializations}
            />
          </div>
          
          <div className="col-lg-9">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold text-dark">
                Dokter Pilihan ({doctors.length})
              </h4>
            </div>
            
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-info"></div>
              </div>
            ) : (
              <div className="row g-3">
                {doctors.length === 0 ? (
                  <div className="col-12 text-center py-5 bg-white rounded-4 shadow-sm border">
                    <i className="fa-solid fa-user-doctor fs-1 text-secondary opacity-25 mb-3"></i>
                    <h5 className="text-secondary">Dokter tidak ditemukan.</h5>
                  </div>
                ) : (
                  doctors.map(doc => (
                    <DoctorCard 
                      key={doc.id} 
                      doctor={doc} 
                      mode="detail" 
                    />
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorPage;