import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Auth.css';

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate(); // Tambahan untuk sinkronisasi rute
  const [isActive, setIsActive] = useState(false);
  const [showPass, setShowPass] = useState({ login: false, reg: false, conf: false });
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  
  const [specializations, setSpecializations] = useState([]);

  const [regData, setRegData] = useState({ 
    role: 'patient', 
    name: '', 
    email: '', 
    password: '', 
    confirm: '',
    specialization_id: '',
    str_number: '',
    requested_hospital: '',
    str_file: null
  });
  
  const [alert, setAlert] = useState({ show: false, msg: '', type: 'error' });

  useEffect(() => {
    if (location.state?.mode === 'register') {
      setIsActive(true);
    } else if (location.state?.mode === 'login') {
      setIsActive(false);
    }

    const fetchSpecializations = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/specializations');
        setSpecializations(res.data);
      } catch (err) {}
    };
    fetchSpecializations();
  }, [location]);

  const toggleAuth = () => {
    const newMode = isActive ? 'login' : 'register';
    // Mengubah state rute agar Navbar ikut ter-update
    navigate('/login', { state: { mode: newMode }, replace: true });
    setIsActive(!isActive);
    setAlert({ show: false, msg: '', type: 'error' });
  };

  const handleKeyDown = (e, nextElementId, submitFunction) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (nextElementId) {
        document.getElementById(nextElementId)?.focus();
      } else if (submitFunction) {
        submitFunction();
      }
    }
  };

  const handleRoleChange = (e) => {
    setRegData({ 
      ...regData, 
      role: e.target.value,
      specialization_id: '',
      str_number: '',
      requested_hospital: '',
      str_file: null
    });
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleLogin = async () => {
    if (!loginData.email || !loginData.password) {
      return setAlert({ show: true, msg: "Email dan Password tidak boleh kosong.", type: 'error' });
    }
    if (!isValidEmail(loginData.email)) {
      return setAlert({ show: true, msg: "Format email tidak valid.", type: 'error' });
    }

    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', loginData);
      localStorage.setItem('userData', JSON.stringify(res.data.userData));
      
      const role = res.data.userData.role;
      if (role === 'branch admin' || role === 'super admin') {
        window.location.href = '/admin'; 
      } else if (role === 'doctor') {
        window.location.href = '/doctor';
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      setAlert({ show: true, msg: err.response?.data?.message || "Login Gagal", type: 'error' });
    }
  };

  const handleRegister = async () => {
    // 1. Validasi Dasar
    if (!regData.name.trim()) return setAlert({ show: true, msg: "Nama Lengkap harus diisi.", type: 'error' });
    if (!isValidEmail(regData.email)) return setAlert({ show: true, msg: "Format email tidak valid.", type: 'error' });
    if (regData.password.length < 6) return setAlert({ show: true, msg: "Password minimal terdiri dari 6 karakter.", type: 'error' });
    if (regData.password !== regData.confirm) return setAlert({ show: true, msg: "Konfirmasi Password tidak cocok.", type: 'error' });

    // 2. Validasi Khusus Dokter
    if (regData.role === 'doctor') {
      if (!regData.specialization_id) return setAlert({ show: true, msg: "Mohon pilih spesialisasi Anda.", type: 'error' });
      if (!regData.str_number.trim()) return setAlert({ show: true, msg: "Nomor STR harus diisi.", type: 'error' });
      if (!regData.str_file) return setAlert({ show: true, msg: "Mohon upload file foto STR Anda.", type: 'error' });
      if (!regData.requested_hospital.trim()) return setAlert({ show: true, msg: "Mohon isi usulan rumah sakit/klinik tempat praktik.", type: 'error' });
    }
    
    // 3. Persiapan Data (FormData untuk upload file)
    const formData = new FormData();
    formData.append('email', regData.email);
    formData.append('password', regData.password);
    formData.append('role', regData.role);
    formData.append('full_name', regData.name);

    if (regData.role === 'doctor') {
      formData.append('specialization_id', regData.specialization_id);
      formData.append('str_number', regData.str_number);
      formData.append('requested_hospital', regData.requested_hospital);
      formData.append('str_file', regData.str_file);
    }

    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAlert({ show: true, msg: res.data.message || "Registrasi Berhasil!", type: 'success' });
      setTimeout(() => {
        setIsActive(false);
        setRegData({ 
          role: 'patient', name: '', email: '', password: '', confirm: '', 
          specialization_id: '', str_number: '', requested_hospital: '', str_file: null 
        });
      }, 2500);
    } catch (err) {
      setAlert({ show: true, msg: err.response?.data?.message || "Registrasi Gagal", type: 'error' });
    }
  };

  return (
    <div className="auth-body">
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="hero-overlay"></div>
        <div className="d-flex justify-content-center align-items-center w-100" style={{ zIndex: 2, padding: '20px' }}>
          <div className={`cards-wrapper ${isActive ? 'active' : ''}`}>
            
            {/* LOGIN CARD */}
            <div className="auth-card" id="loginCard">
              <h2>Masuk (Login)</h2>
              {alert.show && !isActive && (
                <div className="alert-teal mb-3" style={{ background: alert.type === 'success' ? '#e0f7f7' : '#fff0f0', color: alert.type === 'success' ? '#089090' : '#c0392b' }}>
                  {alert.msg}
                </div>
              )}
              <div className="form-mb">
                <input type="email" id="loginEmail" className="form-control" placeholder="Email" value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} onKeyDown={(e) => handleKeyDown(e, 'loginPassword', null)} />
              </div>
              <div className="form-mb">
                <div className="input-group">
                  <input type={showPass.login ? "text" : "password"} id="loginPassword" className="form-control" placeholder="Password" value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} onKeyDown={(e) => handleKeyDown(e, null, handleLogin)} />
                  <button className="btn btn-eye" type="button" tabIndex="-1" onClick={() => setShowPass({ ...showPass, login: !showPass.login })}><i className={`bi ${showPass.login ? 'bi-eye' : 'bi-eye-slash'}`}></i></button>
                </div>
              </div>
              <button type="button" className="btn-primary-teal" onClick={handleLogin}>Masuk</button>
              <p className="text-center mt-3 mb-0" style={{ fontSize: '.87rem' }}>Belum punya akun? <span className="link-teal" style={{ cursor: 'pointer' }} onClick={toggleAuth}>Daftar di sini</span></p>
            </div>

            {/* REGISTER CARD */}
            <div className="auth-card d-flex flex-column" id="registerCard">
              <h2>Daftar (Register)</h2>
              {alert.show && isActive && (
                <div className="alert-teal mb-3 flex-shrink-0" style={{ background: alert.type === 'success' ? '#e0f7f7' : '#fff0f0', color: alert.type === 'success' ? '#089090' : '#c0392b' }}>
                  {alert.msg}
                </div>
              )}
              
              <div className="overflow-auto pe-2 flex-grow-1 form-container-scroll" style={{ maxHeight: '40vh' }}>
                <div className="form-mb">
                  <label className="form-label-sm fw-bold">Daftar Sebagai</label>
                  <select id="regRole" className="form-select border-2" value={regData.role} onChange={handleRoleChange} onKeyDown={(e) => handleKeyDown(e, 'regName', null)}>
                    <option value="patient">Pasien Umum</option>
                    <option value="doctor">Dokter Praktik</option>
                  </select>
                </div>
                
                <div className="form-mb">
                  <input type="text" id="regName" className="form-control" placeholder={regData.role === 'doctor' ? "Nama Lengkap & Gelar (Cth: dr. Budi)" : "Nama Lengkap"} value={regData.name} onChange={(e) => setRegData({ ...regData, name: e.target.value })} onKeyDown={(e) => handleKeyDown(e, regData.role === 'doctor' ? 'regSpec' : 'regEmail', null)} />
                </div>
                
                {regData.role === 'doctor' && (
                  <div className="p-3 bg-light rounded-3 border mb-3">
                    <h6 className="fw-bold mb-3 text-dark" style={{ fontSize: '0.9rem' }}>Data Verifikasi Dokter</h6>
                    <div className="form-mb">
                      <select id="regSpec" className="form-select" value={regData.specialization_id} onChange={(e) => setRegData({ ...regData, specialization_id: e.target.value })} onKeyDown={(e) => handleKeyDown(e, 'regStr', null)}>
                        <option value="">-- Pilih Spesialisasi --</option>
                        {specializations.map(spec => (
                          <option key={spec.id} value={spec.id}>{spec.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-mb">
                      <input type="text" id="regStr" className="form-control" placeholder="Nomor STR Aktif" value={regData.str_number} onChange={(e) => setRegData({ ...regData, str_number: e.target.value })} onKeyDown={(e) => handleKeyDown(e, 'regHosp', null)} />
                    </div>
                    <div className="form-mb">
                      <label className="form-label-sm">Upload Foto STR (Max 2MB)</label>
                      <input type="file" className="form-control" accept="image/*" onChange={(e) => setRegData({ ...regData, str_file: e.target.files[0] })} />
                    </div>
                    <div className="form-mb mb-0">
                      <input type="text" id="regHosp" className="form-control" placeholder="Usulan Rumah Sakit / Klinik Praktik" value={regData.requested_hospital} onChange={(e) => setRegData({ ...regData, requested_hospital: e.target.value })} onKeyDown={(e) => handleKeyDown(e, 'regEmail', null)} />
                    </div>
                  </div>
                )}

                <div className="form-mb">
                  <input type="email" id="regEmail" className="form-control" placeholder="Email" value={regData.email} onChange={(e) => setRegData({ ...regData, email: e.target.value })} onKeyDown={(e) => handleKeyDown(e, 'regPassword', null)} />
                </div>
                
                <div className="form-mb">
                  <div className="input-group">
                    <input type={showPass.reg ? "text" : "password"} id="regPassword" className="form-control" placeholder="Password" value={regData.password} onChange={(e) => setRegData({ ...regData, password: e.target.value })} onKeyDown={(e) => handleKeyDown(e, 'regConfirm', null)} />
                    <button className="btn btn-eye" type="button" tabIndex="-1" onClick={() => setShowPass({ ...showPass, reg: !showPass.reg })}><i className={`bi ${showPass.reg ? 'bi-eye' : 'bi-eye-slash'}`}></i></button>
                  </div>
                </div>
                
                <div className="form-mb">
                  <div className="input-group">
                    <input type={showPass.conf ? "text" : "password"} id="regConfirm" className="form-control" placeholder="Konfirmasi Password" value={regData.confirm} onChange={(e) => setRegData({ ...regData, confirm: e.target.value })} onKeyDown={(e) => handleKeyDown(e, null, handleRegister)} />
                    <button className="btn btn-eye" type="button" tabIndex="-1" onClick={() => setShowPass({ ...showPass, conf: !showPass.conf })}><i className={`bi ${showPass.conf ? 'bi-eye' : 'bi-eye-slash'}`}></i></button>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 mt-3 border-top pt-3">
                <button type="button" className="btn-primary-teal w-100" onClick={handleRegister}>Daftar Sekarang</button>
                <p className="text-center mt-3 mb-0" style={{ fontSize: '.87rem' }}>Sudah punya akun? <span className="link-teal" style={{ cursor: 'pointer' }} onClick={toggleAuth}>Masuk di sini</span></p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AuthPage;