import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";

const IconArrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path
      d="M3 8h10M9 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const IconChat = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M20 2H4C2.9 2 2 2.9 2 4v14l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"
      fill="#0fa39d"
      fillOpacity="0.15"
      stroke="#0fa39d"
      strokeWidth="1.5"
    />
    <circle cx="8" cy="10" r="1.5" fill="#0fa39d" />
    <circle cx="12" cy="10" r="1.5" fill="#0fa39d" />
    <circle cx="16" cy="10" r="1.5" fill="#0fa39d" />
  </svg>
);
const IconTruck = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect
      x="1"
      y="3"
      width="15"
      height="13"
      rx="1"
      fill="#ff9800"
      fillOpacity="0.12"
      stroke="#ff9800"
      strokeWidth="1.5"
    />
    <path
      d="M16 8h4l3 3v5h-7V8z"
      fill="#ff9800"
      fillOpacity="0.12"
      stroke="#ff9800"
      strokeWidth="1.5"
    />
    <circle cx="5.5" cy="18.5" r="2" stroke="#ff9800" strokeWidth="1.5" />
    <circle cx="18.5" cy="18.5" r="2" stroke="#ff9800" strokeWidth="1.5" />
  </svg>
);
const IconLeaf = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M17 8C8 10 5.9 16.17 3.82 21L5.71 22l1-2.3A4.49 4.49 0 008 20C19 20 22 3 22 3c-1 2-8 8-5 11"
      fill="#4caf50"
      fillOpacity="0.15"
      stroke="#4caf50"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="10" fill="#0fa39d" fillOpacity="0.12" />
    <path
      d="M6 10l3 3 5-5"
      stroke="#0fa39d"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const IconMail = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <rect
      x="2"
      y="4"
      width="20"
      height="16"
      rx="2"
      stroke="#0fa39d"
      strokeWidth="1.5"
      fill="#0fa39d"
      fillOpacity="0.08"
    />
    <path
      d="M2 8l10 7 10-7"
      stroke="#0fa39d"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);
const IconPhone = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"
      fill="#0fa39d"
      fillOpacity="0.1"
      stroke="#0fa39d"
      strokeWidth="1.5"
    />
  </svg>
);
const IconLocation = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
      fill="#0fa39d"
      fillOpacity="0.1"
      stroke="#0fa39d"
      strokeWidth="1.5"
    />
    <circle cx="12" cy="9" r="2.5" stroke="#0fa39d" strokeWidth="1.5" />
  </svg>
);
const IconHeart = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
      fill="#0fa39d"
      fillOpacity="0.15"
      stroke="#0fa39d"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);
const IconShield = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z"
      fill="#0fa39d"
      fillOpacity="0.1"
      stroke="#0fa39d"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M9 12l2 2 4-4"
      stroke="#0fa39d"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const IconStar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <polygon
      points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
      fill="#f59e0b"
      fillOpacity="0.15"
      stroke="#f59e0b"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

const LandingPage = () => {
  const [scrolled, setScrolled] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    
    if (window.location.hash) {
      const id = window.location.hash.substring(1);
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 150);
      }
    }
    
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    setContactForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="hd-wrapper">
      <section className="hd-hero">
        <div className="hd-hero__left">
          <span className="hd-eyebrow">Platform Kesehatan Digital</span>
          <h1 className="hd-hero__title">
            Kesehatan Anda,
            <br />
            <span className="hd-hero__title--accent">Prioritas</span> Kami.
          </h1>
          <p className="hd-hero__desc">
            Konsultasi dokter spesialis, obat asli bergaransi, dan panduan gaya
            hidup sehat — semua dalam satu platform yang tenang dan terpercaya.
          </p>
          <div className="hd-hero__actions">
            <Link to="/login" state={{ mode: "register" }} className="hd-btn hd-btn--primary">
              Konsultasi Gratis <IconArrow />
            </Link>
            <Link to="/toko" className="hd-btn hd-btn--ghost">
              Belanja Obat
            </Link>
          </div>
          <div className="hd-hero__stats">
            {[
              { val: "15K+", lbl: "Pasien Terlayani" },
              { val: "200+", lbl: "Dokter Terverifikasi" },
              { val: "4.9", lbl: "Rating Rata-rata" },
            ].map((s) => (
              <div key={s.lbl} className="hd-stat">
                <div className="hd-stat__val">{s.val}</div>
                <div className="hd-stat__lbl">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="hd-hero__right">
          <div className="hd-card hd-card--main">
            <div className="hd-pill">
              <span className="hd-pill__dot" /> Tersedia Sekarang
            </div>
            <p className="hd-card__sub">Dokter Online Hari Ini</p>
            {[
              { init: "RS", name: "dr. Riana Sari", spec: "Umum & Gizi" },
              { init: "AP", name: "dr. Andi Pratama", spec: "Penyakit Dalam" },
            ].map((doc) => (
              <div key={doc.init} className="hd-doc-row">
                <div className="hd-avatar">{doc.init}</div>
                <div className="hd-doc-row__info">
                  <div className="hd-doc-row__name">{doc.name}</div>
                  <div className="hd-doc-row__spec">{doc.spec}</div>
                </div>
                <span className="hd-badge">Online</span>
              </div>
            ))}
          </div>

          <div className="hd-card hd-card--mini">
            <div className="hd-mini__icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="#0fa39d"
                  strokeWidth="1.5"
                />
                <path
                  d="M12 7v5l3 3"
                  stroke="#0fa39d"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <div className="hd-mini__val">45 menit</div>
              <div className="hd-mini__lbl">Estimasi pengiriman obat</div>
            </div>
            <div className="hd-mini__dots">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`hd-mini__dot${i === 0 ? " hd-mini__dot--active" : ""}`}
                />
              ))}
            </div>
          </div>

          <div className="hd-float-badge">
            <span className="hd-float-badge__star">★</span>
            4.9 · 2.4rb ulasan
          </div>
        </div>
      </section>

      <div className="hd-trust">
        {[
          { icon: "🏥", text: "Teregistrasi BPOM" },
          { icon: "🔒", text: "Data Terenkripsi" },
          { icon: "🩺", text: "Dokter Berlisensi IDI" },
          { icon: "💊", text: "Obat Bergaransi Asli" },
        ].map((t) => (
          <div key={t.text} className="hd-trust__item">
            <span>{t.icon}</span> {t.text}
          </div>
        ))}
      </div>

      <section className="hd-section hd-section--white" id="fitur">
        <div className="hd-container">
          <span className="hd-eyebrow">Keunggulan HiDoc</span>
          <h2 className="hd-section__title">
            Dirancang untuk
            <br />
            Ketenangan Anda
          </h2>
          <p className="hd-section__sub">
            Kami menggabungkan teknologi medis modern dengan pendekatan yang
            menenangkan, agar kesehatan terasa lebih mudah dijangkau.
          </p>
          <div className="hd-features-grid">
            {[
              {
                icon: <IconChat />,
                bg: "#e6f5f5",
                title: "Konsultasi Tanpa Antre",
                desc: "Terhubung dengan dokter berpengalaman dalam hitungan menit. Video, chat, atau telepon — pilih yang paling nyaman.",
              },
              {
                icon: <IconTruck />,
                bg: "#fff8e6",
                title: "Pengiriman Instan",
                desc: "Obat dan suplemen dikirim langsung dari apotek mitra berlisensi ke alamat Anda dengan estimasi tiba 45 menit.",
              },
              {
                icon: <IconLeaf />,
                bg: "#f0f7f0",
                title: "Pendekatan Holistik",
                desc: "Program nutrisi dan gaya hidup yang dipersonalisasi untuk mendukung kesehatan jangka panjang Anda secara alami.",
              },
            ].map((f) => (
              <div key={f.title} className="hd-feature-card">
                <div
                  className="hd-feature-card__icon"
                  style={{ background: f.bg }}
                >
                  {f.icon}
                </div>
                <h3 className="hd-feature-card__title">{f.title}</h3>
                <p className="hd-feature-card__desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hd-services" id="layanan">
        <div className="hd-services__left">
          <span className="hd-eyebrow hd-eyebrow--light">Layanan Lengkap</span>
          <h2 className="hd-section__title hd-section__title--light">
            Satu Platform,
            <br />
            Semua Solusi
          </h2>
          <p className="hd-section__sub hd-section__sub--light">
            Dari konsultasi hingga pengambilan resep digital, semua tersedia
            dalam genggaman tangan Anda.
          </p>
          <ul className="hd-service-list">
            {[
              {
                num: "01",
                title: "Telekonsultasi Video & Chat",
                desc: "Dokter spesialis siap melayani Anda kapan saja, dari mana saja.",
              },
              {
                num: "02",
                title: "Toko Kesehatan Online",
                desc: "Ribuan produk vitamin, suplemen, dan obat bebas dengan jaminan keaslian.",
              },
              {
                num: "03",
                title: "Tebus Resep Digital",
                desc: "Unggah foto resep dokter Anda — apoteker kami yang mengurus sisanya.",
              },
              {
                num: "04",
                title: "Rekam Medis Personal",
                desc: "Semua riwayat kesehatan Anda tersimpan aman dan mudah diakses.",
              },
            ].map((s) => (
              <li key={s.num} className="hd-service-item">
                <span className="hd-service-item__num">{s.num}</span>
                <div>
                  <h4 className="hd-service-item__title">{s.title}</h4>
                  <p className="hd-service-item__desc">{s.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="hd-services__right">
          <div className="hd-app-frame">
            <div className="hd-app-frame__topbar">
              <span className="hd-app-frame__title">HiDoc Chat</span>
              <div className="hd-app-frame__dots">
                {["#0fa39d", "#f59e0b", "rgba(255,255,255,0.15)"].map(
                  (c, i) => (
                    <span
                      key={i}
                      style={{ background: c }}
                      className="hd-app-frame__dot"
                    />
                  ),
                )}
              </div>
            </div>
            <div className="hd-chat">
              <div className="hd-chat__bubble hd-chat__bubble--in">
                Halo dok, saya merasa pusing sejak 2 hari 🤕
              </div>
              <div className="hd-chat__bubble hd-chat__bubble--out">
                Baik, bisa ceritakan gejala lain yang Anda rasakan?
              </div>
              <div className="hd-chat__bubble hd-chat__bubble--in">
                Kadang mual juga, tapi tidak sampai muntah
              </div>
              <div className="hd-chat__typing">
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="hd-app-frame__input">
              <span>Ketik pesan...</span>
              <div className="hd-app-frame__send">
                <IconArrow />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hd-section" id="testimoni">
        <div className="hd-container">
          <span className="hd-eyebrow">Ulasan Pengguna</span>
          <h2 className="hd-section__title">Apa Kata Mereka?</h2>
          <div className="hd-testi-grid">
            {[
              {
                init: "SA",
                name: "Siti Amalia",
                role: "Ibu Rumah Tangga, Jakarta",
                text: "Sangat memudahkan. Dokternya sabar menjelaskan dan obatnya datang tepat waktu. Tidak perlu antri berjam-jam lagi.",
              },
              {
                init: "RH",
                name: "Rizky Halim",
                role: "Karyawan Swasta, Surabaya",
                text: "Saya rutin konsultasi gizi di sini. Hasilnya terasa nyata dalam 2 bulan. Platform-nya juga sangat mudah digunakan.",
              },
              {
                init: "DN",
                name: "Dewi Nuraini",
                role: "Mahasiswa, Medan",
                text: "Harganya terjangkau dan pelayanannya profesional. Tebus resep digital itu fitur yang paling sering saya pakai.",
              },
            ].map((t) => (
              <div key={t.init} className="hd-testi-card">
                <div className="hd-testi-card__stars">{"★★★★★"}</div>
                <p className="hd-testi-card__text">"{t.text}"</p>
                <div className="hd-testi-card__author">
                  <div className="hd-avatar">{t.init}</div>
                  <div>
                    <div className="hd-testi-card__name">{t.name}</div>
                    <div className="hd-testi-card__role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hd-about" id="tentang">
        <div className="hd-about__bg-dots" aria-hidden="true" />
        <div className="hd-container">
          <div className="hd-about__inner">
            <div className="hd-about__text">
              <span className="hd-eyebrow">Tentang Kami</span>
              <h2 className="hd-section__title">
                Lahir dari Kepedulian,
                <br />
                <span className="hd-about__title-accent">
                  Dibangun dengan Hati
                </span>
              </h2>
              <p className="hd-about__lead">
                HiDoc hadir karena kami percaya layanan kesehatan berkualitas
                adalah hak setiap orang — bukan hanya mereka yang tinggal dekat
                rumah sakit besar.
              </p>
              <p className="hd-about__body">
                Didirikan pada 2021 oleh tim dokter dan insinyur teknologi,
                HiDoc membangun jembatan antara pasien dan tenaga medis
                terpercaya. Kami beroperasi di seluruh Indonesia dengan lebih
                dari 200 dokter terverifikasi IDI, apotek mitra berlisensi BPOM,
                dan infrastruktur data yang memenuhi standar keamanan
                internasional.
              </p>
              <div className="hd-about__values">
                {[
                  {
                    icon: <IconHeart />,
                    label: "Empati Dulu",
                    desc: "Setiap fitur dirancang dari perspektif pasien, bukan bisnis.",
                  },
                  {
                    icon: <IconShield />,
                    label: "Keamanan Penuh",
                    desc: "Enkripsi end-to-end dan tidak pernah menjual data pribadi Anda.",
                  },
                  {
                    icon: <IconStar />,
                    label: "Kualitas Terverifikasi",
                    desc: "100% dokter dan apotek melewati proses seleksi ketat.",
                  },
                ].map((v) => (
                  <div key={v.label} className="hd-about__value-item">
                    <div className="hd-about__value-icon">{v.icon}</div>
                    <div>
                      <div className="hd-about__value-label">{v.label}</div>
                      <div className="hd-about__value-desc">{v.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="hd-about__visual">
              <div className="hd-about__card hd-about__card--main">
                <div className="hd-about__card-eyebrow">Misi Kami</div>
                <p className="hd-about__card-quote">
                  "Membuat layanan kesehatan setara, mudah dijangkau, dan
                  menyenangkan untuk semua kalangan Indonesia."
                </p>
                <div className="hd-about__founders">
                  {[
                    {
                      init: "DK",
                      name: "dr. Dian Kusuma",
                      role: "Co-Founder & CMO",
                    },
                    {
                      init: "BH",
                      name: "Budi Hartono",
                      role: "Co-Founder & CTO",
                    },
                  ].map((f) => (
                    <div key={f.init} className="hd-about__founder">
                      <div className="hd-about__founder-avatar">{f.init}</div>
                      <div>
                        <div className="hd-about__founder-name">{f.name}</div>
                        <div className="hd-about__founder-role">{f.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="hd-about__stats-row">
                {[
                  { val: "2021", lbl: "Tahun Berdiri" },
                  { val: "34", lbl: "Provinsi Dijangkau" },
                  { val: "500+", lbl: "Apotek Mitra" },
                ].map((s) => (
                  <div key={s.lbl} className="hd-about__stat-card">
                    <div className="hd-about__stat-val">{s.val}</div>
                    <div className="hd-about__stat-lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>

              <div className="hd-about__award">
                <span className="hd-about__award-icon">🏆</span>
                <div>
                  <div className="hd-about__award-title">
                    Best Health-Tech Startup 2023
                  </div>
                  <div className="hd-about__award-org">
                    Indonesia Digital Health Awards
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hd-cta" id="register">
        <div className="hd-cta__inner">
          <span className="hd-eyebrow hd-eyebrow--center">Mulai Sekarang</span>
          <h2 className="hd-section__title">
            Siap Memulai
            <br />
            Perjalanan Sehat?
          </h2>
          <p className="hd-section__sub hd-section__sub--center">
            Daftar sekarang dan nikmati konsultasi pertama gratis serta diskon
            belanja 10% untuk pengguna baru.
          </p>
          <div className="hd-cta__form">
            <input
              type="email"
              className="hd-cta__input"
              placeholder="Masukkan email Anda"
            />
            <Link to="/login" state={{ mode: "register" }} className="hd-btn hd-btn--primary">
              Daftar Gratis
            </Link>
          </div>
          <p className="hd-cta__note">
            Sudah punya akun?{" "}
            <Link to="/login" className="hd-cta__login-link">
              Login di sini
            </Link>
          </p>
        </div>
      </section>

      <section className="hd-contact" id="kontak">
        <div className="hd-container">
          <div className="hd-contact__header">
            <span className="hd-eyebrow hd-eyebrow--center">Hubungi Kami</span>
            <h2 className="hd-section__title hd-contact__title">
              Ada Pertanyaan?
              <br />
              Kami Siap Membantu
            </h2>
            <p className="hd-section__sub hd-section__sub--center">
              Tim kami siap menjawab pertanyaan Anda dalam waktu 1×24 jam.
            </p>
          </div>

          <div className="hd-contact__body">
            <div className="hd-contact__info">
              {[
                {
                  icon: <IconMail />,
                  label: "Email",
                  value: "halo@hidoc.id",
                  sub: "Balasan dalam 1×24 jam",
                },
                {
                  icon: <IconPhone />,
                  label: "Telepon & WhatsApp",
                  value: "+62 811-0000-2021",
                  sub: "Senin – Jumat, 08.00–20.00 WIB",
                },
                {
                  icon: <IconLocation />,
                  label: "Kantor Pusat",
                  value: "Jl. Sudirman No. 88, Jakarta Selatan",
                  sub: "DKI Jakarta, 12190",
                },
              ].map((item) => (
                <div key={item.label} className="hd-contact__info-card">
                  <div className="hd-contact__info-icon">{item.icon}</div>
                  <div>
                    <div className="hd-contact__info-label">{item.label}</div>
                    <div className="hd-contact__info-value">{item.value}</div>
                    <div className="hd-contact__info-sub">{item.sub}</div>
                  </div>
                </div>
              ))}

              <div className="hd-contact__socials">
                <span className="hd-contact__socials-label">Ikuti Kami</span>
                <div className="hd-contact__socials-row">
                  {["Instagram", "Twitter/X", "LinkedIn", "YouTube"].map(
                    (s) => (
                      <span key={s} className="hd-contact__social-pill">
                        {s}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            <div className="hd-contact__form-wrap">
              {submitted ? (
                <div className="hd-contact__success">
                  <div className="hd-contact__success-icon">
                    <IconCheck />
                  </div>
                  <h3 className="hd-contact__success-title">Pesan Terkirim!</h3>
                  <p className="hd-contact__success-text">
                    Terima kasih sudah menghubungi kami. Tim HiDoc akan segera
                    membalas pesan Anda.
                  </p>
                </div>
              ) : (
                <form
                  className="hd-contact__form"
                  onSubmit={handleContactSubmit}
                >
                  <div className="hd-contact__form-row">
                    <div className="hd-contact__field">
                      <label className="hd-contact__label">Nama Lengkap</label>
                      <input
                        className="hd-contact__input"
                        type="text"
                        placeholder="Contoh: Budi Santoso"
                        value={contactForm.name}
                        onChange={(e) =>
                          setContactForm({
                            ...contactForm,
                            name: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="hd-contact__field">
                      <label className="hd-contact__label">Alamat Email</label>
                      <input
                        className="hd-contact__input"
                        type="email"
                        placeholder="email@anda.com"
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm({
                            ...contactForm,
                            email: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="hd-contact__field">
                    <label className="hd-contact__label">Topik</label>
                    <select className="hd-contact__input hd-contact__select">
                      <option value="">Pilih topik pertanyaan</option>
                      <option>Konsultasi Dokter</option>
                      <option>Pemesanan & Pengiriman</option>
                      <option>Teknis & Akun</option>
                      <option>Kemitraan & Bisnis</option>
                      <option>Lainnya</option>
                    </select>
                  </div>
                  <div className="hd-contact__field">
                    <label className="hd-contact__label">Pesan</label>
                    <textarea
                      className="hd-contact__input hd-contact__textarea"
                      placeholder="Tuliskan pertanyaan atau masukan Anda di sini..."
                      rows={5}
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          message: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="hd-btn hd-btn--primary hd-contact__submit"
                  >
                    Kirim Pesan <IconArrow />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;