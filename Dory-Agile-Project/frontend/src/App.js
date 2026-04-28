import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import UserLayout from "./Layout/UserLayout";
import AdminWrapper from "./Layout/AdminWrapper";
import Home from "./pages/Home";
import Toko from "./pages/Toko";
import KategoriBelanja from "./pages/KategoriBelanja";
import BMI from "./pages/BMI";
import SymptomChecker from "./pages/SymptomChecker";
import PengingatObat from "./pages/PengingatObat";
import ReminderGlobal from "./component/ReminderGlobal";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import NotFound from "./pages/NotFound";
import TransactionCanceled from "./pages/TransactionCanceled";
import PaymentConfirm from "./pages/PaymentConfirm";
import TebusResep from "./pages/TebusResep";
import RiwayatTransaksi from "./pages/RiwayatTransaksi";
import ProductDetail from "./pages/ProductDetail";
import AdminOverview from "./pages/AdminOverview";
import StockManagement from "./pages/StockManagement";
import OrderManagement from "./pages/OrderManagement";
import VerifikasiResep from "./pages/VerifikasiResep";
import DoctorWrapper from "./Layout/DoctorWrapper";
import DoctorOverview from "./pages/DoctorOverview";
import DoctorMedicalRecord from "./pages/DoctorMedicalRecord";
import DoctorIncome from "./pages/DoctorIncome";
import DoctorWithdraw from "./pages/DoctorWithdraw";
import DoctorStatus from "./pages/DoctorStatus";
import EditDoctorProfile from "./pages/EditDoctorProfile";
import DoctorPage from "./pages/DoctorPage";
import DoctorDetailPage from "./pages/DoctorDetailPage";
import PayConsultation from "./pages/PayConsultation";
import RekamMedis from "./pages/RekamMedis";
import AuthPage from "./pages/AuthPage";
import SuperDashboard from "./pages/SuperDashboard";
import VerifikasiDokter from "./pages/VerifikasiDokter";
import MasterWithdrawal from "./pages/MasterWithdrawal";
import MasterProduct from "./pages/MasterProduct";
import MasterCategory from "./pages/MasterCategory";
import MasterBranch from "./pages/MasterBranch";
import MasterHospital from "./pages/MasterHospital";
import MasterSpecialization from "./pages/MasterSpecialization";
import MasterSymptom from "./pages/MasterSymptom";
import ManageBranch from "./pages/ManageBranch";
import LandingPage from "./pages/LandingPage";
import EditProfile from "./pages/EditProfile";
import ScrollToTop from "./component/ScrollToTop";

const Chat = () => (
  <div>
    <h2>Ruang Konsultasi</h2>
    <p>Chat dengan dokter.</p>
  </div>
);

const RoleGateway = ({ user }) => {
  if (!user) return <LandingPage />;
  if (user.role === "super admin" || user.role === "branch admin") {
    return <Navigate to="/admin" replace />;
  }
  if (user.role === "doctor") {
    return <Navigate to="/doctor" replace />;
  }
  return <Home />;
};

const App = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("userData");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  return (
    <>
      <ScrollToTop />
      <ReminderGlobal user={user} />
      <Routes>
        <Route path="/" element={<UserLayout user={user} />}>
          <Route index element={<RoleGateway user={user} />} />
          <Route path="login" element={<AuthPage />} />

          {user?.role === "patient" && (
            <>
              <Route path="kategori" element={<KategoriBelanja />} />
              <Route path="toko" element={<Toko />} />
              <Route path="toko/:categorySlug" element={<Toko />} />
              <Route path="bmi" element={<BMI />} />
              <Route path="cek-gejala" element={<SymptomChecker />} />
              <Route path="pengingat-obat" element={<PengingatObat />} />
              <Route path="chat" element={<Chat />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="payment-confirm" element={<PaymentConfirm />} />
              <Route path="product/:id" element={<ProductDetail />} />
              <Route path="tebus-resep" element={<TebusResep />} />
              <Route path="transaction-canceled" element={<TransactionCanceled />} />
              <Route path="riwayat-transaksi" element={<RiwayatTransaksi />} />
              <Route path="profile" element={<EditProfile />} />
              <Route path="tanya-dokter" element={<DoctorPage />} />
              <Route path="tanya-dokter/kategori/:categorySlug" element={<DoctorPage />} />
              <Route path="tanya-dokter/:id" element={<DoctorDetailPage />} />
              <Route path="pay-consultation/:id" element={<PayConsultation />} />
              <Route path="rekam-medis" element={<RekamMedis />} />
            </>
          )}

          {user?.role === "doctor" && (
            <Route path="/doctor" element={<DoctorWrapper user={user} />}>
              <Route index element={<DoctorOverview />} />
              <Route path="medical-record" element={<DoctorMedicalRecord />} />
              <Route path="pendapatan" element={<DoctorIncome />} />
              <Route path="tarik-dana" element={<DoctorWithdraw />} />
              <Route path="status" element={<DoctorStatus />} />
              <Route path="profile" element={<EditDoctorProfile />} />
            </Route>
          )}

          {user?.role === "branch admin" && (
            <Route path="admin" element={<AdminWrapper />}>
              <Route index element={<AdminOverview />} />
              <Route path="stock" element={<StockManagement />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="verifikasi" element={<VerifikasiResep />} />
              <Route path="profile" element={<EditProfile />} />
            </Route>
          )}

          {user?.role === "super admin" && (
            <Route path="admin" element={<AdminWrapper />}>
              <Route index element={<SuperDashboard />} />
              <Route path="verifikasi-dokter" element={<VerifikasiDokter />} />
              <Route path="master-withdrawal" element={<MasterWithdrawal />} />
              <Route path="master-product" element={<MasterProduct />} />
              <Route path="master-category" element={<MasterCategory />} />
              <Route path="master-branch" element={<MasterBranch />} />
              <Route path="master-hospital" element={<MasterHospital />} />
              <Route path="master-specialization" element={<MasterSpecialization />} />
              <Route path="master-symptom" element={<MasterSymptom />} />
              <Route path="manage-branch" element={<ManageBranch />} />
            </Route>
          )}

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
};

export default App;